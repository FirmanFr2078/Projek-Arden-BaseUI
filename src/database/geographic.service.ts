// src/database/geographic.service.ts

import { normalizeGeographicSettings } from "@/engine/geographic-engine"
import { ActivityService } from "@/database/activity.service"
import { prisma } from "@/lib/prisma"
import type { AuthenticatedUser } from "@/types/auth"
import type { GeographicSettings } from "@/types/geographic"

type GeographicRow = {
  id_setting: number
  country: string
  city: string
  timezone: string
  method: string
  is_api_active: boolean
}

function toGeographicSettings(
  row: GeographicRow,
): GeographicSettings {
  return normalizeGeographicSettings({
    country: row.country,
    city: row.city,
    timezone: row.timezone,
    method: row.method,
    isApiActive: row.is_api_active,
  })
}

export class GeographicService {
  static async getSettings(): Promise<GeographicSettings> {
    const row = await prisma.tbl_geographic.upsert({
      where: {
        id_setting: 1,
      },
      update: {},
      create: {
        id_setting: 1,
      },
    })

    return toGeographicSettings(row)
  }

  static async updateSettings(
    user: AuthenticatedUser,
    raw: unknown,
  ): Promise<GeographicSettings> {
    const nextSettings = normalizeGeographicSettings(raw)

    return prisma.$transaction(async (database) => {
      const previousRow =
        await database.tbl_geographic.upsert({
          where: {
            id_setting: 1,
          },
          update: {},
          create: {
            id_setting: 1,
          },
        })

      const updatedRow =
        await database.tbl_geographic.update({
          where: {
            id_setting: 1,
          },
          data: {
            country: nextSettings.country,
            city: nextSettings.city,
            timezone: nextSettings.timezone,
            method: nextSettings.method,
            is_api_active: nextSettings.isApiActive,
          },
        })

      await ActivityService.create(
        {
          actor: {
            type: "USER",
            id: user.id,
            name: user.name,
            role: user.role,
          },
          category: "GLOBALS",
          scope: "globals.geographic",
          action: "geographic.settings-updated",
          outcome: "SUCCESS",
          targetType: "geographic",
          targetId: "1",
          summary: "Pengaturan Geografis diperbarui.",
          details: {
            before: toSafeSettings(previousRow),
            after: toSafeSettings(updatedRow),
          },
        },
        database,
      )

      return toGeographicSettings(updatedRow)
    })
  }
}

function toSafeSettings(row: GeographicRow) {
  return {
    country: row.country,
    city: row.city,
    timezone: row.timezone,
    method: row.method,
    isApiActive: row.is_api_active,
  }
}