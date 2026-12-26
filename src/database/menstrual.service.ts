import { Prisma } from "@prisma/client"

import { ActivityService } from "@/database/activity.service"
import { normalizeMenstrualSettings } from "@/engine/menstrual-engine"
import { prisma } from "@/lib/prisma"
import type { AuthenticatedUser } from "@/types/auth"
import type { MenstrualPhaseSettings } from "@/types/menstrual"

type MenstrualSettingsRow = {
  id_setting: bigint
  min_duration: number | null
  standard_duration: number | null
  max_duration: number | null
  over_limit: number | null
  reference_source: string
}

function toMenstrualSettings(row: MenstrualSettingsRow): MenstrualPhaseSettings {
  return normalizeMenstrualSettings({
    referenceSource: row.reference_source,
    minDuration: row.min_duration,
    standardDuration: row.standard_duration,
    maxDuration: row.max_duration,
    overLimit: row.over_limit,
  })
}

function toSafeSettings(row: MenstrualSettingsRow) {
  return {
    referenceSource: row.reference_source,
    minDuration: row.min_duration,
    standardDuration: row.standard_duration,
    maxDuration: row.max_duration,
    overLimit: row.over_limit,
  }
}

/**
 * Ambil baris singleton (id_setting = 1), buat kalau belum ada.
 *
 * SENGAJA tidak pakai `prisma.upsert()`: lewat driver adapter,
 * upsert dieksekusi sebagai beberapa query terpisah (bukan 1
 * statement atomik), jadi 2 request yang masuk nyaris bersamaan
 * (misal React Strict Mode dev yang memanggil efek 2x) sama-sama
 * bisa lolos cek "belum ada" lalu sama-sama nyoba `create` —
 * nabrak unique constraint (P2002). Pola di bawah ini aman dari
 * race itu: kalau `create` nabrak, anggap baris itu baru saja
 * dibuat request lain, tinggal baca ulang.
 */
async function ensureMenstrualSettingsRow(
  database: Pick<
    typeof prisma,
    "tbl_menstruation_settings"
  > = prisma,
) {
  const existing = await database.tbl_menstruation_settings.findUnique({
    where: { id_setting: BigInt(1) },
  })

  if (existing) {
    return existing
  }

  try {
    return await database.tbl_menstruation_settings.create({
      data: { id_setting: BigInt(1) },
    })
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return database.tbl_menstruation_settings.findUniqueOrThrow({
        where: { id_setting: BigInt(1) },
      })
    }

    throw error
  }
}

export class MenstrualService {
  static async getSettings(): Promise<MenstrualPhaseSettings> {
    const row = await ensureMenstrualSettingsRow()

    return toMenstrualSettings(row)
  }

  static async updateSettings(
    user: AuthenticatedUser,
    raw: unknown,
  ): Promise<MenstrualPhaseSettings> {
    const nextSettings = normalizeMenstrualSettings(raw)

    return prisma.$transaction(async (database) => {
      const previousRow = await ensureMenstrualSettingsRow(database)

      const updatedRow = await database.tbl_menstruation_settings.update({
        where: { id_setting: BigInt(1) },
        data: {
          min_duration: nextSettings.minDuration,
          standard_duration: nextSettings.standardDuration,
          max_duration: nextSettings.maxDuration,
          over_limit: nextSettings.overLimit,
          reference_source: nextSettings.referenceSource,
        },
      })

      await ActivityService.create(
        {
          actor: { type: "USER", id: user.id, name: user.name, role: user.role },
          category: "ATTENDANCE",
          scope: "attendance.phases",
          action: "phases.settings-updated",
          outcome: "SUCCESS",
          targetType: "menstruation_settings",
          targetId: "1",
          summary: "Pengaturan 4-Phase Time Range diperbarui.",
          details: { before: toSafeSettings(previousRow), after: toSafeSettings(updatedRow) },
        },
        database,
      )

      return toMenstrualSettings(updatedRow)
    })
  }
}