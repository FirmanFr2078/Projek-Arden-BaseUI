import { DataError } from "@/lib/data-error"
import {
  DEFAULT_INTEGRATION_SETTINGS,
  type IntegrationSettings,
  type PrayerSchedule,
  type SyncOutcome,
} from "@/types/integration"

function readString(input: Record<string, unknown>, key: string, fallback: string): string {
  const value = input[key]
  return typeof value === "string" ? value.trim() : fallback
}

function readBoolean(input: Record<string, unknown>, key: string, fallback: boolean): boolean {
  const value = input[key]
  return typeof value === "boolean" ? value : fallback
}

function isValidUrl(value: string): boolean {
  if (value === "") return true

  try {
    const url = new URL(value)
    return url.protocol === "http:" || url.protocol === "https:"
  } catch {
    return false
  }
}

/**
 * Validasi form pengaturan Primary/Backup URL + switch sinkronisasi.
 *
 * Aturan "kalau dua-duanya kosong, paksa switch OFF" SENGAJA tidak
 * ada di sini — itu butuh baca hasil normalisasi ini DULU baru
 * diputuskan, jadi dilakukan di IntegrationService.updateSettings,
 * bukan di fungsi murni ini.
 */
export function normalizeIntegrationSettings(raw: unknown): IntegrationSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new DataError("VALIDATION_FAILED", "Pengaturan Integration tidak valid.")
  }

  const input = raw as Record<string, unknown>

  const primaryUrl = readString(input, "primaryUrl", DEFAULT_INTEGRATION_SETTINGS.primaryUrl)
  const backupUrl = readString(input, "backupUrl", DEFAULT_INTEGRATION_SETTINGS.backupUrl)
  const isSyncActive = readBoolean(
    input,
    "isSyncActive",
    DEFAULT_INTEGRATION_SETTINGS.isSyncActive,
  )

  const errors: Record<string, string> = {}

  if (!isValidUrl(primaryUrl)) {
    errors.primaryUrl = "URL Primary tidak valid."
  }

  if (!isValidUrl(backupUrl)) {
    errors.backupUrl = "URL Backup tidak valid."
  }

  if (Object.keys(errors).length > 0) {
    throw new DataError("VALIDATION_FAILED", "Pengaturan Integration tidak valid.", errors)
  }

  return { isSyncActive, primaryUrl, backupUrl }
}

export function schedulesAreEqual(a: PrayerSchedule, b: PrayerSchedule): boolean {
  return (
    a.fajr === b.fajr &&
    a.dhuhr === b.dhuhr &&
    a.asr === b.asr &&
    a.maghrib === b.maghrib &&
    a.isha === b.isha
  )
}

/**
 * Bersihkan nama kota ala V3: buang prefiks "Kota"/"Kab." dan ambil
 * bagian sebelum "/" kalau formatnya "Kota Blitar / Jawa Timur".
 */
export function cleanCityName(city: string): string {
  const base = city.includes("/") ? city.split("/")[0] : city
  return base.replace(/(Kota Adm\.|Kota|Kab\.)/gi, "").trim()
}

/**
 * Jantung logika sinkronisasi — fungsi MURNI, tidak melakukan I/O.
 * Semua hasil fetch live & baris aktif harus sudah diambil DULU oleh
 * pemanggil (IntegrationService.runSync).
 *
 * - triggeredBy "cron"/"confirm" -> beda terdeteksi = commit sendiri
 *   ("auto-updated"). Bedanya cuma label sumber yang dipasang nanti
 *   di service (AUTO utk cron, MANUAL_CORRECTION utk confirm).
 * - triggeredBy "view" -> beda terdeteksi = CUMA dilaporkan
 *   ("pending-correction"), TIDAK PERNAH commit sendiri — karena
 *   buka halaman adalah aksi manusia, bukan trigger otomatis.
 */
export function decideSyncOutcome(params: {
  isSyncActive: boolean
  activeScheduleForToday: PrayerSchedule | null
  primaryResult: PrayerSchedule | null
  backupResult: PrayerSchedule | null
  triggeredBy: "cron" | "view" | "confirm"
}): SyncOutcome {
  const { isSyncActive, activeScheduleForToday, primaryResult, backupResult, triggeredBy } = params

  if (!isSyncActive) {
    return { kind: "off" }
  }

  const fetched = primaryResult
    ? { source: "primary" as const, schedule: primaryResult }
    : backupResult
      ? { source: "backup" as const, schedule: backupResult }
      : null

  if (!fetched) {
    return { kind: "degraded" }
  }

  const isUnchanged =
    activeScheduleForToday !== null && schedulesAreEqual(activeScheduleForToday, fetched.schedule)

  if (isUnchanged) {
    return { kind: "synced", source: fetched.source }
  }

  if (triggeredBy === "cron" || triggeredBy === "confirm") {
    return { kind: "auto-updated", source: fetched.source, schedule: fetched.schedule }
  }

  return { kind: "pending-correction", source: fetched.source, schedule: fetched.schedule }
}