// src/types/planning.ts

/**
 * Hari dalam satu minggu, urutan baku Senin–Minggu.
 *
 * Urutan ini jadi acuan render UI dan acuan sort hasil database,
 * supaya tidak tergantung urutan baris di tabel.
 */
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

/**
 * Lima waktu sholat yang bisa dijadikan syarat tracking kehadiran.
 */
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

export type PlanningSettingsResponse = {
  schedule: DaySchedule[]
  canManage: boolean
}