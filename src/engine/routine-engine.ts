// src/engine/routine-engine.ts

import {
  DAILY_PRAYERS,
  WEEK_DAYS,
  type DailyPrayer,
  type DaySchedule,
  type WeekDay,
} from "@/types/routine"

const WEEK_DAY_SET = new Set<string>(WEEK_DAYS)
const DAILY_PRAYER_SET = new Set<string>(DAILY_PRAYERS)

function isWeekDay(value: unknown): value is WeekDay {
  return typeof value === "string" && WEEK_DAY_SET.has(value)
}

function isDailyPrayer(value: unknown): value is DailyPrayer {
  return typeof value === "string" && DAILY_PRAYER_SET.has(value)
}

function normalizeTrackedPrayers(value: unknown): DailyPrayer[] {
  if (!Array.isArray(value)) {
    return []
  }

  const unique = new Set<DailyPrayer>()

  for (const item of value) {
    if (isDailyPrayer(item)) {
      unique.add(item)
    }
  }

  return DAILY_PRAYERS.filter((prayer) => unique.has(prayer))
}

/**
 * Menormalkan data jadwal mentah menjadi tepat 7 DaySchedule,
 * lengkap dan berurutan Senin–Minggu. Tidak pernah melempar error
 * — hari yang tidak valid diisi default aman.
 */
export function normalizeRoutineSchedule(
  raw: unknown,
): DaySchedule[] {
  const bySource = new Map<WeekDay, DaySchedule>()

  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (typeof item !== "object" || item === null) {
        continue
      }

      const candidate = item as Record<string, unknown>

      if (!isWeekDay(candidate.day)) {
        continue
      }

      bySource.set(candidate.day, {
        day: candidate.day,
        isActive: Boolean(candidate.isActive),
        trackedPrayers: normalizeTrackedPrayers(
          candidate.trackedPrayers,
        ),
      })
    }
  }

  return WEEK_DAYS.map(
    (day) =>
      bySource.get(day) ?? {
        day,
        isActive: false,
        trackedPrayers: [],
      },
  )
}