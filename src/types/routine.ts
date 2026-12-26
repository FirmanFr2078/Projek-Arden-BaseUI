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