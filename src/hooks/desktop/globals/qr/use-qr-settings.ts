"use client"

import {
  useCallback,
  useEffect,
  useState,
} from "react"
import { toast } from "sonner"

import {
  QREngine,
} from "@/lib/qr-engine"
import {
  apiRequest,
  ApiClientError,
} from "@/lib/api/client"
import {
  DEFAULT_QR_SETTINGS,
  type QRSettings,
  type QRSettingsResponse,
} from "@/types/qr"

export function useQrSettings() {
  const [settings, setSettings] =
    useState<QRSettings>(
      DEFAULT_QR_SETTINGS,
    )

  const [savedSettings, setSavedSettings] =
    useState<QRSettings>(
      DEFAULT_QR_SETTINGS,
    )

  const [canManage, setCanManage] =
    useState(false)

  const [isLoading, setIsLoading] =
    useState(true)

  const [isSaving, setIsSaving] =
    useState(false)

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null)

  const loadSettings = useCallback(
    async () => {
      setIsLoading(true)
      setErrorMessage(null)

      try {
        const response =
          await apiRequest<QRSettingsResponse>(
            "/api/qr",
          )

        setSettings(response.settings)
        setSavedSettings(response.settings)
        setCanManage(response.canManage)

        QREngine.invalidateMasterSettings()
      } catch (error) {
        const message =
          error instanceof ApiClientError
            ? error.message
            : "Pengaturan QR gagal dimuat."

        setErrorMessage(message)
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  useEffect(() => {
    // Fetch awal saat hook mount. setIsLoading(true) di dalam loadSettings
    // memang sinkron, tapi ini bootstrap data sekali di awal, bukan efek
    // berantai—maka aturan ini aman dinonaktifkan di baris ini saja.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSettings()
  }, [loadSettings])

  const updateField = useCallback(
    <K extends keyof QRSettings>(
      field: K,
      value: QRSettings[K],
    ) => {
      setSettings((current) => ({
        ...current,
        [field]: value,
      }))
    },
    [],
  )

  const resetCustomColors = useCallback(() => {
    setSettings((current) => ({
      ...current,
      isCustomColor: false,
      mainDotColor: current.qrColor,
      cornerSquareColor: current.qrColor,
      cornerDotColor: current.qrColor,
    }))
  }, [])

  const saveSettings = useCallback(
    async () => {
      if (!canManage) {
        toast.error(
          "Anda tidak memiliki izin mengubah QR.",
        )
        return
      }

      setIsSaving(true)

      try {
        const response =
          await apiRequest<QRSettingsResponse>(
            "/api/qr",
            {
              method: "PUT",
              body: settings,
            },
          )

        setSettings(response.settings)
        setSavedSettings(response.settings)

        QREngine.notifySettingsUpdated(
          response.settings,
        )

        toast.success(
          "Pengaturan QR berhasil disimpan.",
        )
      } catch (error) {
        toast.error(
          error instanceof ApiClientError
            ? error.message
            : "Pengaturan QR gagal disimpan.",
        )
      } finally {
        setIsSaving(false)
      }
    },
    [canManage, settings],
  )

  return {
    settings,
    savedSettings,
    canManage,
    isLoading,
    isSaving,
    errorMessage,
    isDraftModified:
      JSON.stringify(settings) !==
      JSON.stringify(savedSettings),
    updateField,
    resetCustomColors,
    saveSettings,
    reload: loadSettings,
  }
}