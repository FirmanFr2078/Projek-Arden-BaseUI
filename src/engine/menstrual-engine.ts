import { DataError } from "@/lib/data-error"
import { MENSTRUAL_REFERENCE_PRESETS } from "@/lib/menstrual-presets"
import {
  DEFAULT_MENSTRUAL_SETTINGS,
  MENSTRUAL_OVER_LIMIT_CEILING,
  MENSTRUAL_REFERENCE_SOURCES,
  type MenstrualPhaseSettings,
  type MenstrualReferenceSource,
} from "@/types/menstrual"

function readString(
  input: Record<string, unknown>,
  key: string,
  fallback: string,
): string {
  const value = input[key]

  return typeof value === "string" ? value.trim() : fallback
}

function readNumber(
  input: Record<string, unknown>,
  key: string,
  fallback: number,
): number {
  const value = input[key]

  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

function includesValue<T extends readonly string[]>(
  values: T,
  value: string,
): value is T[number] {
  return values.includes(value)
}

/**
 * Validasi & normalisasi form "4-Phase Time Range".
 *
 * - referenceSource = mazhab/medis → 4 angka DIPAKSA dari preset,
 *   angka kiriman body diabaikan. Ini mencegah label referensi dan
 *   angka yang tersimpan jadi tidak sinkron.
 * - referenceSource = "custom" → 4 angka wajib dari body, divalidasi
 *   urut naik (min < standard < max <= over) dan over tidak boleh
 *   melebihi MENSTRUAL_OVER_LIMIT_CEILING (30) hari.
 */
export function normalizeMenstrualSettings(raw: unknown): MenstrualPhaseSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new DataError("VALIDATION_FAILED", "Pengaturan Phases tidak valid.")
  }

  const input = raw as Record<string, unknown>

  const referenceSourceValue = readString(
    input,
    "referenceSource",
    DEFAULT_MENSTRUAL_SETTINGS.referenceSource,
  )

  if (!includesValue(MENSTRUAL_REFERENCE_SOURCES, referenceSourceValue)) {
    throw new DataError("VALIDATION_FAILED", "Referensi Phases tidak valid.", {
      referenceSource: "Pilih salah satu referensi yang tersedia.",
    })
  }

  const referenceSource = referenceSourceValue as MenstrualReferenceSource

  if (referenceSource !== "custom") {
    const preset = MENSTRUAL_REFERENCE_PRESETS[referenceSource]

    return {
      referenceSource,
      minDuration: preset.minDuration,
      standardDuration: preset.standardDuration,
      maxDuration: preset.maxDuration,
      overLimit: preset.overLimit,
    }
  }

  const minDuration = readNumber(input, "minDuration", DEFAULT_MENSTRUAL_SETTINGS.minDuration)
  const standardDuration = readNumber(
    input,
    "standardDuration",
    DEFAULT_MENSTRUAL_SETTINGS.standardDuration,
  )
  const maxDuration = readNumber(input, "maxDuration", DEFAULT_MENSTRUAL_SETTINGS.maxDuration)
  const overLimit = readNumber(input, "overLimit", DEFAULT_MENSTRUAL_SETTINGS.overLimit)

  const errors: Record<string, string> = {}
  const isWholeNumber = (value: number) => Number.isInteger(value)

  if (!isWholeNumber(minDuration) || minDuration < 1) {
    errors.minDuration = "Minimum minimal 1 hari."
  }

  if (!isWholeNumber(standardDuration) || standardDuration <= minDuration) {
    errors.standardDuration = "Standard harus lebih besar dari Minimum."
  }

  if (!isWholeNumber(maxDuration) || maxDuration <= standardDuration) {
    errors.maxDuration = "Maximum harus lebih besar dari Standard."
  }

  if (
    !isWholeNumber(overLimit) ||
    overLimit < maxDuration ||
    overLimit > MENSTRUAL_OVER_LIMIT_CEILING
  ) {
    errors.overLimit = `Over harus di antara Maximum dan ${MENSTRUAL_OVER_LIMIT_CEILING} hari.`
  }

  if (Object.keys(errors).length > 0) {
    throw new DataError("VALIDATION_FAILED", "Pengaturan Phases tidak valid.", errors)
  }

  return { referenceSource: "custom", minDuration, standardDuration, maxDuration, overLimit }
}