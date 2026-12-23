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
  apiUpload,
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

  const [isUploadingLogo, setIsUploadingLogo] =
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

  const uploadLogo = useCallback(
    async (file: File) => {
      setIsUploadingLogo(true)

      const previousIcon = settings.qrIcon

      try {
        const formData = new FormData()
        formData.append("file", file)

        const result = await apiUpload<{
          url: string
        }>("/api/qr/logo", formData)

        setSettings((current) => ({
          ...current,
          qrIcon: result.url,
        }))

        toast.success(
          "Logo berhasil diupload.",
        )

        // Best-effort: hapus logo lama. Gagal hapus tidak
        // menghalangi logo baru untuk tetap dipakai.
        if (previousIcon) {
          void apiRequest(
            `/api/qr/logo?url=${encodeURIComponent(previousIcon)}`,
            { method: "DELETE" },
          ).catch(() => undefined)
        }
      } catch (error) {
        toast.error(
          error instanceof ApiClientError
            ? error.message
            : "Logo gagal diupload.",
        )
      } finally {
        setIsUploadingLogo(false)
      }
    },
    [settings.qrIcon],
  )

  const removeLogo = useCallback(() => {
    const currentIcon = settings.qrIcon

    setSettings((current) => ({
      ...current,
      qrIcon: "",
    }))

    if (currentIcon) {
      void apiRequest(
        `/api/qr/logo?url=${encodeURIComponent(currentIcon)}`,
        { method: "DELETE" },
      ).catch(() => undefined)
    }
  }, [settings.qrIcon])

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
    isUploadingLogo,
    errorMessage,
    isDraftModified:
      JSON.stringify(settings) !==
      JSON.stringify(savedSettings),
    updateField,
    resetCustomColors,
    uploadLogo,
    removeLogo,
    saveSettings,
    reload: loadSettings,
  }
}