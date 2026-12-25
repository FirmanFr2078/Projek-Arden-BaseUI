"use client"

import {
  useEffect,
  useRef,
  useState,
} from "react"

import {
  Download,
  RefreshCw,
  RotateCcw,
  Scan,
} from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { createQREngine } from "@/lib/qr-engine"
import { cn } from "@/lib/utils"
import type { QRSettings } from "@/types/qr"

type QRGeneratorPreviewProps = {
  settings: QRSettings
  isLoading: boolean
  payload?: string
}

// Ukuran EXPORT (file yang didownload), terpisah total dari
// ukuran preview di layar (tetap 240x240, lihat engineRef di
// bawah). Studio sengaja tetap kecil biar ringan dipakai edit;
// file yang didownload tidak boleh ikut kekecilan karena itu.
const QR_EXPORT_SIZES = [
  { label: "Small — 512px", value: 512 },
  { label: "Medium — 1024px", value: 1024 },
  { label: "Large — 2048px", value: 2048 },
] as const

type QrExportSizeValue =
  (typeof QR_EXPORT_SIZES)[number]["value"]

export function QRGeneratorPreview({
  settings,
  isLoading,
  payload = "ARDEN-PREVIEW-QR",
}: QRGeneratorPreviewProps) {
  // Payload test disimpan lokal di sini, BUKAN di useQrSettings().
  // Jadi ngetik payload test gak pernah jadi bagian dari Master
  // QR Configuration.
  const [previewPayload, setPreviewPayload] =
    useState(payload)

  // Default ukuran export: paling tajam (Large). User tetap bisa
  // pilih yang lebih kecil kalau memang itu kebutuhannya.
  const [exportSize, setExportSize] =
    useState<QrExportSizeValue>(2048)

  const containerRef =
    useRef<HTMLDivElement | null>(null)

  const engineRef = useRef(
    createQREngine({
      width: 240,
      height: 240,
    }),
  )

  // Effect 1: mount sekali — render awal + cleanup saat unmount.
  useEffect(() => {
    const container = containerRef.current
    const engine = engineRef.current

    if (!container) {
      return
    }

    void engine.render(
      container,
      previewPayload,
      settings,
      true,
    )

    return () => {
      engine.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Effect 2: update halus (tanpa remount DOM) tiap payload test
  // atau draft settings berubah.
  useEffect(() => {
    const container = containerRef.current
    const engine = engineRef.current

    if (!container) {
      return
    }

    let active = true

    const update = async () => {
      try {
        await engine.render(
          container,
          previewPayload,
          settings,
        )
      } catch (error) {
        if (!active) {
          return
        }

        console.error(
          "QR Engine preview update failed:",
          error,
        )

        toast.error(
          "QR Engine gagal memperbarui preview.",
        )
      }
    }

    void update()

    return () => {
      active = false
    }
  }, [previewPayload, settings])

  const handleRefresh = async () => {
    const container = containerRef.current
    const engine = engineRef.current

    if (!container) {
      return
    }

    try {
      await engine.render(
        container,
        previewPayload,
        settings,
        true,
      )

      toast.success("QR Preview refreshed.", {
        duration: 1500,
      })
    } catch (error) {
      console.error(
        "QR Preview refresh failed:",
        error,
      )

      toast.error(
        "Failed to refresh QR Preview.",
      )
    }
  }

  const handleResetPreview = () => {
    setPreviewPayload(payload)

    toast.info("Preview payload reset.", {
      duration: 1500,
    })
  }

  const handleDownload = async (
    format: "png" | "svg",
  ) => {
    const engine = engineRef.current

    try {
      // Sengaja pakai exportAtSize(), BUKAN download() lama.
      // download() lama cuma mengekspor apa yang sedang tampil di
      // preview (240x240) — selalu kekecilan untuk cetak.
      // exportAtSize() membuat instance terpisah, jadi ukuran
      // file yang didownload sepenuhnya independen dari ukuran
      // preview di layar.
      await engine.exportAtSize(
        format,
        {
          width: exportSize,
          height: exportSize,
        },
        "ARDEN-QRCode",
      )

      toast.success(
        `QR Code downloaded as ${format.toUpperCase()} (${exportSize}px).`,
        { duration: 1800 },
      )
    } catch (error) {
      console.error(
        "QR Preview download failed:",
        error,
      )

      toast.error("Failed to download QR Code.")
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      {/* STUDIO CANVAS */}
      <div className="group relative isolate flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-border/40 bg-muted/20 p-6">
        {/* Grid dekoratif — pakai inline style, bukan utility
            Tailwind, biar gak tergantung versi Tailwind proyek. */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(136,136,136,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(136,136,136,0.08) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
            maskImage:
              "radial-gradient(ellipse 60% 60% at 50% 50%, #000 10%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 60% at 50% 50%, #000 10%, transparent 100%)",
          }}
        />

        <div
          className={cn(
            "relative z-10 size-60 overflow-hidden ring-1 ring-border/20 shadow-xl transition-all duration-300",
            settings.qrShape === "circle"
              ? "rounded-full"
              : "rounded-md",
          )}
          style={{
            backgroundColor: settings.isBgTransparent
              ? "transparent"
              : settings.bgColor || "transparent",
            backgroundImage: settings.isBgTransparent
              ? "linear-gradient(45deg, rgba(148,148,148,0.16) 25%, transparent 25%, transparent 75%, rgba(148,148,148,0.16) 75%), linear-gradient(45deg, rgba(148,148,148,0.16) 25%, transparent 25%, transparent 75%, rgba(148,148,148,0.16) 75%)"
              : "none",
            backgroundSize: settings.isBgTransparent
              ? "16px 16px"
              : "auto",
            backgroundPosition: settings.isBgTransparent
              ? "0 0, 8px 8px"
              : "0 0",
          }}
        >
          {isLoading ? (
            <div className="size-full animate-pulse bg-muted" />
          ) : (
            <div
              ref={containerRef}
              className="pointer-events-none flex size-full items-center justify-center"
            />
          )}
        </div>

        {/* PAYLOAD TEST INPUT */}
        <div className="relative z-10 mt-6 flex w-full justify-center px-2 opacity-80 transition-opacity duration-300 group-hover:opacity-100">
          <div className="flex w-full items-center gap-2.5 rounded-lg border border-border/40 bg-background/50 px-3 py-1.5 shadow-sm backdrop-blur-md transition-all focus-within:border-primary/50 focus-within:ring-1 focus-within:ring-primary/20">
            <Scan className="size-3.5 shrink-0 text-muted-foreground" />
            <div className="h-3.5 w-px shrink-0 bg-border/60" />
            <input
              type="text"
              value={previewPayload}
              onChange={(event) =>
                setPreviewPayload(event.target.value)
              }
              disabled={isLoading}
              className="m-0 w-full border-none bg-transparent p-0 font-mono text-[11px] font-semibold tracking-widest text-foreground outline-none focus:outline-none focus:ring-0 disabled:opacity-50"
              placeholder="Test payload..."
              spellCheck={false}
            />
          </div>
        </div>
      </div>

      {/* CONTROLS */}
      <div className="grid w-full grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleRefresh}
          disabled={isLoading}
          className="group h-9 border-border/50 text-[11px] font-bold shadow-sm transition-colors hover:border-blue-500/30 hover:bg-blue-500/10 hover:text-blue-400"
        >
          <RefreshCw className="mr-1.5 size-3.5 text-muted-foreground group-hover:text-blue-400" />
          Refresh
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={handleResetPreview}
          disabled={isLoading}
          className="group h-9 border-border/50 text-[11px] font-bold shadow-sm transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
        >
          <RotateCcw className="mr-1.5 size-3.5 text-muted-foreground group-hover:text-red-400" />
          Reset
        </Button>
      </div>

      {/* EXPORT SIZE — HANYA berlaku untuk file yang didownload di
          bawah ini. Tidak menyentuh pengaturan Studio/Master
          Settings sama sekali. */}
      <div className="flex w-full items-center justify-between gap-3 rounded-lg border border-border/40 bg-muted/10 px-3 py-2">
        <span className="text-[11px] font-semibold text-muted-foreground">
          Export size
        </span>

        <Select
          value={String(exportSize)}
          onValueChange={(value) =>
            setExportSize(
              Number(value) as QrExportSizeValue,
            )
          }
        >
          <SelectTrigger className="h-7 w-35 text-[11px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {QR_EXPORT_SIZES.map((option) => (
              <SelectItem
                key={option.value}
                value={String(option.value)}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid w-full grid-cols-2 gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => handleDownload("png")}
          disabled={isLoading}
          className="group h-9 border-border/50 text-[11px] font-bold shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
        >
          <Download className="mr-1.5 size-3.5 text-muted-foreground group-hover:text-primary" />
          Export PNG
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => handleDownload("svg")}
          disabled={isLoading}
          className="group h-9 border-border/50 text-[11px] font-bold shadow-sm transition-colors hover:border-primary/30 hover:bg-primary/10 hover:text-primary"
        >
          <Download className="mr-1.5 size-3.5 text-muted-foreground group-hover:text-primary" />
          Export SVG
        </Button>
      </div>
    </div>
  )
}