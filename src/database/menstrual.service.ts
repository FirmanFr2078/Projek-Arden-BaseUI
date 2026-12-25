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

export class MenstrualService {
  static async getSettings(): Promise<MenstrualPhaseSettings> {
    const row = await prisma.tbl_menstruation_settings.upsert({
      where: { id_setting: BigInt(1) },
      update: {},
      create: { id_setting: BigInt(1) },
    })

    return toMenstrualSettings(row)
  }

  static async updateSettings(
    user: AuthenticatedUser,
    raw: unknown,
  ): Promise<MenstrualPhaseSettings> {
    const nextSettings = normalizeMenstrualSettings(raw)

    return prisma.$transaction(async (database) => {
      const previousRow = await database.tbl_menstruation_settings.upsert({
        where: { id_setting: BigInt(1) },
        update: {},
        create: { id_setting: BigInt(1) },
      })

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