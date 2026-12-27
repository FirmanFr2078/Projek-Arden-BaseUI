"use client"

import {
  useCallback,
  useEffect,
  useState,
} from "react"
import { toast } from "sonner"

import { resolveTimezoneForCity } from "@/engine/geographic-engine"
import {
  apiRequest,
  ApiClientError,
} from "@/lib/api/client"
import {
  invalidateMasterGeographic,
  notifyGeographicUpdated,
} from "@/lib/geographic-engine"
import {
  DEFAULT_GEOGRAPHIC_SETTINGS,
  type GeographicSettings,
  type GeographicSettingsResponse,
} from "@/types/geographic"

export function useGeographicSettings() {
  const [settings, setSettings] =
    useState<GeographicSettings>(
      DEFAULT_GEOGRAPHIC_SETTINGS,
    )

  const [savedSettings, setSavedSettings] =
    useState<GeographicSettings>(
      DEFAULT_GEOGRAPHIC_SETTINGS,
    )

  const [canManage, setCanManage] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] =
    useState<string | null>(null)

  const loadSettings = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response =
        await apiRequest<GeographicSettingsResponse>(
          "/api/geographic",
        )

      setSettings(response.settings)
      setSavedSettings(response.settings)
      setCanManage(response.canManage)

      invalidateMasterGeographic()
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError
          ? error.message
          : "Pengaturan geografis gagal dimuat.",
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSettings()
  }, [loadSettings])

  const updateField = useCallback(
    <K extends keyof GeographicSettings>(
      field: K,
      value: GeographicSettings[K],
    ) => {
      setSettings((current) => {
        const next = {
          ...current,
          [field]: value,
        }

        // Begitu city berubah, coba auto-deteksi timezone-nya —
        // persis logic yang dulu ada di v.3.
        if (field === "city") {
          const detected = resolveTimezoneForCity(
            value as string,
          )

          if (detected) {
            next.timezone = detected
          }
        }

        return next
      })
    },
    [],
  )

  const saveSettings = useCallback(async () => {
    if (!canManage) {
      toast.error(
        "Anda tidak memiliki izin mengubah pengaturan geografis.",
      )
      return
    }

    setIsSaving(true)

    try {
      const response =
        await apiRequest<GeographicSettingsResponse>(
          "/api/geographic",
          {
            method: "PUT",
            body: settings,
          },
        )

      setSettings(response.settings)
      setSavedSettings(response.settings)

      notifyGeographicUpdated(response.settings)

      toast.success(
        "Pengaturan geografis berhasil disimpan.",
      )
    } catch (error) {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Pengaturan geografis gagal disimpan.",
      )
    } finally {
      setIsSaving(false)
    }
  }, [canManage, settings])

  /**
   * Batalkan draft: kembali ke kondisi TERSIMPAN terakhir, bukan ke
   * default pabrik. Tidak menyentuh server sama sekali.
   */
  const cancelDraft = useCallback(() => {
    setSettings(savedSettings)
  }, [savedSettings])

  return {
    settings,
    canManage,
    isLoading,
    isSaving,
    errorMessage,
    isDraftModified:
      JSON.stringify(settings) !==
      JSON.stringify(savedSettings),
    updateField,
    cancelDraft,
    saveSettings,
    reload: loadSettings,
  }
}