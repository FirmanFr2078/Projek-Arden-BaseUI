"use client"

import {
  AlertCircleIcon,
  CheckCircle2,
  Globe,
  Lightbulb,
  Save,
} from "lucide-react"

import { GeographicForm } from "@/components/dashboard/globals/geographic/geographic-form"
import { GeographicPreview } from "@/components/dashboard/globals/geographic/geographic-preview"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useGeographicSettings } from "@/hooks/desktop/globals/geographic/use-geographic-settings"

export function GeographicView() {
  const geo = useGeographicSettings()

  return (
    <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
      <header className="rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold">
          <Globe className="size-4 text-primary" />
          Geographic Core
        </div>

        <p className="mt-1 text-[12px] text-muted-foreground">
          Parameter lokasi untuk perhitungan eksternal (mis.
          jadwal sholat).
        </p>
      </header>

      <div className="space-y-6 p-5">
        {geo.errorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircleIcon className="size-5 shrink-0" />
            <span>{geo.errorMessage}</span>
          </div>
        ) : null}

        <GeographicForm
          settings={geo.settings}
          canManage={geo.canManage}
          isLoading={geo.isLoading}
          isSaving={geo.isSaving}
          onChange={geo.updateField}
        />

        <GeographicPreview settings={geo.settings} />

        <div
          className={cn(
            "flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-500 sm:flex-row sm:items-center",
            geo.isDraftModified
              ? "border-primary/20 bg-primary/5"
              : "border-border/40 bg-muted/5",
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "rounded-lg p-2",
                geo.isDraftModified
                  ? "bg-primary/10 text-primary"
                  : "border bg-background",
              )}
            >
              {geo.isDraftModified ? (
                <Lightbulb className="size-4 animate-pulse" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
            </div>

            <div>
              <p className="text-sm font-semibold">
                {geo.isDraftModified
                  ? "Unsaved changes"
                  : "Configuration saved"}
              </p>
              <p className="text-xs text-muted-foreground">
                {geo.isDraftModified
                  ? "Simpan untuk memperbarui parameter geografis."
                  : "Parameter geografis sudah tersinkronisasi."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {geo.isDraftModified ? (
              <Button
                type="button"
                variant="outline"
                disabled={geo.isLoading || geo.isSaving}
                onClick={geo.cancelDraft}
                className="h-9 rounded-lg px-4 text-[12px] font-bold"
              >
                Cancel
              </Button>
            ) : null}

            <Button
              type="button"
              disabled={
                geo.isSaving ||
                geo.isLoading ||
                !geo.isDraftModified
              }
              onClick={geo.saveSettings}
              className="h-9 rounded-lg px-4 text-[12px] font-bold"
            >
              <Save className="mr-2 size-3.5" />
              {geo.isSaving ? "Saving..." : "Save Config"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}