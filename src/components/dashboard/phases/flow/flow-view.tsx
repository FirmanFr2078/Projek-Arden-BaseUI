"use client"

import { useState } from "react"
import {
  AlertCircleIcon,
  CalendarCheck2,
  CalendarClock,
  CalendarRange,
  ChevronDown,
  Clock,
  Waves,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { NumberStepper } from "@/components/ui/number-stepper"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { useFlowSettings } from "@/hooks/desktop/phases/flow/use-flow-settings"
import { FLOW_REFERENCE_PRESETS } from "@/lib/flow-presets"
import { FLOW_OVER_LIMIT_CEILING, type FlowReferenceSource } from "@/types/flow"

const REFERENCE_OPTIONS: { value: FlowReferenceSource; label: string; description: string }[] = [
  { value: "syafii", ...FLOW_REFERENCE_PRESETS.syafii },
  { value: "hanafi", ...FLOW_REFERENCE_PRESETS.hanafi },
  { value: "maliki", ...FLOW_REFERENCE_PRESETS.maliki },
  { value: "medis", ...FLOW_REFERENCE_PRESETS.medis },
  {
    value: "custom",
    label: "Custom",
    description: "Isi 4 angka sendiri sesuai kebijakan institusi. Plafon tetap 30 hari.",
  },
]

function formatRange(start: number, end: number) {
  if (start > end) return null
  return start === end ? `Hari ${start}` : `${start}-${end} Hari`
}

export function FlowView() {
  const flow = useFlowSettings()
  const { minDuration, standardDuration, maxDuration, overLimit, referenceSource } = flow.settings

  const isCustom = referenceSource === "custom"

  // null = belum pernah disentuh manual → ikut otomatis (terbuka
  // kalau referensinya "custom", tertutup kalau mazhab/medis).
  // Begitu user klik togglenya sendiri, nilai eksplisit ini yang
  // menang sampai user pilih referensi lain (lihat selectReference
  // di bawah, yang mereset ini balik ke null).
  const [manualAdjustmentOverride, setManualAdjustmentOverride] = useState<boolean | null>(null)
  const isAdjustmentOpen = manualAdjustmentOverride ?? isCustom

  const [isReferenceListOpen, setIsReferenceListOpen] = useState(false)

  const activeReference = REFERENCE_OPTIONS.find((option) => option.value === referenceSource)!

  const total = overLimit || 1
  const segments = [
    {
      label: "Minimum",
      days: minDuration,
      textClassName: "text-sky-600 dark:text-sky-400",
      barClassName: "bg-sky-500",
      icon: CalendarRange,
      range: formatRange(1, minDuration),
    },
    {
      label: "Standard",
      days: standardDuration - minDuration,
      textClassName: "text-emerald-600 dark:text-emerald-400",
      barClassName: "bg-emerald-500",
      icon: CalendarCheck2,
      range: formatRange(minDuration + 1, standardDuration),
    },
    {
      label: "Maximum",
      days: maxDuration - standardDuration,
      textClassName: "text-amber-600 dark:text-amber-400",
      barClassName: "bg-amber-500",
      icon: CalendarClock,
      range: formatRange(standardDuration + 1, maxDuration),
    },
    {
      label: "Over",
      days: overLimit - maxDuration,
      textClassName: "text-rose-600 dark:text-rose-400",
      barClassName: "bg-rose-500",
      icon: Clock,
      range: `\u2265 ${maxDuration + 1} Hari`,
    },
  ] as const

  const fieldOf = (label: (typeof segments)[number]["label"]) =>
    ({
      Minimum: "minDuration",
      Standard: "standardDuration",
      Maximum: "maxDuration",
      Over: "overLimit",
    })[label] as "minDuration" | "standardDuration" | "maxDuration" | "overLimit"

  return (
    <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
      <header className="rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold">
          <Waves className="size-4 text-primary" />
          Duration of Flow
        </div>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Atur ambang durasi haid (hari) yang dipakai fitur Attendance & Menstrual.
        </p>
      </header>

      <div className="p-5">
        {flow.errorMessage ? (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircleIcon className="size-5 shrink-0" />
            <span>{flow.errorMessage}</span>
          </div>
        ) : null}

        {/* ===== Algorithm Simulation ===== */}
        <div className="flex items-center gap-2 text-[13px] font-bold">
          <Waves className="size-4 text-muted-foreground" />
          Algorithm Simulation
        </div>

        {flow.isLoading ? (
          <div className="mt-4 space-y-3">
            <Skeleton className="h-2.5 w-full rounded-full" />
            <div className="flex w-full justify-between">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-2">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-muted transition-all duration-500">
              {segments.map((segment) => (
                <div
                  key={segment.label}
                  className={cn(segment.barClassName, "transition-all duration-500")}
                  style={{ width: `${Math.max(0, (segment.days / total) * 100)}%` }}
                />
              ))}
            </div>

            <div className="flex w-full text-[11px]">
              {segments.map((segment, index) => (
                <div
                  key={segment.label}
                  style={{
                    flexBasis: `${Math.max(0, (segment.days / total) * 100)}%`,
                  }}
                  className={cn(
                    "flex min-w-0 flex-col gap-0.5",
                    index === 0 && "items-start text-left",
                    index === segments.length - 1 && "items-end text-right",
                    index > 0 && index < segments.length - 1 && "items-center text-center",
                  )}
                >
                  <span className={cn("font-bold", segment.textClassName)}>{segment.label}</span>
                  <span className="text-muted-foreground">{segment.range}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ===== Toggle: Nilai Ambang Batas ===== */}
        <button
          type="button"
          onClick={() => setManualAdjustmentOverride(!isAdjustmentOpen)}
          className="mt-6 flex w-full items-center justify-between rounded-2xl border border-border/50 bg-muted/5 p-4 text-left transition-colors hover:border-foreground/20"
        >
          <div>
            <p className="text-[13px] font-bold">Nilai Ambang Batas</p>
            <p className="text-[11px] text-muted-foreground">
              Atur jika ingin langsung melakukan penyesuaian.
            </p>
          </div>

          <span
            className={cn(
              "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300",
              isAdjustmentOpen ? "bg-primary" : "bg-muted-foreground/30",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 size-4 rounded-full bg-background shadow transition-transform duration-300",
                isAdjustmentOpen ? "translate-x-4.5" : "translate-x-0.5",
              )}
            />
          </span>
        </button>

        {/* ===== 4 kartu parameter (muncul kalau toggle di atas ON) ===== */}
        {isAdjustmentOpen ? (
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {segments.map((segment) => {
              const field = fieldOf(segment.label)
              const value = flow.settings[field]

              return (
                <div
                  key={segment.label}
                  className="flex flex-col items-center gap-3 rounded-2xl border border-border/50 bg-background/40 p-4"
                >
                  <div className="flex items-center gap-1.5">
                    <segment.icon className={cn("size-4", segment.textClassName)} />
                    <span className="text-[13px] font-bold">{segment.label}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <NumberStepper
                      value={value}
                      min={1}
                      max={FLOW_OVER_LIMIT_CEILING}
                      disabled={flow.isLoading || !isCustom}
                      onChange={(next) => flow.updateCustomField(field, next)}
                    />
                    <span className="text-[12px] text-muted-foreground">hari</span>
                  </div>
                </div>
              )
            })}
          </div>
        ) : null}

        {/* ===== Referensi: list kartu, bukan dropdown ===== */}
        <div className="mt-6 space-y-2">
          <p className="text-[13px] font-bold">Referensi</p>

          {flow.isLoading ? (
            <Skeleton className="h-16.5 w-full rounded-2xl" />
          ) : (
            <button
              type="button"
              onClick={() => setIsReferenceListOpen((open) => !open)}
              className="flex w-full items-center justify-between rounded-2xl border border-border/50 bg-muted/5 p-4 text-left transition-colors hover:border-foreground/20"
            >
              <div>
                <p className="text-[13px] font-bold">{activeReference.label}</p>
                <p className="text-[11px] text-muted-foreground">{activeReference.description}</p>
              </div>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-300",
                  isReferenceListOpen && "rotate-180",
                )}
              />
            </button>
          )}

          {isReferenceListOpen ? (
            <div className="space-y-1.5 rounded-2xl border border-border/50 p-1.5">
              {REFERENCE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    flow.selectReference(option.value)
                    setManualAdjustmentOverride(null)
                    setIsReferenceListOpen(false)
                  }}
                  className={cn(
                    "flex w-full flex-col gap-0.5 rounded-xl p-3 text-left transition-colors",
                    option.value === referenceSource
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted/40",
                  )}
                >
                  <span className="text-[13px] font-bold">{option.label}</span>
                  <span className="text-[11px] text-muted-foreground">{option.description}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* ===== status & simpan ===== */}
        <div className="mt-6 flex items-center justify-between">
          {flow.isDraftModified ? (
            <Badge variant="outline">Belum disimpan</Badge>
          ) : (
            <Badge variant="secondary">Tersimpan</Badge>
          )}

          <Button
            type="button"
            disabled={!flow.canManage || flow.isLoading || flow.isSaving || !flow.isDraftModified}
            onClick={flow.saveSettings}
          >
            {flow.isSaving ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </div>
    </section>
  )
}