import { Prisma } from "@prisma/client"

import { ActivityService } from "@/database/activity.service"
import { GeographicService } from "@/database/geographic.service"
import {
  cleanCityName,
  decideSyncOutcome,
  normalizeIntegrationSettings,
} from "@/engine/integration-engine"
import { prisma } from "@/lib/prisma"
import type { AuthenticatedUser } from "@/types/auth"
import type {
  ActiveSchedule,
  IntegrationSettings,
  IntegrationSource,
  PrayerSchedule,
  SyncOutcome,
  UrlConnectivity,
} from "@/types/integration"

type IntegrationSettingsRow = {
  id_setting: number
  is_sync_active: boolean
  primary_url: string
  backup_url: string | null
}

type IntegrationCacheRow = {
  date: Date
  fajr: string
  dhuhr: string
  asr: string
  maghrib: string
  isha: string
  source: IntegrationSource
  created_at: Date
}

function toIntegrationSettings(row: IntegrationSettingsRow): IntegrationSettings {
  return {
    isSyncActive: row.is_sync_active,
    primaryUrl: row.primary_url,
    backupUrl: row.backup_url ?? "",
  }
}

function toSchedule(row: IntegrationCacheRow): PrayerSchedule {
  return { fajr: row.fajr, dhuhr: row.dhuhr, asr: row.asr, maghrib: row.maghrib, isha: row.isha }
}

function toActiveSchedule(row: IntegrationCacheRow | null): ActiveSchedule {
  if (!row) return null

  return {
    date: row.date.toISOString().slice(0, 10),
    schedule: toSchedule(row),
    source: row.source,
    createdAt: row.created_at.toISOString(),
  }
}

/**
 * "Tanggal hari ini" dihitung dari zona Asia/Jakarta, BUKAN dari jam
 * UTC server. Penting: cron jam 01:00 WIB itu masih jam 18:01 UTC
 * di HARI SEBELUMNYA — kalau dihitung pakai `new Date()` UTC mentah,
 * baris cache bisa kesimpen dengan tanggal mundur 1 hari.
 */
function getJakartaDateOnly(): Date {
  const jakartaDateString = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Jakarta",
  })

  return new Date(`${jakartaDateString}T00:00:00.000Z`)
}

async function ensureSettingsRow(
  database: Pick<typeof prisma, "tbl_integration_settings"> = prisma,
) {
  const existing = await database.tbl_integration_settings.findUnique({
    where: { id_setting: 1 },
  })

  if (existing) return existing

  try {
    return await database.tbl_integration_settings.create({ data: { id_setting: 1 } })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return database.tbl_integration_settings.findUniqueOrThrow({ where: { id_setting: 1 } })
    }

    throw error
  }
}

/**
 * Ambil jadwal sholat live dari satu endpoint Aladhan. Mengembalikan
 * null kalau URL kosong, request gagal/timeout, atau respons bukan
 * kode 200 — SEMUA kegagalan diredam di sini (tidak pernah melempar
 * error), supaya 1 endpoint mati tidak pernah menjatuhkan proses;
 * pemanggil tinggal lanjut coba endpoint berikutnya.
 */
async function fetchAladhanSchedule(
  baseUrl: string,
  city: string,
  country: string,
  method: string,
): Promise<PrayerSchedule | null> {
  if (!baseUrl) return null

  try {
    const now = new Date()
    const dateStr = `${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}`
    const cleanedCity = cleanCityName(city)

    const url = `${baseUrl.replace(/\/+$/, "")}/v1/timingsByCity/${dateStr}?city=${encodeURIComponent(
      cleanedCity,
    )}&country=${encodeURIComponent(country)}&method=${encodeURIComponent(method)}`

    const response = await fetch(url, { signal: AbortSignal.timeout(8000) })
    if (!response.ok) return null

    const json = (await response.json()) as {
      code?: number
      data?: { timings?: Record<string, string> }
    }

    if (json.code !== 200 || !json.data?.timings) return null

    const timings = json.data.timings

    return {
      fajr: timings.Fajr,
      dhuhr: timings.Dhuhr,
      asr: timings.Asr,
      maghrib: timings.Maghrib,
      isha: timings.Isha,
    }
  } catch {
    return null
  }
}

export class IntegrationService {
  static async getSettings(): Promise<IntegrationSettings> {
    const row = await ensureSettingsRow()
    return toIntegrationSettings(row)
  }

