"use client"

import { AlertCircleIcon } from "lucide-react"

import { QRGeneratorForm } from "@/components/dashboard/globals/qr/qr-generator-form"
import { QRGeneratorPreview } from "@/components/dashboard/globals/qr/qr-generator-preview"
import { useQrSettings } from "@/hooks/desktop/globals/qr/use-qr-settings"

export function QRGeneratorView() {
  const qr = useQrSettings()

  return (
    <section className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          QR Generator
        </h1>

        <p className="text-sm text-muted-foreground">
          Atur desain master QR yang akan digunakan oleh
          fitur ARDEN lainnya.
        </p>
      </header>

      {qr.errorMessage ? (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
        >
          <AlertCircleIcon className="size-5 shrink-0" />
          <span>{qr.errorMessage}</span>
        </div>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)]">
        <QRGeneratorPreview
          settings={qr.settings}
          isLoading={qr.isLoading}
          payload="ARDEN-PREVIEW-QR"
        />

        <div className="rounded-2xl border bg-card/40 p-5">
          <QRGeneratorForm
            settings={qr.settings}
            canManage={qr.canManage}
            isLoading={qr.isLoading}
            isSaving={qr.isSaving}
            isDraftModified={qr.isDraftModified}
            onChange={qr.updateField}
            onResetCustomColors={
              qr.resetCustomColors
            }
            onSave={qr.saveSettings}
          />
        </div>
      </div>
    </section>
  )
}