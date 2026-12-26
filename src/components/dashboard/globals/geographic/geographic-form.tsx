"use client"

import { Calculator, Globe, MapPin } from "lucide-react"

import { CityCombobox } from "@/components/dashboard/globals/geographic/city-combobox"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { GeographicSettings } from "@/types/geographic"

const triggerClass =
  "flex h-9 w-full items-center justify-between rounded-xl border border-border/50 bg-background/60 px-3 text-[13px] font-medium shadow-inner transition-colors duration-300 hover:border-foreground/30 data-[state=open]:border-foreground/40 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"

const inputClass =
  "h-9 rounded-xl border-border/50 bg-background/60 shadow-inner transition-colors duration-300 hover:border-foreground/30 focus-visible:border-foreground/40"

type GeographicFormProps = {
  settings: GeographicSettings
  canManage: boolean
  isLoading: boolean
  isSaving: boolean
  onChange: <K extends keyof GeographicSettings>(
    field: K,
    value: GeographicSettings[K],
  ) => void
}

export function GeographicForm({
  settings,
  canManage,
  isLoading,
  isSaving,
  onChange,
}: GeographicFormProps) {
  const disabled = isLoading || isSaving || !canManage

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
          <Globe className="size-4" /> Country
        </Label>

        <Select
          value={settings.country}
          onValueChange={(value) => {
            if (value !== null) {
              onChange("country", value)
            }
          }}
          disabled={disabled}
        >
          <SelectTrigger className={triggerClass}>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="Indonesia">
              Indonesia
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
          <MapPin className="size-4 text-primary" /> City /
          Region
        </Label>

        <CityCombobox
          value={settings.city}
          disabled={disabled}
          onChange={(value) => onChange("city", value)}
          className={inputClass}
        />
      </div>

      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
          <Calculator className="size-4" /> Calculation
          Method
        </Label>

        <Select
          value={settings.method}
          onValueChange={(value) => {
            if (value !== null) {
              onChange("method", value)
            }
          }}
          disabled={disabled}
        >
          <SelectTrigger className={triggerClass}>
            <SelectValue />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="20">Kemenag RI</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="md:col-span-3">
        <label className="flex items-center gap-3 rounded-xl border border-border/40 bg-muted/5 p-4">
          <Checkbox
            checked={settings.isApiActive}
            disabled={disabled}
            onCheckedChange={(checked) =>
              onChange(
                "isApiActive",
                Boolean(checked),
              )
            }
          />
          <div>
            <p className="text-sm font-semibold">
              Aktifkan API Eksternal
            </p>
            <p className="text-[11px] text-muted-foreground">
              Kalau dimatikan, fitur yang bergantung pada data
              geografis (mis. jadwal sholat) berhenti
              memanggil API eksternal.
            </p>
          </div>
        </label>
      </div>
    </div>
  )
}