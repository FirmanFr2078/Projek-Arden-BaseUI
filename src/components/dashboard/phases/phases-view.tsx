"use client"

import { AlertCircleIcon, Waves } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { NumberStepper } from "@/components/ui/number-stepper"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { usePhasesSettings } from "@/hooks/desktop/phases/use-phases-settings"
import { MENSTRUAL_REFERENCE_PRESETS } from "@/lib/menstrual-presets"
import { MENSTRUAL_OVER_LIMIT_CEILING } from "@/types/menstrual"

const REFERENCE_OPTIONS = [
  { value: "syafii", label: MENSTRUAL_REFERENCE_PRESETS.syafii.label },
  { value: "hanafi", label: MENSTRUAL_REFERENCE_PRESETS.hanafi.label },
  { value: "maliki", label: MENSTRUAL_REFERENCE_PRESETS.maliki.label },
  { value: "medis", label: MENSTRUAL_REFERENCE_PRESETS.medis.label },
  { value: "custom", label: "Custom" },
] as const

export function PhasesView() {
  const phases = usePhasesSettings()
  const { minDuration, standardDuration, maxDuration, overLimit, referenceSource } = phases.settings

  const isCustom = referenceSource === "custom"
  const activeDescription = isCustom
    ? "Isi 4 angka di bawah sesuai kebijakan institusi sendiri. Plafon tetap 30 hari."
    : MENSTRUAL_REFERENCE_PRESETS[referenceSource].description

  const total = overLimit || 1
  const segments = [
    { label: "Minimum", days: minDuration, className: "bg-sky-500" },
    { label: "Standard", days: standardDuration - minDuration, className: "bg-emerald-500" },
    { label: "Maximum", days: maxDuration - standardDuration, className: "bg-amber-500" },
    { label: "Over", days: overLimit - maxDuration, className: "bg-rose-500" },
  ]

  return (
    <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
      <header className="rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold">
          <Waves className="size-4 text-primary" />
          4-Phase Time Range
        </div>

        <p className="mt-1 text-[12px] text-muted-foreground">
          Atur ambang durasi haid (hari) yang dipakai fitur Attendance & Menstrual.
        </p>
      </header>

      <div className="p-5">
        {phases.errorMessage ? (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircleIcon className="size-5 shrink-0" />
            <span>{phases.errorMessage}</span>
          </div>
        ) : null}

        {/* ===== parameter kontrol ===== */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="phase-min">Minimum (hari)</Label>
            <NumberStepper
              value={minDuration}
              min={1}
              max={MENSTRUAL_OVER_LIMIT_CEILING}
              disabled={phases.isLoading || !isCustom}
              onChange={(value) => phases.updateCustomField("minDuration", value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phase-standard">Standard (hari)</Label>
            <NumberStepper
              value={standardDuration}
              min={1}
              max={MENSTRUAL_OVER_LIMIT_CEILING}
              disabled={phases.isLoading || !isCustom}
              onChange={(value) => phases.updateCustomField("standardDuration", value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phase-max">Maximum (hari)</Label>
            <NumberStepper
              value={maxDuration}
              min={1}
              max={MENSTRUAL_OVER_LIMIT_CEILING}
              disabled={phases.isLoading || !isCustom}
              onChange={(value) => phases.updateCustomField("maxDuration", value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phase-over">Over (hari)</Label>
            <NumberStepper
              value={overLimit}
              min={1}
              max={MENSTRUAL_OVER_LIMIT_CEILING}
              disabled={phases.isLoading || !isCustom}
              onChange={(value) => phases.updateCustomField("overLimit", value)}
            />
          </div>
        </div>

        {/* ===== simulasi bar ===== */}
        <div className="mt-5 space-y-2">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
            {segments.map((segment) => (
              <div
                key={segment.label}
                className={segment.className}
                style={{ width: `${Math.max(0, (segment.days / total) * 100)}%` }}
              />
            ))}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
            {segments.map((segment) => (
              <span key={segment.label} className="flex items-center gap-1.5">
                <span className={`size-2 rounded-full ${segment.className}`} />
                {segment.label} ({Math.max(0, segment.days)} hari)
              </span>
            ))}
          </div>
        </div>

        {/* ===== penyesuaian referensi ===== */}
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border/50 bg-muted/5 p-4 md:flex-row md:items-end md:justify-between">
          <div className="w-full space-y-1.5 md:max-w-xs">
            <Label htmlFor="phase-reference">Referensi</Label>
            <Select
              value={referenceSource}
              onValueChange={(value) =>
                phases.selectReference(value as (typeof REFERENCE_OPTIONS)[number]["value"])
              }
            >
              <SelectTrigger id="phase-reference" disabled={phases.isLoading} className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {REFERENCE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-[12px] text-muted-foreground">{activeDescription}</p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={phases.isLoading}
            onClick={phases.resetToDefault}
          >
            Reset ke Syafi&apos;i
          </Button>
        </div>

        {/* ===== status & simpan ===== */}
        <div className="mt-6 flex items-center justify-between">
          {phases.isDraftModified ? (
            <Badge variant="outline">Belum disimpan</Badge>
          ) : (
            <Badge variant="secondary">Tersimpan</Badge>
          )}

          <Button
            type="button"
            disabled={
              !phases.canManage || phases.isLoading || phases.isSaving || !phases.isDraftModified
            }
            onClick={phases.saveSettings}
          >
            {phases.isSaving ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>
      </div>
    </section>
  )
}