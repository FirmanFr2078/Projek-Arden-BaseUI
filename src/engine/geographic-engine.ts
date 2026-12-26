// src/engine/geographic-engine.ts

import { DataError } from "@/lib/data-error"
import { INDONESIAN_CITIES } from "@/lib/indonesia-cities"
import {
  DEFAULT_GEOGRAPHIC_SETTINGS,
  type GeographicSettings,
} from "@/types/geographic"

const ALLOWED_COUNTRIES = new Set(["Indonesia"])
const ALLOWED_METHODS = new Set(["20"])
const ALLOWED_TIMEZONES = new Set([
  "Asia/Jakarta",
  "Asia/Makassar",
  "Asia/Jayapura",
])

function readString(
  input: unknown,
  field: string,
  fallback: string,
): string {
  const record = input as Record<string, unknown>
  const value = record?.[field]

  return typeof value === "string" && value.trim() !== ""
    ? value.trim()
    : fallback
}

function readBoolean(
  input: unknown,
  field: string,
  fallback: boolean,
): boolean {
  const record = input as Record<string, unknown>
  const value = record?.[field]

  return typeof value === "boolean" ? value : fallback
}

/**
 * Cari timezone yang cocok untuk string city, berdasarkan daftar
 * INDONESIAN_CITIES. Dipakai di client (saat user ganti city) DAN
 * di server (sebagai fallback kalau timezone yang dikirim gak valid).
 * Null kalau nama city gak ketemu di daftar (berarti input manual).
 */
export function resolveTimezoneForCity(
  city: string,
): GeographicSettings["timezone"] | null {
  const found = INDONESIAN_CITIES.find((entry) =>
    city.includes(entry.name),
  )

  return found ? found.timezone : null
}

export function normalizeGeographicSettings(
  input: unknown,
): GeographicSettings {
  if (!input || typeof input !== "object") {
    throw new DataError(
      "VALIDATION_FAILED",
      "Data pengaturan geografis tidak valid.",
    )
  }

  const country = readString(
    input,
    "country",
    DEFAULT_GEOGRAPHIC_SETTINGS.country,
  )

  if (!ALLOWED_COUNTRIES.has(country)) {
    throw new DataError(
      "VALIDATION_FAILED",
      `Country "${country}" tidak didukung.`,
    )
  }

  const method = readString(
    input,
    "method",
    DEFAULT_GEOGRAPHIC_SETTINGS.method,
  )

  if (!ALLOWED_METHODS.has(method)) {
    throw new DataError(
      "VALIDATION_FAILED",
      `Calculation method "${method}" tidak didukung.`,
    )
  }

  const city = readString(
    input,
    "city",
    DEFAULT_GEOGRAPHIC_SETTINGS.city,
  )

  const rawTimezone = readString(
    input,
    "timezone",
    DEFAULT_GEOGRAPHIC_SETTINGS.timezone,
  )

  const timezone = ALLOWED_TIMEZONES.has(rawTimezone)
    ? (rawTimezone as GeographicSettings["timezone"])
    : (resolveTimezoneForCity(city) ??
      DEFAULT_GEOGRAPHIC_SETTINGS.timezone)

  const isApiActive = readBoolean(
    input,
    "isApiActive",
    DEFAULT_GEOGRAPHIC_SETTINGS.isApiActive,
  )

  return {
    country,
    city,
    timezone,
    method,
    isApiActive,
  }
}