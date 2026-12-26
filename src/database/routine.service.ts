// src/database/routine.service.ts

import { ActivityService } from "@/database/activity.service"
import { normalizeRoutineSchedule } from "@/engine/routine-engine"
import { prisma } from "@/lib/prisma"
import type { AuthenticatedUser } from "@/types/auth"
import {
  WEEK_DAYS,
  type DailyPrayer,
  type DaySchedule,
  type WeekDay,
} from "@/types/routine"

type RoutineRow = {
  day_name: string
  is_active: boolean
  track_fajr: boolean
  track_dhuhr: boolean
  track_asr: boolean
  track_maghrib: boolean
  track_isha: boolean
}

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

export class RoutineService {
  static async getSchedule(): Promise<DaySchedule[]> {
    let rows = await prisma.tbl_routine.findMany()

    if (rows.length === 0) {
      // skipDuplicates: true — aman kalau ada request GET lain
      // yang nyaris bersamaan juga mencoba seed baris yang sama
      // (race condition, umum terjadi karena React Strict Mode).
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
    const nextSchedule = normalizeRoutineSchedule(raw)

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

      // category = domain yang TERDAMPAK config ini (Attendance),
      // bukan nama fitur/section — pola sama persis seperti audit
      // Flow (category: "ATTENDANCE", bukan "PHASES"/"FLOW").
      await ActivityService.create(
        {
          actor: {
            type: "USER",
            id: user.id,
            name: user.name,
            role: user.role,
          },
          category: "ATTENDANCE",
          scope: "planning.routine",
          action: "routine.schedule-updated",
          outcome: "SUCCESS",
          targetType: "routine",
          targetId: "weekly",
          summary:
            "Jadwal tracking mingguan Routine diperbarui.",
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