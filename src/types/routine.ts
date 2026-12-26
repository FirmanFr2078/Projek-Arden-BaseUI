// src/types/routine.ts

export const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const

export type WeekDay = (typeof WEEK_DAYS)[number]

export const DAILY_PRAYERS = [
  "Fajr",
  "Dhuhr",
  "Asr",
  "Maghrib",
  "Isha",
] as const

export type DailyPrayer = (typeof DAILY_PRAYERS)[number]

export type DaySchedule = {
  day: WeekDay
  isActive: boolean
  trackedPrayers: DailyPrayer[]
}

export type RoutineScheduleResponse = {
  schedule: DaySchedule[]
  canManage: boolean
}

/**
 * Default jadwal awal — dipakai di DUA tempat sekaligus supaya
 * tidak pernah drift satu sama lain:
 * 1. Server (RoutineService.getSchedule) — seed pertama kali
 *    tbl_routine masih kosong.
 * 2. Client (useRoutineSchedule) — initial state hook, SEBELUM
 *    GET /api/routine selesai. Dengan ini UI tidak pernah kosong
 *    di render pertama — cuma disabled sampai data asli datang.
 */
export const DEFAULT_ROUTINE_SCHEDULE: DaySchedule[] = [
  { day: "Monday", isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  { day: "Tuesday", isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  { day: "Wednesday", isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  { day: "Thursday", isActive: true, trackedPrayers: ["Dhuhr", "Asr"] },
  { day: "Friday", isActive: true, trackedPrayers: ["Dhuhr"] },
  { day: "Saturday", isActive: false, trackedPrayers: [] },
  { day: "Sunday", isActive: false, trackedPrayers: [] },
]