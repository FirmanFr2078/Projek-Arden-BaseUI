"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { ApiClientError, apiRequest } from "@/lib/api/client"
import {
  DEFAULT_INTEGRATION_SETTINGS,
  type IntegrationSettings,
  type IntegrationSettingsResponse,
  type IntegrationStatusResponse,
} from "@/types/integration"

export function useIntegration() {
  const [status, setStatus] = useState<IntegrationStatusResponse | null>(null)
  const [settingsDraft, setSettingsDraft] = useState<IntegrationSettings>(
    DEFAULT_INTEGRATION_SETTINGS,
  )
  const [savedSettings, setSavedSettings] = useState<IntegrationSettings>(
    DEFAULT_INTEGRATION_SETTINGS,
  )
  const [isLoading, setIsLoading] = useState(true)
  const [isSavingSettings, setIsSavingSettings] = useState(false)
  const [isConfirming, setIsConfirming] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response = await apiRequest<IntegrationStatusResponse>("/api/integration")

      setStatus(response)
      setSettingsDraft(response.settings)
      setSavedSettings(response.settings)
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError
          ? error.message
          : "Status Prayer Integration gagal dimuat.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
  }, [load])

  const updateDraftField = useCallback(
    (field: keyof IntegrationSettings, value: string | boolean) => {
      setSettingsDraft((current) => ({ ...current, [field]: value }))
    },
    [],
  )

  const saveSettings = useCallback(async () => {
    setIsSavingSettings(true)

    try {
      const response = await apiRequest<IntegrationSettingsResponse>("/api/integration", {
        method: "PUT",
        body: settingsDraft,
      })

      setSavedSettings(response.settings)
      setSettingsDraft(response.settings)

      toast.success("Pengaturan Prayer Integration berhasil disimpan.")

      await load()
    } catch (error) {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Pengaturan Prayer Integration gagal disimpan.",
      )
    } finally {
      setIsSavingSettings(false)
    }
  }, [settingsDraft, load])

  const confirmCorrection = useCallback(async () => {
    setIsConfirming(true)

    try {
      const response = await apiRequest<IntegrationStatusResponse>("/api/integration/confirm", {
        method: "POST",
      })

      setStatus(response)
      setSettingsDraft(response.settings)
      setSavedSettings(response.settings)

      toast.success("Jadwal sholat terbaru disimpan.")
    } catch (error) {
      toast.error(
        error instanceof ApiClientError ? error.message : "Gagal menyimpan koreksi jadwal.",
      )
    } finally {
      setIsConfirming(false)
    }
  }, [])

  return {
    status,
    settingsDraft,
    isLoading,
    isSavingSettings,
    isConfirming,
    errorMessage,
    isSettingsDraftModified: JSON.stringify(settingsDraft) !== JSON.stringify(savedSettings),
    canManage: status?.canManage ?? false,
    updateDraftField,
    saveSettings,
    confirmCorrection,
    reload: load,
  }
}