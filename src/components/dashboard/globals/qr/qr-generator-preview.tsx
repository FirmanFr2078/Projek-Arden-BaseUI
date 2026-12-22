"use client"

import {
  useEffect,
  useRef,
} from "react"

import {
  createQREngine,
} from "@/lib/qr-engine"
import type { QRSettings } from "@/types/qr"

type QRGeneratorPreviewProps = {
  settings: QRSettings
  isLoading: boolean
  payload?: string
}

export function QRGeneratorPreview({
  settings,
  isLoading,
  payload = "ARDEN-PREVIEW-QR",
}: QRGeneratorPreviewProps) {
  const containerRef =
    useRef<HTMLDivElement | null>(null)

  const engineRef = useRef(
    createQREngine({
      width: 240,
      height: 240,
    }),
  )

  useEffect(() => {
    const container = containerRef.current

    if (!container || isLoading) {
      return
    }

    void engineRef.current.render(
      container,
      payload,
      settings,
      true,
    )
  }, [isLoading, payload, settings])

  useEffect(() => {
    const engine = engineRef.current

    return () => {
      engine.destroy()
    }
  }, [])

  return (
    <div className="flex w-full flex-col items-center gap-4 rounded-2xl border bg-muted/10 p-5 md:w-64">
      <div className="flex w-full items-center justify-between">
        <div>
          <p className="text-sm font-semibold">
            Live Preview
          </p>
          <p className="text-xs text-muted-foreground">
            Master QR design
          </p>
        </div>

        <span className="rounded-full border px-2 py-1 text-2xs text-muted-foreground">
          SVG
        </span>
      </div>

      <div
        className="
          flex
          size-60
          items-center
          justify-center
          rounded-xl
          border
          bg-white
          p-3
          motion-safe:animate-fade-in-down
          motion-reduce:animate-none
        "
      >
        {isLoading ? (
          <div className="size-40 animate-pulse rounded-lg bg-muted" />
        ) : (
          <div
            ref={containerRef}
            className="flex size-full items-center justify-center"
          />
        )}
      </div>

      <p className="text-center font-mono text-2xs tracking-wider text-muted-foreground">
        {payload}
      </p>
    </div>
  )
}