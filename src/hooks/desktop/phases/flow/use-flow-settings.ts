"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"

import { ApiClientError, apiRequest } from "@/lib/api/client"
import { FLOW_REFERENCE_PRESETS } from "@/lib/flow-presets"
import {
  DEFAULT_FLOW_SETTINGS,
  FLOW_OVER_LIMIT_CEILING,
  type FlowReferenceSource,
  type FlowSettings,
  type FlowSettingsResponse,
} from "@/types/flow"

type FlowCustomField = "minDuration" | "standardDuration" | "maxDuration"
type FlowCustomDraft = Pick<FlowSettings, FlowCustomField>
type FlowPresetSource = Exclude<FlowReferenceSource, "custom">

/**
 * Plafon INPUT untuk Maximum di mode custom. Sengaja 1 lebih kecil
 * dari FLOW_OVER_LIMIT_CEILING (30) supaya "Over" (hari setelah Max)
 * selalu kebagian minimal 1 hari sampai akhir plafon bulan. Sama
 * persis dengan batas di engine/flow-engine.ts (server).
 */
const CUSTOM_MAX_DURATION_CEILING = FLOW_OVER_LIMIT_CEILING - 1

/**
 * Plafon POSISIONAL untuk field yang SEDANG DIEDIT — bukan plafon
 * rata 29 untuk ketiganya. Angka ini sudah menyisakan ruang supaya
 * field-field setelahnya pasti masih muat sampai 29:
 * - Minimum  → maksimal 27 (sisa 1 slot utk Standard, 1 utk Maximum)
 * - Standard → maksimal 28 (sisa 1 slot utk Maximum)
 * - Maximum  → maksimal 29 (plafon asli, sisakan 1 hari utk Over)
 *
 * Ini kenapa harus dipisah per field (bukan clamp rata semua ke 29
 * lalu "ditarik turun" belakangan kalau kebentur): kalau dorong-naik
 * dari field yang lebih kecil sampai menabrak 29 lalu ditarik turun
 * dari kanan ke kiri, field yang BARU SAJA kamu ketik ikut tertarik
 * turun juga — jadi angka yang kamu ketik sendiri berubah diam-diam
 * (mis. ketik Minimum=29, tapi yang muncul malah 27). Dengan
 * membatasi field yang diedit ke plafon posisinya SEJAK AWAL,
 * dorongan ke kanan dijamin nggak akan pernah menabrak 29 — jadi
 * nggak perlu tahap tarik-turun sama sekali, dan nilai yang kamu
 * ketik ke field itu sendiri TIDAK PERNAH diubah balik.
 */
const FIELD_CEILING: Record<FlowCustomField, number> = {
  minDuration: CUSTOM_MAX_DURATION_CEILING - 2,
  standardDuration: CUSTOM_MAX_DURATION_CEILING - 1,
  maxDuration: CUSTOM_MAX_DURATION_CEILING,
}

const FALLBACK_PRESET: FlowPresetSource = "syafii"

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function toCustomDraft(settings: Pick<FlowSettings, FlowCustomField>): FlowCustomDraft {
  return {
    minDuration: settings.minDuration,
    standardDuration: settings.standardDuration,
    maxDuration: settings.maxDuration,
  }
}

/**
 * Field yang sedang diedit dikunci ke plafon POSISINYA sendiri
 * (lihat FIELD_CEILING), lalu field-field setelahnya didorong naik
 * kalau sampai tidak valid lagi (<=  tetangga kirinya). Field yang
 * TIDAK sedang diedit tidak pernah diturunkan — persis gaya "self
 * correct" di v.3 (`handleBlur`): tiap field cuma dikoreksi relatif
 * ke tetangga yang sudah ada, bukan saling tarik-menarik berantai.
 *
 * "Over" TIDAK lagi bagian dari sini — Over otomatis = hari setelah
 * Max s.d. plafon bulan (lihat `settings` di bawah), jadi tidak
 * pernah bisa 0 hari.
 */
function cascadeOrdering(
  current: FlowCustomDraft,
  field: FlowCustomField,
  value: number,
): FlowCustomDraft {
  const next: FlowCustomDraft = { ...current }

  next[field] = clamp(Math.round(value), 1, FIELD_CEILING[field])

  if (next.standardDuration <= next.minDuration) {
    next.standardDuration = next.minDuration + 1
  }
  if (next.maxDuration <= next.standardDuration) {
    next.maxDuration = next.standardDuration + 1
  }

  return next
}

