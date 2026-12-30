export const INTEGRATION_SOURCES = ["AUTO", "MANUAL_CORRECTION"] as const
export type IntegrationSource = (typeof INTEGRATION_SOURCES)[number]

export type PrayerSchedule = {
  fajr: string
  dhuhr: string
  asr: string
  maghrib: string
  isha: string
}

export type IntegrationSettings = {
  isSyncActive: boolean
  primaryUrl: string
  backupUrl: string
}

export const DEFAULT_INTEGRATION_SETTINGS: IntegrationSettings = {
  isSyncActive: true,
  primaryUrl: "https://api.aladhan.com",
  backupUrl: "",
}

export type IntegrationSettingsResponse = {
  settings: IntegrationSettings
  canManage: boolean
}

export type UrlConnectivity = {
  primary: boolean
  backup: boolean
}

export type ActiveSchedule = {
  date: string
  schedule: PrayerSchedule
  source: IntegrationSource
  createdAt: string
} | null

/**
 * "auto-updated" cuma pernah muncul dari triggeredBy "cron"/"confirm"
 * — GET biasa (triggeredBy "view") tidak pernah menghasilkan ini,
 * selalu "pending-correction" kalau ketemu beda (lihat
 * engine/integration-engine.ts).
 */
export type SyncOutcome =
  | { kind: "off" }
  | { kind: "degraded" }
  | { kind: "synced"; source: "primary" | "backup" }
  | { kind: "auto-updated"; source: "primary" | "backup"; schedule: PrayerSchedule }
  | { kind: "pending-correction"; source: "primary" | "backup"; schedule: PrayerSchedule }

export type IntegrationStatusResponse = {
  settings: IntegrationSettings
  connectivity: UrlConnectivity
  activeSchedule: ActiveSchedule
  outcome: SyncOutcome
  canManage: boolean
}