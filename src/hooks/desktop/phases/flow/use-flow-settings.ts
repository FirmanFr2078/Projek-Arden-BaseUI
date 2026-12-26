"use client"

import { useCallback, useEffect, useState } from "react"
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

type FlowField = "minDuration" | "standardDuration" | "maxDuration" | "overLimit"

/**
 * Memaksa urutan naik min < standard < max <= over setiap kali satu
 * angka diubah manual (mode "custom"). Cuma MENDORONG NAIK angka di
 * atasnya kalau sudah kelewat — tidak pernah menurunkan angka lain.
 */
function cascadeOrdering(
  current: FlowSettings,
  field: FlowField,
  value: number,
): FlowSettings {
  const next = { ...current, [field]: value }

  next.minDuration = Math.max(1, Math.round(next.minDuration))

  if (next.standardDuration <= next.minDuration) {
    next.standardDuration = next.minDuration + 1
  }

  if (next.maxDuration <= next.standardDuration) {
    next.maxDuration = next.standardDuration + 1
  }

  if (next.overLimit < next.maxDuration) {
    next.overLimit = next.maxDuration
  }

  if (next.overLimit > FLOW_OVER_LIMIT_CEILING) {
    next.overLimit = FLOW_OVER_LIMIT_CEILING
  }

  return next
}

export function useFlowSettings() {
  const [settings, setSettings] = useState<FlowSettings>(DEFAULT_FLOW_SETTINGS)
  const [savedSettings, setSavedSettings] = useState<FlowSettings>(DEFAULT_FLOW_SETTINGS)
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
    setSettings((current) => {
      if (reference === "custom") {
        return { ...current, referenceSource: "custom" }
      }

      const preset = FLOW_REFERENCE_PRESETS[reference]

      return {
        referenceSource: reference,
        minDuration: preset.minDuration,
        standardDuration: preset.standardDuration,
        maxDuration: preset.maxDuration,
        overLimit: preset.overLimit,
      }
    })
  }, [])

  const updateCustomField = useCallback((field: FlowField, value: number) => {
    setSettings((current) => {
      if (current.referenceSource !== "custom") {
        return current
      }

      return cascadeOrdering(current, field, value)
    })
  }, [])

  const resetToDefault = useCallback(() => {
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

      toast.success("Pengaturan Flow berhasil disimpan.")
    } catch (error) {
      toast.error(error instanceof ApiClientError ? error.message : "Pengaturan Flow gagal disimpan.")
    } finally {
      setIsSaving(false)
    }
  }, [canManage, settings])

  return {
    settings,
    savedSettings,
    canManage,
    isLoading,
    isSaving,
    errorMessage,
    isDraftModified: JSON.stringify(settings) !== JSON.stringify(savedSettings),
    selectReference,
    updateCustomField,
    resetToDefault,
    saveSettings,
    reload: loadSettings,
  }
}