"use client"

import { Calculator, Globe, MapPin } from "lucide-react"

import { CityCombobox } from "@/components/dashboard/globals/geographic/city-combobox"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import type { GeographicSettings } from "@/types/geographic"

const triggerClass =
  "flex data-[size=default]:h-9 w-full items-center justify-between rounded-xl border border-border/50 bg-background/60 px-3 text-[13px] font-medium shadow-inner transition-colors duration-300 hover:border-foreground/30 data-[state=open]:border-foreground/40 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"

const inputClass =
  "h-9 rounded-xl border-border/50 bg-background/60 shadow-inner transition-colors duration-300 hover:border-foreground/30 focus-visible:border-foreground/40 focus-visible:ring-0"

const COUNTRY_ITEMS = [{ value: "Indonesia", label: "Indonesia" }]
const METHOD_ITEMS = [{ value: "20", label: "Kemenag RI" }]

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
  // Selagi fetch awal berlangsung, tampilkan skeleton — BUKAN form
  // asli dalam keadaan disabled. Kalau pakai disabled, browser
  // nampilin cursor "not-allowed" yang kesannya "gak boleh/error",
  // padahal cuma lagi nunggu data. Skeleton lebih jelas nunjukin
  // "lagi loading", sesuai yang kamu mau.
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
            <Globe className="size-4" /> Country
          </Label>
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
            <MapPin className="size-4 text-primary" /> City /
            Region
          </Label>
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>

        <div className="space-y-2">
          <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
            <Calculator className="size-4" /> Calculation
            Method
          </Label>
          <Skeleton className="h-9 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  const disabled = isSaving || !canManage

  return (
    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
      <div className="space-y-2">
        <Label className="flex items-center gap-2 text-[12.5px] font-semibold">
          <Globe className="size-4" /> Country
        </Label>

        <Select
          items={COUNTRY_ITEMS}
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
          items={METHOD_ITEMS}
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
    </div>
  )
}