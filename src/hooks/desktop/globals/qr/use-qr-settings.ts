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

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null)

  // ----------------------------------------------------------
  // LOGO — DITUNDA SAMPAI SAVE
  // ----------------------------------------------------------
  //
  // Memilih/menghapus logo TIDAK PERNAH menyentuh server.
  // Upload & hapus file lama baru sungguhan terjadi di dalam
  // saveSettings(). Ini supaya Storage gak kotor (orphan file)
  // kalau draft logo dibatalkan / reload sebelum Save.
  // ----------------------------------------------------------

  const [pendingLogoFile, setPendingLogoFile] =
    useState<File | null>(null)

  const [pendingLogoPreviewUrl, setPendingLogoPreviewUrl] =
    useState<string | null>(null)

  const [logoRemoved, setLogoRemoved] =
    useState(false)

  // Revoke blob URL lama setiap kali ganti, dan saat unmount.
  useEffect(() => {
    return () => {
      if (pendingLogoPreviewUrl) {
        URL.revokeObjectURL(pendingLogoPreviewUrl)
      }
    }
  }, [pendingLogoPreviewUrl])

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
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSettings()
  }, [loadSettings])

  const updateField = useCallback(
    <K extends keyof QRSettings>(
      field: K,
      value: QRSettings[K],
    ) => {
      setSettings((current) => {
        const next = {
          ...current,
          [field]: value,
        }

        // Saat Advanced Colors MATI, Global QR Color adalah
        // satu-satunya sumber warna — jadi tiap kali itu diubah,
        // 3 warna bagian (main/outer/inner) ikut disinkronkan
        // langsung di draft. Tanpa ini, preview "berkedip" (re-
        // render jalan karena qrColor berubah) tapi warnanya gak
        // ikut berubah, karena mesin render baca mainDotColor/
        // cornerSquareColor/cornerDotColor — bukan qrColor.
        if (
          field === "qrColor" &&
          !current.isCustomColor
        ) {
          next.mainDotColor = value as string
          next.cornerSquareColor = value as string
          next.cornerDotColor = value as string
        }

        return next
      })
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

  const syncCustomColorsToGlobal = useCallback(() => {
    setSettings((current) => ({
      ...current,
      mainDotColor: current.qrColor,
      cornerSquareColor: current.qrColor,
      cornerDotColor: current.qrColor,
    }))
  }, [])

  const selectLogo = useCallback((file: File) => {
    setPendingLogoFile(file)
    setPendingLogoPreviewUrl(URL.createObjectURL(file))
    setLogoRemoved(false)
  }, [])

  const removeLogo = useCallback(() => {
    setPendingLogoFile(null)
    setPendingLogoPreviewUrl(null)
    // Cuma perlu ditandai "harus dihapus saat save" kalau memang
    // ada logo YANG SUDAH TERSIMPAN. Kalau belum pernah disimpan,
    // gak ada apa-apa yang perlu dihapus dari server.
    setLogoRemoved(Boolean(savedSettings.qrIcon))
  }, [savedSettings.qrIcon])

  const saveSettings = useCallback(
    async () => {
      if (!canManage) {
        toast.error(
          "Anda tidak memiliki izin mengubah QR.",
        )
        return
      }

      setIsSaving(true)

      let finalQrIcon = settings.qrIcon
      let uploadedNewIcon = false

      try {
        // 1. Upload logo baru dulu (kalau ada file pending).
        if (pendingLogoFile) {
          const formData = new FormData()
          formData.append("file", pendingLogoFile)

          const uploadResult = await apiUpload<{
            url: string
          }>("/api/qr/logo", formData)

          finalQrIcon = uploadResult.url
          uploadedNewIcon = true
        } else if (logoRemoved) {
          finalQrIcon = ""
        }

        // 2. Simpan settings final (qrIcon sudah final).
        const response =
          await apiRequest<QRSettingsResponse>(
            "/api/qr",
            {
              method: "PUT",
              body: {
                ...settings,
                qrIcon: finalQrIcon,
              },
            },
          )

        // 3. PUT sukses → baru hapus logo LAMA, kalau memang
        //    diganti atau dihapus.
        const oldIcon = savedSettings.qrIcon

        if (
          oldIcon &&
          oldIcon !== response.settings.qrIcon
        ) {
          void apiRequest(
            `/api/qr/logo?url=${encodeURIComponent(oldIcon)}`,
            { method: "DELETE" },
          ).catch(() => undefined)
        }

        // 4. Bersihkan state pending, sinkronkan draft.
        setPendingLogoFile(null)
        setPendingLogoPreviewUrl(null)
        setLogoRemoved(false)

        setSettings(response.settings)
        setSavedSettings(response.settings)

        QREngine.notifySettingsUpdated(
          response.settings,
        )

        toast.success(
          "Pengaturan QR berhasil disimpan.",
        )
      } catch (error) {
        // Logo baru sempat terupload sukses, tapi PUT settings-nya
        // gagal → hapus lagi logo barunya, jangan sampai orphan.
        if (uploadedNewIcon && finalQrIcon) {
          void apiRequest(
            `/api/qr/logo?url=${encodeURIComponent(finalQrIcon)}`,
            { method: "DELETE" },
          ).catch(() => undefined)
        }

        toast.error(
          error instanceof ApiClientError
            ? error.message
            : "Pengaturan QR gagal disimpan.",
        )
      } finally {
        setIsSaving(false)
      }
    },
    [
      canManage,
      settings,
      savedSettings.qrIcon,
      pendingLogoFile,
      logoRemoved,
    ],
  )

  /**
   * Batalkan draft: kembali ke kondisi TERSIMPAN terakhir (bukan ke
   * default pabrik), DAN bersihkan state logo yang masih "pending"
   * (file baru / penanda hapus) — keduanya bukan bagian dari
   * `settings`, jadi gak ikut ke-reset otomatis cuma lewat
   * setSettings(savedSettings). Tidak menyentuh server sama sekali.
   */
  const cancelDraft = useCallback(() => {
    setSettings(savedSettings)
    setPendingLogoFile(null)
    setPendingLogoPreviewUrl(null)
    setLogoRemoved(false)
  }, [savedSettings])

  // URL yang SEHARUSNYA ditampilkan di preview & thumbnail:
  // prioritas ke blob lokal (logo baru dipilih, belum disimpan),
  // lalu status "sudah dihapus tapi belum disave", baru fallback
  // ke qrIcon yang beneran tersimpan.
  const displayedIcon =
    pendingLogoPreviewUrl ??
    (logoRemoved ? "" : settings.qrIcon)

  return {
    settings,
    savedSettings,
    canManage,
    isLoading,
    isSaving,
    isUploadingLogo:
      isSaving && Boolean(pendingLogoFile),
    isLogoPending:
      Boolean(pendingLogoFile) || logoRemoved,
    displayedIcon,
    errorMessage,
    isDraftModified:
      JSON.stringify(settings) !==
        JSON.stringify(savedSettings) ||
      Boolean(pendingLogoFile) ||
      logoRemoved,
    updateField,
    resetCustomColors,
    syncCustomColorsToGlobal,
    selectLogo,
    removeLogo,
    cancelDraft,
    saveSettings,
    reload: loadSettings,
  }
}