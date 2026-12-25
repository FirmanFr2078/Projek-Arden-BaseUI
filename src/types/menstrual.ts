export const MENSTRUAL_REFERENCE_SOURCES = [
  "syafii",
  "hanafi",
  "maliki",
  "medis",
  "custom",
] as const

export type MenstrualReferenceSource =
  (typeof MENSTRUAL_REFERENCE_SOURCES)[number]

export type MenstrualPhaseSettings = {
  minDuration: number
  standardDuration: number
  maxDuration: number
  overLimit: number
  referenceSource: MenstrualReferenceSource
}

export type MenstrualSettingsResponse = {
  settings: MenstrualPhaseSettings
  canManage: boolean
}

/**
 * Plafon INPUT tertinggi untuk "over_limit", berlaku untuk semua
 * referensi (termasuk "custom"). Ini batas teknis form, bukan
 * rujukan fikih/medis mana pun.
 */
export const MENSTRUAL_OVER_LIMIT_CEILING = 30

/**
 * Nilai default baris baru / tombol Reset: mazhab Syafi'i.
 */
export const DEFAULT_MENSTRUAL_SETTINGS: MenstrualPhaseSettings = {
  minDuration: 1,
  standardDuration: 7,
  maxDuration: 10,
  overLimit: 15,
  referenceSource: "syafii",
}