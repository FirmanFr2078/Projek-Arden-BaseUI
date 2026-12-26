import { DataError } from "@/lib/data-error"
import { FLOW_REFERENCE_PRESETS } from "@/lib/flow-presets"
import {
  DEFAULT_FLOW_SETTINGS,
  FLOW_OVER_LIMIT_CEILING,
  FLOW_REFERENCE_SOURCES,
  type FlowReferenceSource,
  type FlowSettings,
} from "@/types/flow"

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
 * Plafon INPUT tertinggi untuk "maxDuration" di mode custom. Sengaja
 * 1 lebih kecil dari FLOW_OVER_LIMIT_CEILING (30) supaya segmen
 * "Over" (hari setelah Max) selalu kebagian minimal 1 hari sampai
 * akhir plafon bulan.
 */
const CUSTOM_MAX_DURATION_CEILING = FLOW_OVER_LIMIT_CEILING - 1

/**
 * Validasi & normalisasi form "Flow" (durasi haid).
 *
 * - referenceSource = mazhab/medis → 4 angka DIPAKSA dari preset,
 *   angka kiriman body diabaikan. Ini mencegah label referensi dan
 *   angka yang tersimpan jadi tidak sinkron.
 * - referenceSource = "custom" → 3 angka (min/standard/max) wajib
 *   dari body, divalidasi urut naik KETAT (min < standard < max,
 *   dan max maksimal 29). "overLimit" TIDAK lagi diisi manual — ia
 *   SELALU dipaksa = FLOW_OVER_LIMIT_CEILING (30), karena "Over"
 *   sekarang berarti "hari setelah Max sampai akhir bulan", bukan
 *   rentang dengan batas atas sendiri. Nilai overLimit dari body
 *   (kalau ada) diabaikan sepenuhnya.
 */
export function normalizeFlowSettings(raw: unknown): FlowSettings {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new DataError("VALIDATION_FAILED", "Pengaturan Flow tidak valid.")
  }

  const input = raw as Record<string, unknown>

  const referenceSourceValue = readString(
    input,
    "referenceSource",
    DEFAULT_FLOW_SETTINGS.referenceSource,
  )

  if (!includesValue(FLOW_REFERENCE_SOURCES, referenceSourceValue)) {
    throw new DataError("VALIDATION_FAILED", "Referensi Flow tidak valid.", {
      referenceSource: "Pilih salah satu referensi yang tersedia.",
    })
  }

  const referenceSource = referenceSourceValue as FlowReferenceSource

  if (referenceSource !== "custom") {
    const preset = FLOW_REFERENCE_PRESETS[referenceSource]

    return {
      referenceSource,
      minDuration: preset.minDuration,
      standardDuration: preset.standardDuration,
      maxDuration: preset.maxDuration,
      overLimit: preset.overLimit,
    }
  }

  const minDuration = readNumber(input, "minDuration", DEFAULT_FLOW_SETTINGS.minDuration)
  const standardDuration = readNumber(
    input,
    "standardDuration",
    DEFAULT_FLOW_SETTINGS.standardDuration,
  )
  const maxDuration = readNumber(input, "maxDuration", DEFAULT_FLOW_SETTINGS.maxDuration)

  const errors: Record<string, string> = {}
  const isWholeNumber = (value: number) => Number.isInteger(value)

  if (!isWholeNumber(minDuration) || minDuration < 1) {
    errors.minDuration = "Minimum minimal 1 hari."
  }

  if (!isWholeNumber(standardDuration) || standardDuration <= minDuration) {
    errors.standardDuration = "Standard harus lebih besar dari Minimum."
  }

  if (
    !isWholeNumber(maxDuration) ||
    maxDuration <= standardDuration ||
    maxDuration > CUSTOM_MAX_DURATION_CEILING
  ) {
    errors.maxDuration = `Maximum harus lebih besar dari Standard dan maksimal ${CUSTOM_MAX_DURATION_CEILING} hari (menyisakan ruang untuk Over).`
  }

  if (Object.keys(errors).length > 0) {
    throw new DataError("VALIDATION_FAILED", "Pengaturan Flow tidak valid.", errors)
  }

  return {
    referenceSource: "custom",
    minDuration,
    standardDuration,
    maxDuration,
    overLimit: FLOW_OVER_LIMIT_CEILING,
  }
}