  static async updateSettings(
    user: AuthenticatedUser,
    raw: unknown,
  ): Promise<IntegrationSettings> {
    const nextSettings = normalizeIntegrationSettings(raw)

    const bothEmpty = nextSettings.primaryUrl === "" && nextSettings.backupUrl === ""
    const finalSettings: IntegrationSettings = {
      ...nextSettings,
      isSyncActive: bothEmpty ? false : nextSettings.isSyncActive,
    }

    return prisma.$transaction(async (database) => {
      const previousRow = await ensureSettingsRow(database)

      const updatedRow = await database.tbl_integration_settings.update({
        where: { id_setting: 1 },
        data: {
          is_sync_active: finalSettings.isSyncActive,
          primary_url: finalSettings.primaryUrl,
          backup_url: finalSettings.backupUrl === "" ? null : finalSettings.backupUrl,
        },
      })

      await ActivityService.create(
        {
          actor: { type: "USER", id: user.id, name: user.name, role: user.role },
          category: "ATTENDANCE",
          scope: "bridges.integration",
          action: "integration.settings-updated",
          outcome: "SUCCESS",
          targetType: "integration_settings",
          targetId: "1",
          summary: "Pengaturan Prayer Integration diperbarui.",
          details: {
            before: toIntegrationSettings(previousRow),
            after: toIntegrationSettings(updatedRow),
          },
        },
        database,
      )

      return toIntegrationSettings(updatedRow)
    })
  }

  private static getLatestRowForToday(): Promise<IntegrationCacheRow | null> {
    return prisma.tbl_integration_cache.findFirst({
      where: { date: getJakartaDateOnly() },
      orderBy: { created_at: "desc" },
    })
  }

  private static getLatestRowOverall(): Promise<IntegrationCacheRow | null> {
    return prisma.tbl_integration_cache.findFirst({
      orderBy: { created_at: "desc" },
    })
  }

  private static async checkConnectivity(
    settings: IntegrationSettings,
    geographic: { city: string; country: string; method: string },
  ): Promise<{
    connectivity: UrlConnectivity
    primaryResult: PrayerSchedule | null
    backupResult: PrayerSchedule | null
  }> {
    const [primaryResult, backupResult] = await Promise.all([
      fetchAladhanSchedule(settings.primaryUrl, geographic.city, geographic.country, geographic.method),
      fetchAladhanSchedule(settings.backupUrl, geographic.city, geographic.country, geographic.method),
    ])

    return {
      connectivity: { primary: primaryResult !== null, backup: backupResult !== null },
      primaryResult,
      backupResult,
    }
  }

  /**
   * Jantung orkestrasi. Dipanggil dari:
   * - GET /api/integration (triggeredBy "view") — tiap halaman dibuka
   * - cron harian 01:00 WIB (triggeredBy "cron")
   * - POST /api/integration/confirm (triggeredBy "confirm") — admin
   *   klik Save di banner "pending-correction"
   *
   * Konektivitas Primary & Backup SELALU dicek apa pun kondisi
   * switch-nya (buat ditampilkan ke admin), tapi jadwal cuma benar-
   * benar dipakai/disimpan kalau is_sync_active ON.
   */
  static async runSync(triggeredBy: "cron" | "view" | "confirm"): Promise<{
    settings: IntegrationSettings
    connectivity: UrlConnectivity
    activeSchedule: ActiveSchedule
    outcome: SyncOutcome
  }> {
    const settings = await this.getSettings()
    const geographic = await GeographicService.getSettings()

    const { connectivity, primaryResult, backupResult } = await this.checkConnectivity(
      settings,
      geographic,
    )

    const latestToday = await this.getLatestRowForToday()

    const outcome = decideSyncOutcome({
      isSyncActive: settings.isSyncActive,
      activeScheduleForToday: latestToday ? toSchedule(latestToday) : null,
      primaryResult,
      backupResult,
      triggeredBy,
    })

    let latestRowToShow = latestToday

    if (outcome.kind === "auto-updated") {
      await prisma.tbl_integration_cache.create({
        data: {
          date: getJakartaDateOnly(),
          fajr: outcome.schedule.fajr,
          dhuhr: outcome.schedule.dhuhr,
          asr: outcome.schedule.asr,
          maghrib: outcome.schedule.maghrib,
          isha: outcome.schedule.isha,
          source: triggeredBy === "confirm" ? "MANUAL_CORRECTION" : "AUTO",
        },
      })

      latestRowToShow = await this.getLatestRowForToday()
    }

    if (!latestRowToShow) {
      latestRowToShow = await this.getLatestRowOverall()
    }

    return {
      settings,
      connectivity,
      activeSchedule: toActiveSchedule(latestRowToShow),
      outcome,
    }
  }
}