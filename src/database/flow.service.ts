import { Prisma } from "@prisma/client"

import { ActivityService } from "@/database/activity.service"
import { normalizeFlowSettings } from "@/engine/flow-engine"
import { prisma } from "@/lib/prisma"
import type { AuthenticatedUser } from "@/types/auth"
import type { FlowSettings } from "@/types/flow"

type FlowSettingsRow = {
  id_setting: bigint
  min_duration: number | null
  standard_duration: number | null
  max_duration: number | null
  over_limit: number | null
  reference_source: string
}

function toFlowSettings(row: FlowSettingsRow): FlowSettings {
  return normalizeFlowSettings({
    referenceSource: row.reference_source,
    minDuration: row.min_duration,
    standardDuration: row.standard_duration,
    maxDuration: row.max_duration,
    overLimit: row.over_limit,
  })
}

function toSafeSettings(row: FlowSettingsRow) {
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
 * SENGAJA tidak pakai `prisma.upsert()` — lihat penjelasan panjang
 * versi sebelumnya (menstrual.service.ts): upsert lewat driver
 * adapter bisa race kalau 2 request nyaris bersamaan menyentuh baris
 * yang belum ada. Pola ini aman dari race itu.
 */
async function ensureFlowSettingsRow(
  database: Pick<typeof prisma, "tbl_flow_settings"> = prisma,
) {
  const existing = await database.tbl_flow_settings.findUnique({
    where: { id_setting: BigInt(1) },
  })

  if (existing) {
    return existing
  }

  try {
    return await database.tbl_flow_settings.create({
      data: { id_setting: BigInt(1) },
    })
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return database.tbl_flow_settings.findUniqueOrThrow({
        where: { id_setting: BigInt(1) },
      })
    }

    throw error
  }
}

export class FlowService {
  static async getSettings(): Promise<FlowSettings> {
    const row = await ensureFlowSettingsRow()

    return toFlowSettings(row)
  }

  static async updateSettings(user: AuthenticatedUser, raw: unknown): Promise<FlowSettings> {
    const nextSettings = normalizeFlowSettings(raw)

    return prisma.$transaction(async (database) => {
      const previousRow = await ensureFlowSettingsRow(database)

      const updatedRow = await database.tbl_flow_settings.update({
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
          scope: "phases.flow",
          action: "flow.settings-updated",
          outcome: "SUCCESS",
          targetType: "flow_settings",
          targetId: "1",
          summary: "Pengaturan Phases (Flow) diperbarui.",
          details: { before: toSafeSettings(previousRow), after: toSafeSettings(updatedRow) },
        },
        database,
      )

      return toFlowSettings(updatedRow)
    })
  }
}