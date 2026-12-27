"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { ApiClientError, apiRequest } from "@/lib/api/client"
import { FLOW_REFERENCE_PRESETS } from "@/lib/flow-presets"
import {
  DEFAULT_FLOW_SETTINGS,
  type FlowReferenceSource,
  type FlowSettings,
  type FlowSettingsResponse,
} from "@/types/flow"

type FlowField = "minDuration" | "standardDuration" | "maxDuration" | "overLimit"
type FlowPresetSource = Exclude<FlowReferenceSource, "custom">

const FALLBACK_PRESET: FlowPresetSource = "syafii"

function applyPreset(reference: FlowPresetSource): FlowSettings {
  const preset = FLOW_REFERENCE_PRESETS[reference]

  return {
    referenceSource: reference,
    minDuration: preset.minDuration,
    standardDuration: preset.standardDuration,
    maxDuration: preset.maxDuration,
    overLimit: preset.overLimit,
  }
}

export function useFlowSettings() {
  const [settings, setSettings] = useState<FlowSettings>(DEFAULT_FLOW_SETTINGS)
  const [savedSettings, setSavedSettings] = useState<FlowSettings>(DEFAULT_FLOW_SETTINGS)
  // Preset terakhir yang aktif sebelum masuk Custom — dipakai saat
  // toggle "Nilai Ambang Batas" di-OFF, supaya balik ke mazhab yang
  // BENAR (bukan selalu dipaksa ke Syafi'i).
  const [lastPreset, setLastPreset] = useState<FlowPresetSource>(FALLBACK_PRESET)
  const [canManage, setCanManage] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const loadSettings = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await apiRequest<FlowSettingsResponse>("/api/flow")

      setSettings(response.settings)
      setSavedSettings(response.settings)
      setCanManage(response.canManage)

      if (response.settings.referenceSource !== "custom") {
        setLastPreset(response.settings.referenceSource)
      }
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError ? error.message : "Pengaturan Flow gagal dimuat.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSettings()
  }, [loadSettings])

  const selectReference = useCallback((reference: FlowReferenceSource) => {
    if (reference === "custom") {
      setSettings((current) => ({ ...current, referenceSource: "custom" }))
      return
    }

    setLastPreset(reference)
    setSettings(applyPreset(reference))
  }, [])

  const toggleCustom = useCallback(() => {
    setSettings((current) =>
      current.referenceSource === "custom"
        ? applyPreset(lastPreset)
        : { ...current, referenceSource: "custom" },
    )
  }, [lastPreset])

  /**
   * TIDAK ADA cascade di sini sama sekali — NumberStepper di
   * flow-view.tsx sudah dikasih min/max dinamis mengikuti
   * tetangganya saat ini, jadi `value` yang sampai ke onChange ini
   * DIJAMIN sudah valid (berada di celah antar tetangga) oleh
   * stepper itu sendiri.
   */
  const updateCustomField = useCallback((field: FlowField, value: number) => {
    setSettings((current) => {
      if (current.referenceSource !== "custom") {
        return current
      }

      return { ...current, [field]: value }
    })
  }, [])

  const resetToDefault = useCallback(() => {
    setLastPreset(DEFAULT_FLOW_SETTINGS.referenceSource as FlowPresetSource)
    setSettings(DEFAULT_FLOW_SETTINGS)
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

      setSettings(response.settings)
      setSavedSettings(response.settings)

      if (response.settings.referenceSource !== "custom") {
        setLastPreset(response.settings.referenceSource)
      }

      toast.success("Pengaturan Flow berhasil disimpan.")
    } catch (error) {
      toast.error(error instanceof ApiClientError ? error.message : "Pengaturan Flow gagal disimpan.")
    } finally {
      setIsSaving(false)
    }
  }, [canManage, settings])

  /**
   * Batalkan draft: kembali ke kondisi TERSIMPAN terakhir (bukan ke
   * default pabrik seperti resetToDefault). Tidak menyentuh server
   * sama sekali — murni mengembalikan state lokal.
   */
  const cancelDraft = useCallback(() => {
    setSettings(savedSettings)

    if (savedSettings.referenceSource !== "custom") {
      setLastPreset(savedSettings.referenceSource)
    }
  }, [savedSettings])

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
    cancelDraft,
    saveSettings,
    reload: loadSettings,
  }
}