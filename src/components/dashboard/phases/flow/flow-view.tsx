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
import { useFlowSettings } from "@/hooks/desktop/phases/flow/use-flow-settings"
import { FLOW_REFERENCE_PRESETS } from "@/lib/flow-presets"
import { FLOW_OVER_LIMIT_CEILING } from "@/types/flow"

const REFERENCE_OPTIONS = [
  { value: "syafii", label: FLOW_REFERENCE_PRESETS.syafii.label },
  { value: "hanafi", label: FLOW_REFERENCE_PRESETS.hanafi.label },
  { value: "maliki", label: FLOW_REFERENCE_PRESETS.maliki.label },
  { value: "medis", label: FLOW_REFERENCE_PRESETS.medis.label },
  { value: "custom", label: "Custom" },
] as const

export function FlowView() {
  const flow = useFlowSettings()
  const { minDuration, standardDuration, maxDuration, overLimit, referenceSource } = flow.settings

  const isCustom = referenceSource === "custom"
  const activeDescription = isCustom
    ? "Isi 4 angka di bawah sesuai kebijakan institusi sendiri. Plafon tetap 30 hari."
    : FLOW_REFERENCE_PRESETS[referenceSource].description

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

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="flow-min">Minimum (hari)</Label>
            <NumberStepper
              value={minDuration}
              min={1}
              max={FLOW_OVER_LIMIT_CEILING}
              disabled={flow.isLoading || !isCustom}
              onChange={(value) => flow.updateCustomField("minDuration", value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flow-standard">Standard (hari)</Label>
            <NumberStepper
              value={standardDuration}
              min={1}
              max={FLOW_OVER_LIMIT_CEILING}
              disabled={flow.isLoading || !isCustom}
              onChange={(value) => flow.updateCustomField("standardDuration", value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flow-max">Maximum (hari)</Label>
            <NumberStepper
              value={maxDuration}
              min={1}
              max={FLOW_OVER_LIMIT_CEILING}
              disabled={flow.isLoading || !isCustom}
              onChange={(value) => flow.updateCustomField("maxDuration", value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="flow-over">Over (hari)</Label>
            <NumberStepper
              value={overLimit}
              min={1}
              max={FLOW_OVER_LIMIT_CEILING}
              disabled={flow.isLoading || !isCustom}
              onChange={(value) => flow.updateCustomField("overLimit", value)}
            />
          </div>
        </div>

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

        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-border/50 bg-muted/5 p-4 md:flex-row md:items-end md:justify-between">
          <div className="w-full space-y-1.5 md:max-w-xs">
            <Label htmlFor="flow-reference">Referensi</Label>
            <Select
              value={referenceSource}
              onValueChange={(value) =>
                flow.selectReference(value as (typeof REFERENCE_OPTIONS)[number]["value"])
              }
            >
              <SelectTrigger id="flow-reference" disabled={flow.isLoading} className="w-full">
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
            disabled={flow.isLoading}
            onClick={flow.resetToDefault}
          >
            Reset ke Syafi&apos;i
          </Button>
        </div>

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