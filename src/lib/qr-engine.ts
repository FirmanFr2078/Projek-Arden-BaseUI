import QRCodeStyling from "qr-code-styling"

import {
  buildQrRendererOptions,
} from "@/engine/qr-engine"
import type {
  QRRenderSize,
  QRSettings,
} from "@/types/qr"

type QRFormat =
  | "png"
  | "svg"
  | "jpeg"
  | "webp"

type QRSettingsResponse = {
  success: true
  data: {
    settings: QRSettings
  }
}

type QrMasterSettingsListener = (
  settings: QRSettings,
) => void

export class QREngine {
  private qr: QRCodeStyling | null = null

  private container: HTMLElement | null = null

  private currentPayload = ""

  private currentSettings: QRSettings | null = null

  private currentSize: QRRenderSize

  private static settingsCache: QRSettings | null = null

  private static settingsPromise:
    | Promise<QRSettings>
    | null = null

  private static listeners =
    new Set<QrMasterSettingsListener>()

  constructor(
    size: QRRenderSize = {
      width: 180,
      height: 180,
    },
  ) {
    this.currentSize = size
  }

  static async getMasterSettings(
    forceRefresh = false,
  ): Promise<QRSettings> {
    if (
      !forceRefresh &&
      QREngine.settingsCache
    ) {
      return QREngine.settingsCache
    }

    if (
      !forceRefresh &&
      QREngine.settingsPromise
    ) {
      return QREngine.settingsPromise
    }

    QREngine.settingsPromise = (async () => {
      const response = await fetch("/api/qr", {
        method: "GET",
        cache: "no-store",
      })

      if (!response.ok) {
        throw new Error(
          "Pengaturan QR tidak dapat dimuat.",
        )
      }

      const json =
        (await response.json()) as
          | QRSettingsResponse
          | {
              success: false
              message?: string
            }

      if (!json.success || !json.data) {
        throw new Error(
          "Response pengaturan QR tidak valid.",
        )
      }

      QREngine.settingsCache =
        json.data.settings

      return json.data.settings
    })()

    try {
      return await QREngine.settingsPromise
    } finally {
      QREngine.settingsPromise = null
    }
  }

  static invalidateMasterSettings() {
    QREngine.settingsCache = null
    QREngine.settingsPromise = null
  }

  /**
   * Daftarkan listener yang dipanggil setiap kali Master Settings
   * QR BERHASIL disimpan (bukan saat masih draft/diubah-ubah).
   * Mengembalikan fungsi unsubscribe.
   */
  static subscribeToMasterSettings(
    listener: QrMasterSettingsListener,
  ): () => void {
    QREngine.listeners.add(listener)

    return () => {
      QREngine.listeners.delete(listener)
    }
  }

  /**
   * Dipanggil setelah Master Settings berhasil disimpan ke server.
   * Memperbarui cache DAN memberi tahu semua QR yang sedang aktif
   * (mode live, bukan draft) untuk ikut refresh — tanpa reload.
   */
  static notifySettingsUpdated(
    settings: QRSettings,
  ) {
    QREngine.settingsCache = settings
    QREngine.settingsPromise = null

    QREngine.listeners.forEach((listener) => {
      listener(settings)
    })
  }

  async render(
    container: HTMLElement,
    payload: string,
    settings?: QRSettings,
    forceNew = false,
  ) {
    if (typeof window === "undefined") {
      throw new Error(
        "QREngine hanya dapat dijalankan di browser.",
      )
    }

    const cleanPayload = payload.trim()

    this.container = container
    this.currentPayload = cleanPayload

    if (!cleanPayload) {
      container.innerHTML = ""
      this.qr = null
      return
    }

    const effectiveSettings =
      settings ??
      (await QREngine.getMasterSettings())

    this.currentSettings = effectiveSettings

    const options = buildQrRendererOptions(
      cleanPayload,
      effectiveSettings,
      this.currentSize,
    )

    if (!this.qr || forceNew) {
      container.innerHTML = ""

      this.qr = new QRCodeStyling(options)

      this.qr.append(container)

      return
    }

    this.qr.update(options)
  }

  async generate(
    payload: string,
    options?: {
      width?: number
      height?: number
      settings?: QRSettings
    },
  ): Promise<Blob> {
    const settings =
      options?.settings ??
      (await QREngine.getMasterSettings())

    const size: QRRenderSize = {
      width:
        options?.width ??
        this.currentSize.width,
      height:
        options?.height ??
        this.currentSize.height,
    }

    const rendererOptions =
      buildQrRendererOptions(
        payload,
        settings,
        size,
      )

    const qr = new QRCodeStyling(
      rendererOptions,
    )

    const blob = await qr.getRawData("svg")

    if (!blob) {
      throw new Error(
        "QREngine menghasilkan output kosong.",
      )
    }

    return blob
  }

  async download(
    format: QRFormat,
    name = "ARDEN-QRCode",
  ) {
    if (!this.qr) {
      throw new Error(
        "Belum ada QR aktif.",
      )
    }

    await this.qr.download({
      name,
      extension: format,
    })
  }

  /**
   * Export QR pada UKURAN BERAPA PUN, independen dari ukuran
   * instance preview yang sedang tampil di layar (this.qr).
   *
   * Dipakai khusus tombol Export: kualitas file yang didownload
   * tidak pernah ikut kekecilan hanya karena preview di layar
   * sengaja dibuat kecil untuk hemat render.
   *
   * Instance QR baru dibuat sementara untuk sekali download,
   * lalu dibuang — TIDAK menggantikan this.qr milik preview.
   */
  async exportAtSize(
    format: QRFormat,
    size: QRRenderSize,
    name = "ARDEN-QRCode",
  ) {
    if (!this.currentPayload) {
      throw new Error(
        "Belum ada payload QR untuk diexport.",
      )
    }

    const settings =
      this.currentSettings ??
      (await QREngine.getMasterSettings())

    const options = buildQrRendererOptions(
      this.currentPayload,
      settings,
      size,
    )

    const exportInstance = new QRCodeStyling(
      options,
    )

    await exportInstance.download({
      name,
      extension: format,
    })
  }

  destroy() {
    if (this.container) {
      this.container.innerHTML = ""
    }

    this.qr = null
    this.container = null
    this.currentPayload = ""
    this.currentSettings = null
  }
}

export function createQREngine(
  size?: QRRenderSize,
) {
  return new QREngine(size)
}