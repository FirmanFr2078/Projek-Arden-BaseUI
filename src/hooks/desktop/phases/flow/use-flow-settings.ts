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

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/**
 * Memaksa urutan ketat: min < standard < max < over <= plafon.
 * Setiap field wajib lebih besar MINIMAL 1 dari field sebelumnya —
 * termasuk Over, supaya segmen Over tidak pernah 0 hari (yang
 * sebelumnya bikin labelnya kadang hilang).
 *
 * 2 tahap:
 * 1. Dorong NAIK dari kiri ke kanan (field yang lebih kecil dari
 *    field sebelumnya didorong jadi sebelumnya+1).
 * 2. Kalau dorongan itu sampai menabrak plafon 30, tarik TURUN dari
 *    kanan ke kiri supaya semuanya tetap muat tanpa merusak urutan
 *    (inilah yang memperbaiki kasus over < max < std < min).
 */
function cascadeOrdering(current: FlowSettings, field: FlowField, value: number): FlowSettings {
  const next = { ...current, [field]: value }

  next.minDuration = clamp(Math.round(next.minDuration), 1, FLOW_OVER_LIMIT_CEILING)
  next.standardDuration = clamp(Math.round(next.standardDuration), 1, FLOW_OVER_LIMIT_CEILING)
  next.maxDuration = clamp(Math.round(next.maxDuration), 1, FLOW_OVER_LIMIT_CEILING)
  next.overLimit = clamp(Math.round(next.overLimit), 1, FLOW_OVER_LIMIT_CEILING)

  // Tahap 1: dorong naik
  if (next.standardDuration <= next.minDuration) {
    next.standardDuration = next.minDuration + 1
  }
  if (next.maxDuration <= next.standardDuration) {
    next.maxDuration = next.standardDuration + 1
  }
  if (next.overLimit <= next.maxDuration) {
    next.overLimit = next.maxDuration + 1
  }

  // Tahap 2: tarik turun kalau menabrak plafon
  if (next.overLimit > FLOW_OVER_LIMIT_CEILING) {
    next.overLimit = FLOW_OVER_LIMIT_CEILING
  }
  if (next.maxDuration >= next.overLimit) {
    next.maxDuration = next.overLimit - 1
  }
  if (next.standardDuration >= next.maxDuration) {
    next.standardDuration = next.maxDuration - 1
  }
  if (next.minDuration >= next.standardDuration) {
    next.minDuration = next.standardDuration - 1
  }
  if (next.minDuration < 1) {
    next.minDuration = 1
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