"use client"

import { AlertCircleIcon, QrCode } from "lucide-react"

import { QRGeneratorForm } from "@/components/dashboard/globals/qr/qr-generator-form"
import { QRGeneratorPreview } from "@/components/dashboard/globals/qr/qr-generator-preview"
import { useQrSettings } from "@/hooks/desktop/globals/qr/use-qr-settings"

export function QRGeneratorView() {
  const qr = useQrSettings()

  return (
    <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
      <header className="rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold">
          <QrCode className="size-4 text-primary" />
          QR Generator Studio
        </div>

        <p className="mt-1 text-[12px] text-muted-foreground">
          Atur desain master QR yang akan digunakan oleh
          fitur ARDEN lainnya.
        </p>
      </header>

      <div className="p-5">
        {qr.errorMessage ? (
          <div
            role="alert"
            className="mb-6 flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircleIcon className="size-5 shrink-0" />
            <span>{qr.errorMessage}</span>
          </div>
        ) : null}

        <div className="flex flex-col items-start gap-8 md:flex-row">
          <div className="w-full shrink-0 md:w-75">
            <QRGeneratorPreview
              settings={{
                ...qr.settings,
                qrIcon: qr.displayedIcon,
              }}
              isLoading={qr.isLoading}
              payload="ARDEN-PREVIEW-QR"
            />
          </div>

          <div className="w-full">
            <QRGeneratorForm
              settings={qr.settings}
              displayedIcon={qr.displayedIcon}
              isLogoPending={qr.isLogoPending}
              canManage={qr.canManage}
              isLoading={qr.isLoading}
              isSaving={qr.isSaving}
              isUploadingLogo={qr.isUploadingLogo}
              isDraftModified={qr.isDraftModified}
              onChange={qr.updateField}
              onResetCustomColors={qr.resetCustomColors}
              onSyncCustomColorsToGlobal={qr.syncCustomColorsToGlobal}
              onSelectLogo={qr.selectLogo}
              onRemoveLogo={qr.removeLogo}
              onCancel={qr.cancelDraft}
              onSave={qr.saveSettings}
            />
          </div>
        </div>
      </div>
    </section>
  )
}