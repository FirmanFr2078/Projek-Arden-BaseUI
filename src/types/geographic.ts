// src/types/geographic.ts

import type { TimezoneID } from "@/lib/indonesia-cities"

export interface GeographicSettings {
  country: string
  city: string
  timezone: TimezoneID
  method: string
  isApiActive: boolean
}

export const DEFAULT_GEOGRAPHIC_SETTINGS: GeographicSettings = {
  country: "Indonesia",
  city: "Kota Blitar / Jawa Timur",
  timezone: "Asia/Jakarta",
  method: "20",
  isApiActive: true,
}

export interface GeographicSettingsResponse {
  settings: GeographicSettings
  canManage: boolean
}