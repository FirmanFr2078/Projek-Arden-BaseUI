// src/lib/geographic-engine.ts

import { apiRequest } from "@/lib/api/client"
import type {
  GeographicSettings,
  GeographicSettingsResponse,
} from "@/types/geographic"

type GeographicListener = (
  settings: GeographicSettings,
) => void

let settingsCache: GeographicSettings | null = null
let settingsPromise: Promise<GeographicSettings> | null =
  null
const listeners = new Set<GeographicListener>()

export async function getMasterGeographic(
  forceRefresh = false,
): Promise<GeographicSettings> {
  if (!forceRefresh && settingsCache) {
    return settingsCache
  }

  if (!forceRefresh && settingsPromise) {
    return settingsPromise
  }

  settingsPromise = (async () => {
    const response =
      await apiRequest<GeographicSettingsResponse>(
        "/api/geographic",
      )

    settingsCache = response.settings

    return response.settings
  })()

  try {
    return await settingsPromise
  } finally {
    settingsPromise = null
  }
}

export function invalidateMasterGeographic(): void {
  settingsCache = null
  settingsPromise = null
}

export function subscribeToMasterGeographic(
  listener: GeographicListener,
): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export function notifyGeographicUpdated(
  settings: GeographicSettings,
): void {
  settingsCache = settings
  settingsPromise = null

  listeners.forEach((listener) => {
    listener(settings)
  })
}