export function useFlowSettings() {
  const [referenceSource, setReferenceSource] = useState<FlowReferenceSource>(
    DEFAULT_FLOW_SETTINGS.referenceSource,
  )
  const [customDraft, setCustomDraft] = useState<FlowCustomDraft>(
    toCustomDraft(DEFAULT_FLOW_SETTINGS),
  )
  // Preset terakhir yang aktif sebelum masuk custom — dipakai saat
  // toggle di-OFF, supaya balik ke preset yang BENAR (bukan selalu
  // "syafii"), dan supaya toggle ON/OFF tanpa edit angka tidak
  // pernah dianggap "ada perubahan".
  const [lastPreset, setLastPreset] = useState<FlowPresetSource>(FALLBACK_PRESET)
  const [savedSettings, setSavedSettings] = useState<FlowSettings>(DEFAULT_FLOW_SETTINGS)
  const [canManage, setCanManage] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const settings = useMemo<FlowSettings>(() => {
    if (referenceSource === "custom") {
      return { referenceSource: "custom", ...customDraft, overLimit: FLOW_OVER_LIMIT_CEILING }
    }

    const preset = FLOW_REFERENCE_PRESETS[referenceSource]

    return {
      referenceSource,
      minDuration: preset.minDuration,
      standardDuration: preset.standardDuration,
      maxDuration: preset.maxDuration,
      overLimit: preset.overLimit,
    }
  }, [referenceSource, customDraft])

  const applyLoadedSettings = useCallback((loaded: FlowSettings) => {
    setReferenceSource(loaded.referenceSource)
    setCustomDraft(toCustomDraft(loaded))

    if (loaded.referenceSource !== "custom") {
      setLastPreset(loaded.referenceSource)
    }
    // Kalau loaded.referenceSource === "custom", lastPreset sengaja
    // TIDAK diubah — tidak ada satu preset pun yang pasti cocok
    // dengan angka custom yang tersimpan, jadi dibiarkan pakai nilai
    // sebelumnya (atau fallback "syafii" di awal sesi).
  }, [])

  const loadSettings = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await apiRequest<FlowSettingsResponse>("/api/flow")

      applyLoadedSettings(response.settings)
      setSavedSettings(response.settings)
      setCanManage(response.canManage)
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError ? error.message : "Pengaturan Flow gagal dimuat.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [applyLoadedSettings])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSettings()
  }, [loadSettings])

  const selectReference = useCallback(
    (reference: FlowReferenceSource) => {
      if (reference === "custom") {
        if (referenceSource !== "custom") {
          // Ngikutin Referensi Ahli yang aktif sekarang, lalu
          // dijamin tetap valid lewat cascadeOrdering (jaga-jaga).
          const preset = FLOW_REFERENCE_PRESETS[referenceSource]

          setCustomDraft(
            cascadeOrdering(toCustomDraft(preset), "maxDuration", preset.maxDuration),
          )
        }

        setReferenceSource("custom")
        return
      }

      setLastPreset(reference)
      setReferenceSource(reference)
    },
    [referenceSource],
  )

  const toggleCustom = useCallback(() => {
    selectReference(referenceSource === "custom" ? lastPreset : "custom")
  }, [referenceSource, lastPreset, selectReference])

  const updateCustomField = useCallback((field: FlowCustomField, value: number) => {
    setCustomDraft((current) => cascadeOrdering(current, field, value))
  }, [])

  const resetToDefault = useCallback(() => {
    setReferenceSource(DEFAULT_FLOW_SETTINGS.referenceSource)
    setLastPreset(DEFAULT_FLOW_SETTINGS.referenceSource as FlowPresetSource)
    setCustomDraft(toCustomDraft(DEFAULT_FLOW_SETTINGS))
  }, [])

  const saveSettings = useCallback(async () => {
    if (!canManage) {
      toast.error("Anda tidak memiliki izin mengubah Flow.")
      return
    }

    setIsSaving(true)

    try {
      const response = await apiRequest<FlowSettingsResponse>("/api/flow", {
        method: "PUT",
        body: settings,
      })

      applyLoadedSettings(response.settings)
      setSavedSettings(response.settings)
      setCanManage(response.canManage)

      toast.success("Pengaturan Flow berhasil disimpan.")
    } catch (error) {
      toast.error(error instanceof ApiClientError ? error.message : "Pengaturan Flow gagal disimpan.")
    } finally {
      setIsSaving(false)
    }
  }, [applyLoadedSettings, canManage, settings])

  return {
    settings,
    savedSettings,
    canManage,
    isLoading,
    isSaving,
    errorMessage,
    isDraftModified: JSON.stringify(settings) !== JSON.stringify(savedSettings),
    selectReference,
    toggleCustom,
    updateCustomField,
    resetToDefault,
    saveSettings,
    reload: loadSettings,
  }
}