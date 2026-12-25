"use client"

import { useState } from "react"

import { Minus, Plus } from "lucide-react"

import { cn } from "@/lib/utils"

type NumberStepperProps = {
  value: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  onChange: (value: number) => void
  className?: string
}

/**
 * Pengganti <Input type="number"> native.
 *
 * Dua masalah yang ditangani sekaligus:
 * 1. Panah increment/decrement native disembunyikan total,
 *    diganti tombol +/- sendiri yang bisa di-style sesuai desain.
 * 2. Draft string disimpan TERPISAH dari angka yang sudah commit
 *    (props.value). User bebas mengosongkan field dan mengetik
 *    ulang tanpa dipaksa "lompat ke 0" di tengah proses mengetik.
 *    Angka baru benar-benar commit (dan di-clamp ke min/max) saat
 *    blur, tekan Enter, atau klik tombol +/-.
 */
export function NumberStepper({
  value,
  min = -Infinity,
  max = Infinity,
  step = 1,
  disabled,
  onChange,
  className,
}: NumberStepperProps) {
  const [draft, setDraft] = useState(String(value))
  const [prevValue, setPrevValue] = useState(value)

  // Pola "adjust state during rendering" dari react.dev — BUKAN
  // useEffect. Ini yang menghindari warning react-hooks/set-state-
  // in-effect, sekaligus tetap menyinkronkan draft kalau value
  // berubah dari LUAR (misal reset preset), tanpa mengganggu draft
  // selagi user masih mengetik (value dari parent baru berubah
  // SETELAH commit() di bawah dipanggil, jadi tidak akan saling
  // menimpa).
  if (value !== prevValue) {
    setPrevValue(value)
    setDraft(String(value))
  }

  const commit = (raw: string) => {
    const parsed = Number(raw)

    const next = Number.isFinite(parsed)
      ? Math.min(max, Math.max(min, parsed))
      : value

    setDraft(String(next))
    onChange(next)
  }

  const applyStep = (direction: 1 | -1) => {
    const next = Math.min(
      max,
      Math.max(min, value + direction * step),
    )

    setDraft(String(next))
    onChange(next)
  }

  return (
    <div
      className={cn(
        "flex h-9 items-center overflow-hidden rounded-xl border border-border/50 bg-background/60 shadow-inner transition-colors duration-300",
        disabled
          ? "pointer-events-none opacity-50"
          : "hover:border-foreground/30 focus-within:border-foreground/40",
        className,
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        disabled={disabled || value <= min}
        onClick={() => applyStep(-1)}
        className="flex h-full w-8 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-30"
      >
        <Minus className="size-3.5" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        value={draft}
        disabled={disabled}
        onChange={(event) => {
          const next = event.target.value

          // Hanya terima digit (dan "-" di depan kalau min<0).
          // Sengaja biarkan string kosong di sini — JANGAN
          // dipaksa jadi "0" di titik ini.
          if (/^-?\d*$/.test(next)) {
            setDraft(next)
          }
        }}
        onBlur={() => commit(draft)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur()
          }
        }}
        className="h-full w-full border-none bg-transparent text-center text-[13px] font-medium outline-none focus:outline-none focus:ring-0 disabled:opacity-50"
      />

      <button
        type="button"
        tabIndex={-1}
        disabled={disabled || value >= max}
        onClick={() => applyStep(1)}
        className="flex h-full w-8 shrink-0 items-center justify-center text-muted-foreground transition-colors hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-30"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  )
}