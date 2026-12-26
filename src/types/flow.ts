export const FLOW_REFERENCE_SOURCES = [
  "syafii",
  "hanafi",
  "maliki",
  "medis",
  "custom",
] as const

export type FlowReferenceSource = (typeof FLOW_REFERENCE_SOURCES)[number]

export type FlowSettings = {
  minDuration: number
  standardDuration: number
  maxDuration: number
  overLimit: number
  referenceSource: FlowReferenceSource
}

export type FlowSettingsResponse = {
  settings: FlowSettings
  canManage: boolean
}

/**
 * Plafon INPUT tertinggi untuk "over_limit", berlaku untuk semua
 * referensi (termasuk "custom"). Ini batas teknis form, bukan
 * rujukan fikih/medis mana pun.
 */
export const FLOW_OVER_LIMIT_CEILING = 30

/**
 * Nilai default baris baru / tombol Reset: mazhab Syafi'i.
 */
export const DEFAULT_FLOW_SETTINGS: FlowSettings = {
  minDuration: 1,
  standardDuration: 7,
  maxDuration: 10,
  overLimit: 15,
  referenceSource: "syafii",
}