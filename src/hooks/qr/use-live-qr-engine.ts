"use client"

import { useEffect, useRef } from "react"

import {
  createQREngine,
  QREngine,
} from "@/lib/qr-engine"
import type { QRRenderSize } from "@/types/qr"

/**
 * Hook untuk menampilkan QR "hidup" (live) yang mengikuti Master
 * Settings dari QR Generator Studio.
 *
 * - Saat mount: render QR dari Master Settings yang berlaku saat ini.
 * - Saat payload berubah: QR di-update (tanpa remount DOM).
 * - Saat Master Settings disimpan di halaman manapun (dalam tab yang
 *   sama): QR ini otomatis ikut ter-update, tanpa reload halaman.
 *
 * JANGAN dipakai untuk mode draft/edit (QR Generator Studio) — di
 * sana settings sengaja di-pass eksplisit dari form, supaya draft
 * tidak "bocor" ke tempat lain sebelum disimpan.
 *
 * Contoh pemakaian:
 *   const { containerRef } = useLiveQrEngine(student.icode)
 *   return <div ref={containerRef} />
 */
export function useLiveQrEngine(
  payload: string,
  size?: QRRenderSize,
) {
  const containerRef =
    useRef<HTMLDivElement | null>(null)

  const engineRef = useRef(createQREngine(size))

  // Effect 1: mount sekali — render awal + cleanup saat unmount.
  useEffect(() => {
    const container = containerRef.current
    const engine = engineRef.current

    if (!container) {
      return
    }

    void engine.render(container, payload, undefined, true)

    return () => {
      engine.destroy()
    }
    // Sengaja [] — perubahan payload ditangani effect kedua di bawah,
    // effect ini murni untuk lifecycle mount/unmount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Effect 2: update saat payload berubah ATAU saat Master Settings
  // baru saja disimpan di manapun.
  useEffect(() => {
    const container = containerRef.current
    const engine = engineRef.current

    if (!container) {
      return
    }

    void engine.render(container, payload)

    const unsubscribe =
      QREngine.subscribeToMasterSettings((settings) => {
        void engine.render(container, payload, settings)
      })

    return () => {
      unsubscribe()
    }
  }, [payload])

  return { containerRef }
}