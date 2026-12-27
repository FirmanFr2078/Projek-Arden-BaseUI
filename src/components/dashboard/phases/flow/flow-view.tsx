"use client"

import {
  AlertCircleIcon,
  CalendarCheck2,
  CalendarClock,
  CalendarRange,
  CheckCircle2,
  Clock,
  Lightbulb,
  Save,
  Waves,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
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
]

/**
 * 1 rumus dipakai rata untuk KE-4 segmen (termasuk Over) — tidak
 * ada cabang "≥" khusus.
 */
function formatRange(start: number, end: number) {
  if (start > end) return null
  return start === end ? `Hari ${start}` : `${start}-${end} Hari`
}

type FieldLabel = "Minimum" | "Standard" | "Maximum" | "Over"

export function FlowView() {
  const flow = useFlowSettings()
  const { minDuration, standardDuration, maxDuration, overLimit, referenceSource } = flow.settings
  const isCustom = referenceSource === "custom"

  const total = overLimit || 1
  const segments = [
    {
      label: "Minimum" as const,
      days: minDuration,
      textClassName: "text-sky-600 dark:text-sky-400",
      barClassName: "bg-sky-500/60",
      icon: CalendarRange,
      range: formatRange(1, minDuration),
    },
    {
      label: "Standard" as const,
      days: standardDuration - minDuration,
      textClassName: "text-emerald-600 dark:text-emerald-400",
      barClassName: "bg-emerald-500/60",
      icon: CalendarCheck2,
      range: formatRange(minDuration + 1, standardDuration),
    },
    {
      label: "Maximum" as const,
      days: maxDuration - standardDuration,
      textClassName: "text-amber-600 dark:text-amber-400",
      barClassName: "bg-amber-500/60",
      icon: CalendarClock,
      range: formatRange(standardDuration + 1, maxDuration),
    },
    {
      label: "Over" as const,
      days: overLimit - maxDuration,
      textClassName: "text-rose-600 dark:text-rose-400",
      barClassName: "bg-rose-500/60",
      icon: Clock,
      range: formatRange(maxDuration + 1, overLimit),
    },
  ]

  const fieldOf = (label: FieldLabel) =>
    ({
      Minimum: "minDuration",
      Standard: "standardDuration",
      Maximum: "maxDuration",
      Over: "overLimit",
    })[label] as "minDuration" | "standardDuration" | "maxDuration" | "overLimit"

  /**
   * Batas tiap stepper mengikuti tetangganya SAAT INI — persis pola
   * V3 (`min`/`max` dihitung dari `phase.calculated.*`), cuma di
   * sini benar-benar ditegakkan oleh NumberStepper, bukan cuma
   * hiasan visual.
   */
  const boundsOf = (label: FieldLabel): { min: number; max: number } => {
    switch (label) {
      case "Minimum":
        return { min: 1, max: standardDuration - 1 }
      case "Standard":
        return { min: minDuration + 1, max: maxDuration - 1 }
      case "Maximum":
        return { min: standardDuration + 1, max: overLimit - 1 }
      case "Over":
        return { min: maxDuration + 1, max: FLOW_OVER_LIMIT_CEILING }
    }
  }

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

        {/*
          Pas masih loading, SELURUH isi di bawah ini dikunci total:
          pointer-events-none mematikan klik DAN hover. Kursor sengaja
          TIDAK diubah — tetap kursor biasa, cuma memang nggak
          merespons apa-apa.
        */}
        <div className={cn(flow.isLoading && "pointer-events-none select-none")}>
          {/* ===== Algorithm Simulation ===== */}
          <div className="flex items-center gap-2 text-[13px] font-bold">
            <Waves className="size-4 text-muted-foreground" />
            Algorithm Simulation
          </div>

          {flow.isLoading ? (
            <div className="mt-4 space-y-3">
              <Skeleton className="h-1.5 w-full rounded-full" />
              <div className="flex w-full justify-between">
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-8 w-16" />
              </div>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <div className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted p-0.5 transition-all duration-500">
                {segments.map((segment) => (
                  <div
                    key={segment.label}
                    className={cn(segment.barClassName, "rounded-full transition-all duration-500")}
                    style={{ width: `${Math.max(0, (segment.days / total) * 100)}%` }}
                  />
                ))}
              </div>

              <div className="flex w-full gap-1">
                {segments.map((segment) => (
                  <div
                    key={segment.label}
                    style={{ width: `${Math.max(0, (segment.days / total) * 100)}%` }}
                    className="flex min-w-max flex-col items-center text-center"
                  >
                    <span className={cn("text-[12px] font-bold", segment.textClassName)}>
                      {segment.label}
                    </span>
                    <span className="text-[11px] text-muted-foreground">{segment.range}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ===== Switch: Nilai Ambang Batas (= mode Custom) ===== */}
          <button
            type="button"
            disabled={flow.isLoading}
            onClick={() => flow.toggleCustom()}
            className="mt-6 flex w-full items-center justify-between gap-4 rounded-2xl border border-border/50 bg-muted/5 p-4 text-left transition-colors hover:border-foreground/20 disabled:pointer-events-none disabled:opacity-50"
          >
            <div>
              <p className="text-[13px] font-bold">Nilai Ambang Batas</p>
              <p className="text-[11px] text-muted-foreground">
                Default mengikuti referensi ahli di bawah. Aktifkan untuk mengatur Minimum,
                Standard, Maximum, dan Over secara manual.
              </p>
            </div>

            <span
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full transition-colors duration-500",
                isCustom ? "bg-primary" : "bg-muted-foreground/30",
              )}
            >
              <span
                className={cn(
                  "absolute top-0.5 size-4 rounded-full bg-background shadow transition-transform duration-500",
                  isCustom ? "translate-x-4.5" : "translate-x-0.5",
                )}
              />
            </span>
          </button>

          {/* ===== Crossfade: list Referensi Ahli <-> 4 kartu input manual ===== */}
          {flow.isLoading ? (
            <Skeleton className="mt-4 h-40 w-full rounded-2xl" />
          ) : (
            <div className="relative mt-4 grid">
              <div
                className={cn(
                  "col-start-1 row-start-1 grid transition-[grid-template-rows,opacity] duration-500 ease-in-out",
                  isCustom
                    ? "pointer-events-none grid-rows-[0fr] opacity-0"
                    : "grid-rows-[1fr] opacity-100",
                )}
              >
                <div className="overflow-hidden">
                  <p className="mb-2 text-[13px] font-bold">Referensi Ahli</p>
                  <div className="space-y-1">
                    {REFERENCE_OPTIONS.map((option) => (
                      <label
                        key={option.value}
                        className="flex cursor-pointer items-start gap-3 rounded-xl p-3 transition-colors hover:bg-muted/40"
                      >
                        <Checkbox
                          checked={referenceSource === option.value}
                          onCheckedChange={() => flow.selectReference(option.value)}
                          className="mt-0.5"
                        />
                        <span className="flex flex-col">
                          <span className="text-[13px] font-bold">{option.label}</span>
                          <span className="text-[11px] text-muted-foreground">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className={cn(
                  "col-start-1 row-start-1 grid transition-[grid-template-rows,opacity] duration-500 ease-in-out",
                  isCustom
                    ? "grid-rows-[1fr] opacity-100"
                    : "pointer-events-none grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {segments.map((segment) => {
                      const field = fieldOf(segment.label)
                      const bounds = boundsOf(segment.label)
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
                              min={bounds.min}
                              max={bounds.max}
                              disabled={flow.isLoading}
                              onChange={(next) => flow.updateCustomField(field, next)}
                            />
                            <span className="text-[12px] text-muted-foreground">hari</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ===== status & simpan ===== */}
          {flow.isLoading ? (
            <Skeleton className="mt-6 h-[72px] w-full rounded-xl" />
          ) : (
            <div
              className={cn(
                "mt-6 flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-500 sm:flex-row sm:items-center",
                flow.isDraftModified
                  ? "border-primary/20 bg-primary/5"
                  : "border-border/40 bg-muted/5",
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "rounded-lg p-2",
                    flow.isDraftModified
                      ? "bg-primary/10 text-primary"
                      : "border bg-background",
                  )}
                >
                  {flow.isDraftModified ? (
                    <Lightbulb className="size-4 animate-pulse" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold">
                    {flow.isDraftModified ? "Unsaved changes" : "Configuration saved"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {flow.isDraftModified
                      ? "Simpan untuk memperbarui ambang Flow."
                      : "Pengaturan Flow sudah tersinkronisasi."}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {flow.isDraftModified ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={flow.isLoading || flow.isSaving}
                    onClick={flow.cancelDraft}
                    className="h-9 rounded-lg px-4 text-[12px] font-bold"
                  >
                    Cancel
                  </Button>
                ) : null}

                <Button
                  type="button"
                  disabled={
                    !flow.canManage || flow.isLoading || flow.isSaving || !flow.isDraftModified
                  }
                  onClick={flow.saveSettings}
                  className="h-9 rounded-lg px-4 text-[12px] font-bold"
                >
                  <Save className="mr-2 size-3.5" />
                  {flow.isSaving ? "Saving..." : "Save Config"}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}