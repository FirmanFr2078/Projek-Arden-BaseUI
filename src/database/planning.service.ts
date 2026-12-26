// src/database/planning.service.ts

import { ActivityService } from "@/database/activity.service"
import { normalizePlanningSchedule } from "@/engine/planning-engine"
import { prisma } from "@/lib/prisma"
import type { AuthenticatedUser } from "@/types/auth"
import {
  WEEK_DAYS,
  type DailyPrayer,
  type DaySchedule,
  type WeekDay,
} from "@/types/planning"

type RoutineRow = {
  day_name: string
  is_active: boolean
  track_fajr: boolean
  track_dhuhr: boolean
  track_asr: boolean
  track_maghrib: boolean
  track_isha: boolean
}

/**
 * Default jadwal awal, HANYA dipakai saat tbl_routine masih kosong
 * (instalasi baru). Nilainya sama persis dengan default v.3, jadi
 * perilaku awal sistem tidak berubah.
 */
const DEFAULT_SCHEDULE_SOURCE: Record<
  WeekDay,
  { isActive: boolean; trackedPrayers: DailyPrayer[] }
> = {
  Monday: { isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  Tuesday: { isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  Wednesday: { isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  Thursday: { isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  Friday: { isActive: true, trackedPrayers: ["Dhuhr"] },
  Saturday: { isActive: false, trackedPrayers: [] },
  Sunday: { isActive: false, trackedPrayers: [] },
}

function toRow(
  day: WeekDay,
  schedule: { isActive: boolean; trackedPrayers: DailyPrayer[] },
) {
  return {
    day_name: day,
    is_active: schedule.isActive,
    track_fajr: schedule.trackedPrayers.includes("Fajr"),
    track_dhuhr: schedule.trackedPrayers.includes("Dhuhr"),
    track_asr: schedule.trackedPrayers.includes("Asr"),
    track_maghrib: schedule.trackedPrayers.includes("Maghrib"),
    track_isha: schedule.trackedPrayers.includes("Isha"),
  }
}

function toDaySchedule(row: RoutineRow): DaySchedule {
  const trackedPrayers: DailyPrayer[] = []

  if (row.track_fajr) trackedPrayers.push("Fajr")
  if (row.track_dhuhr) trackedPrayers.push("Dhuhr")
  if (row.track_asr) trackedPrayers.push("Asr")
  if (row.track_maghrib) trackedPrayers.push("Maghrib")
  if (row.track_isha) trackedPrayers.push("Isha")

  return {
    day: row.day_name as WeekDay,
    isActive: row.is_active,
    trackedPrayers,
  }
}

export class PlanningService {
  static async getSchedule(): Promise<DaySchedule[]> {
    let rows = await prisma.tbl_routine.findMany()

    if (rows.length === 0) {
      // skipDuplicates: true — kalau ada request lain yang lebih
      // dulu berhasil insert baris day_name yang sama (race
      // condition dua GET nyaris bersamaan, umum terjadi di dev
      // karena React Strict Mode memanggil effect dua kali),
      // baris yang sudah ada cukup dilewati, tidak melempar error.
      await prisma.tbl_routine.createMany({
        data: WEEK_DAYS.map((day) =>
          toRow(day, DEFAULT_SCHEDULE_SOURCE[day]),
        ),
        skipDuplicates: true,
      })

      rows = await prisma.tbl_routine.findMany()
    }

    const byDay = new Map(
      rows.map((row) => [row.day_name as WeekDay, row]),
    )

    return WEEK_DAYS.map((day) => {
      const row = byDay.get(day)

      return row
        ? toDaySchedule(row as RoutineRow)
        : { day, ...DEFAULT_SCHEDULE_SOURCE[day] }
    })
  }

  static async updateSchedule(
    user: AuthenticatedUser,
    raw: unknown,
  ): Promise<DaySchedule[]> {
    const nextSchedule = normalizePlanningSchedule(raw)

    return prisma.$transaction(async (database) => {
      const previousRows = await database.tbl_routine.findMany()

      for (const schedule of nextSchedule) {
        const row = toRow(schedule.day, schedule)

        await database.tbl_routine.upsert({
          where: { day_name: schedule.day },
          update: row,
          create: row,
        })
      }

      await ActivityService.create(
        {
          actor: {
            type: "USER",
            id: user.id,
            name: user.name,
            role: user.role,
          },
          category: "PLANNING",
          scope: "planning.schedule",
          action: "planning.schedule-updated",
          outcome: "SUCCESS",
          targetType: "routine",
          targetId: "weekly",
          summary:
            "Jadwal tracking mingguan Planning diperbarui.",
          details: {
            before: previousRows.map((row) =>
              toDaySchedule(row as RoutineRow),
            ),
            after: nextSchedule,
          },
        },
        database,
      )

      return nextSchedule
    })
  }
}