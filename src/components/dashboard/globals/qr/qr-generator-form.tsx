"use client"

import {
  CheckCircle2,
  Image as ImageIcon,
  Lightbulb,
  Save,
  ShieldCheck,
  X,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { NumberStepper } from "@/components/ui/number-stepper"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { QRSettings } from "@/types/qr"

type QRGeneratorFormProps = {
  settings: QRSettings
  displayedIcon: string
  isLogoPending: boolean
  canManage: boolean
  isLoading: boolean
  isSaving: boolean
  isUploadingLogo: boolean
  isDraftModified: boolean
  onChange: <K extends keyof QRSettings>(
    field: K,
    value: QRSettings[K],
  ) => void
  onResetCustomColors: () => void
  onSyncCustomColorsToGlobal: () => void
  onSelectLogo: (file: File) => void
  onRemoveLogo: () => void
  onCancel: () => void
  onSave: () => void
}

const triggerClass =
  "flex h-9 w-full items-center justify-between rounded-xl border border-border/50 bg-background/60 px-3 text-[13px] font-medium shadow-inner transition-colors duration-300 hover:border-foreground/30 data-[state=open]:border-foreground/40 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0"

const inputClass =
  "h-9 rounded-xl border-border/50 bg-background/60 shadow-inner transition-colors duration-300 hover:border-foreground/30 focus-visible:border-foreground/40"

function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: LucideIcon
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center gap-2 border-b border-border/50 pb-2">
      <Icon className="size-4 text-primary" />
      <h3 className="text-[13px] font-bold uppercase tracking-wider text-foreground/80">
        {children}
      </h3>
    </div>
  )
}

export function QRGeneratorForm({
  settings,
  displayedIcon,
  isLogoPending,
  canManage,
  isLoading,
  isSaving,
  isUploadingLogo,
  isDraftModified,
  onChange,
  onResetCustomColors,
  onSyncCustomColorsToGlobal,
  onSelectLogo,
  onRemoveLogo,
  onCancel,
  onSave,
}: QRGeneratorFormProps) {
  const disabled =
    isLoading ||
    isSaving ||
    isUploadingLogo ||
    !canManage

  return (
    <div className="flex w-full flex-col gap-8">
      {/* =========================================================
          ENGINE, SHAPES & COLORS
          ========================================================= */}
      <div className="space-y-6">
        <SectionHeading icon={ShieldCheck}>
          Engine, Shapes & Colors
        </SectionHeading>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label className="text-[12.5px] font-semibold">
              Overall Shape
            </Label>

            <Select
              value={settings.qrShape}
              onValueChange={(value) =>
                onChange(
                  "qrShape",
                  value as QRSettings["qrShape"],
                )
              }
              disabled={disabled}
            >
              <SelectTrigger className={triggerClass}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="square">
                  Square
                </SelectItem>
                <SelectItem value="circle">
                  Circle
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[12.5px] font-semibold">
              Error Correction
            </Label>

            <Select
              value={settings.errorLevel}
              onValueChange={(value) =>
                onChange(
                  "errorLevel",
                  value as QRSettings["errorLevel"],
                )
              }
              disabled={disabled}
            >
              <SelectTrigger className={triggerClass}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem
                  value="L"
                  disabled={Boolean(displayedIcon)}
                >
                  Low - 7%
                </SelectItem>
                <SelectItem
                  value="M"
                  disabled={Boolean(displayedIcon)}
                >
                  Medium - 15%
                </SelectItem>
                <SelectItem value="Q">
                  Quartile - 25%
                </SelectItem>
                <SelectItem value="H">
                  High - 30%
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[12.5px] font-semibold">
              Main Dot Pattern
            </Label>

            <Select
              value={settings.qrPattern}
              onValueChange={(value) =>
                onChange(
                  "qrPattern",
                  value as QRSettings["qrPattern"],
                )
              }
              disabled={disabled}
            >
              <SelectTrigger className={triggerClass}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="square">
                  Square
                </SelectItem>
                <SelectItem value="dots">
                  Dots
                </SelectItem>
                <SelectItem value="rounded">
                  Rounded
                </SelectItem>
                <SelectItem value="extra-rounded">
                  Extra Rounded
                </SelectItem>
                <SelectItem value="classy">
                  Classy
                </SelectItem>
                <SelectItem value="classy-rounded">
                  Classy Rounded
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[12.5px] font-semibold">
              Outer Eye
            </Label>

            <Select
              value={settings.cornerSquare}
              onValueChange={(value) =>
                onChange(
                  "cornerSquare",
                  value as QRSettings["cornerSquare"],
                )
              }
              disabled={disabled}
            >
              <SelectTrigger className={triggerClass}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="square">
                  Square
                </SelectItem>
                <SelectItem value="dot">
                  Dot
                </SelectItem>
                <SelectItem value="rounded">
                  Rounded
                </SelectItem>
                <SelectItem value="extra-rounded">
                  Extra Rounded
                </SelectItem>
                <SelectItem value="classy">
                  Classy
                </SelectItem>
                <SelectItem value="classy-rounded">
                  Classy Rounded
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-[12.5px] font-semibold">
              Inner Pupil
            </Label>

            <Select
              value={settings.cornerDot}
              onValueChange={(value) =>
                onChange(
                  "cornerDot",
                  value as QRSettings["cornerDot"],
                )
              }
              disabled={disabled}
            >
              <SelectTrigger className={triggerClass}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="square">
                  Square
                </SelectItem>
                <SelectItem value="dot">
                  Dot
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* ---------------------------------------------------
              BACKGROUND COLOR — swatch & toggle Transparent
              sejajar dalam 1 baris
              --------------------------------------------------- */}
          <div className="space-y-2">
            <Label className="text-[12.5px] font-semibold">
              Background Color
            </Label>

            <div className="flex items-center gap-3">
              <ColorField
                value={settings.bgColor}
                disabled={
                  disabled || settings.isBgTransparent
                }
                onChange={(value) =>
                  onChange("bgColor", value)
                }
                className="flex-1"
              />

              <label
                className={cn(
                  "flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border/50 bg-muted/10 px-3 transition-colors",
                  disabled
                    ? "pointer-events-none opacity-50"
                    : "hover:bg-muted/30",
                )}
              >
                <span className="text-2xs font-medium text-muted-foreground select-none">
                  Transparent
                </span>
                <Checkbox
                  checked={settings.isBgTransparent}
                  disabled={disabled}
                  onCheckedChange={(checked) =>
                    onChange(
                      "isBgTransparent",
                      Boolean(checked),
                    )
                  }
                />
              </label>
            </div>
          </div>

          {/* ---------------------------------------------------
              GLOBAL QR COLOR — swatch & toggle Advanced Colors
              sejajar dalam 1 baris. Disabled saat Advanced Colors
              nyala, karena memang gak dipakai render saat itu
              (lihat src/engine/qr-engine.ts: buildQrRendererOptions
              gak pernah baca settings.qrColor saat isCustomColor
              true).
              --------------------------------------------------- */}
          <div className="space-y-2 pt-1 sm:col-span-2">
            <Label className="text-[12.5px] font-semibold">
              Global QR Color
            </Label>

            <div className="flex items-center gap-3">
              <ColorField
                value={settings.qrColor}
                disabled={
                  disabled || settings.isCustomColor
                }
                onChange={(value) =>
                  onChange("qrColor", value)
                }
                className="flex-1"
              />

              <label
                className={cn(
                  "flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-border/50 bg-muted/10 px-3 transition-colors",
                  disabled
                    ? "pointer-events-none opacity-50"
                    : "hover:bg-muted/30",
                )}
              >
                <span className="text-[11px] font-bold text-muted-foreground select-none">
                  Advanced Colors
                </span>
                <Checkbox
                  checked={settings.isCustomColor}
                  disabled={disabled}
                  onCheckedChange={(checked) => {
                    const enabled = Boolean(checked)

                    onChange("isCustomColor", enabled)

                    if (enabled) {
                      onSyncCustomColorsToGlobal()
                    } else {
                      onResetCustomColors()
                    }
                  }}
                />
              </label>
            </div>
          </div>

          {/* ADVANCED COLORS — reveal halus */}
          <div
            className={cn(
              "origin-top overflow-hidden transition-all duration-500 ease-in-out sm:col-span-2",
              settings.isCustomColor
                ? "mt-4 max-h-100 translate-y-0 opacity-100"
                : "pointer-events-none mt-0 max-h-0 -translate-y-2 opacity-0",
            )}
          >
            <div className="grid grid-cols-1 gap-5 pb-1 sm:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-[11.5px] font-semibold text-muted-foreground">
                  Main Dot Color
                </Label>
                <ColorField
                  value={settings.mainDotColor}
                  disabled={disabled}
                  onChange={(value) =>
                    onChange("mainDotColor", value)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[11.5px] font-semibold text-muted-foreground">
                  Outer Eye Color
                </Label>
                <ColorField
                  value={settings.cornerSquareColor}
                  disabled={disabled}
                  onChange={(value) =>
                    onChange("cornerSquareColor", value)
                  }
                />
              </div>

              <div className="space-y-2">
                <Label className="text-[11.5px] font-semibold text-muted-foreground">
                  Inner Pupil Color
                </Label>
                <ColorField
                  value={settings.cornerDotColor}
                  disabled={disabled}
                  onChange={(value) =>
                    onChange("cornerDotColor", value)
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          BRANDING & DATA
          ========================================================= */}
      <div className="space-y-5">
        <SectionHeading icon={ImageIcon}>
          Branding & Data
        </SectionHeading>

        <div className="grid grid-cols-1 items-start gap-x-5 gap-y-6 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div className="space-y-2">
            <Label className="block text-[11.5px] font-medium text-muted-foreground">
              Logo
            </Label>

            <div className="flex items-center gap-3">
              {displayedIcon ? (
                <div className="relative flex size-9 shrink-0 items-center justify-center rounded-xl border border-border/50 bg-background p-1 shadow-inner">
                  {/* Preview logo — bisa URL tersimpan ATAU blob:
                      lokal (baru dipilih, belum diupload; upload
                      beneran baru kejadian pas Save). */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={displayedIcon}
                    alt="Logo preview"
                    className="max-h-full max-w-full object-contain"
                  />

                  <button
                    type="button"
                    onClick={onRemoveLogo}
                    disabled={disabled}
                    aria-label="Hapus logo"
                    className={cn(
                      "absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-destructive text-white shadow",
                      disabled
                        ? "pointer-events-none opacity-50"
                        : "cursor-pointer hover:scale-110",
                    )}
                  >
                    <X className="size-2.5" />
                  </button>
                </div>
              ) : (
                <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-dashed border-border/60 bg-muted/10">
                  <ImageIcon className="size-3.5 text-muted-foreground/50" />
                </div>
              )}

              <label
                htmlFor="qr-logo-file-input"
                className={cn(
                  inputClass,
                  "flex flex-1 items-center justify-center gap-2 text-[12px] font-semibold text-foreground",
                  disabled
                    ? "pointer-events-none cursor-not-allowed opacity-60"
                    : "cursor-pointer hover:border-foreground/30",
                )}
              >
                <ImageIcon className="size-3.5 text-muted-foreground" />
                {displayedIcon ? "Change Logo" : "Choose File"}
              </label>

              <input
                id="qr-logo-file-input"
                type="file"
                accept="image/png, image/jpeg, image/webp, image/svg+xml"
                disabled={disabled}
                onChange={(event) => {
                  const file = event.target.files?.[0]

                  if (file) {
                    onSelectLogo(file)
                  }

                  event.target.value = ""
                }}
                className="sr-only"
              />
            </div>

            <p className="text-[11px] text-muted-foreground">
              {isUploadingLogo
                ? "Mengupload logo..."
                : isLogoPending
                  ? "Logo belum tersimpan — klik Save untuk menerapkan."
                  : "Format JPG, PNG, WebP, atau SVG — maks 2MB."}
            </p>
          </div>

          <div className="space-y-2">
            <Label className="block text-[11.5px] font-medium text-muted-foreground">
              Icon Margin
            </Label>

            <NumberStepper
              value={settings.iconMargin}
              min={0}
              max={30}
              disabled={disabled || !displayedIcon}
              onChange={(value) =>
                onChange("iconMargin", value)
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="block text-[11.5px] font-medium text-muted-foreground">
              Logo Scale
            </Label>

            <Select
              value={settings.imageSize.toString()}
              onValueChange={(value) =>
                onChange("imageSize", Number(value))
              }
              disabled={disabled || !displayedIcon}
            >
              <SelectTrigger className={triggerClass}>
                <SelectValue />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="0.2">
                  Small (20%)
                </SelectItem>
                <SelectItem value="0.4">
                  Medium (40%)
                </SelectItem>
                <SelectItem value="0.6">
                  Large (60%)
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* =========================================================
          MISC TOGGLE
          ========================================================= */}
      <div className="rounded-xl border border-border/40 bg-muted/5 p-4">
        <label className="flex items-center gap-3">
          <Checkbox
            checked={settings.hideDotsBg}
            disabled={disabled || !displayedIcon}
            onCheckedChange={(checked) =>
              onChange("hideDotsBg", Boolean(checked))
            }
          />
          <span className="text-sm">
            Hide QR dots behind logo
          </span>
        </label>
        <p className="mt-1.5 pl-7 text-[11px] text-muted-foreground">
          Kalau dimatikan, titik-titik QR tetap digambar menembus di belakang logo.
        </p>
      </div>

      {/* =========================================================
          SAVE BAR
          ========================================================= */}
      <div
        className={cn(
          "flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-500 sm:flex-row sm:items-center",
          isDraftModified
            ? "border-primary/20 bg-primary/5"
            : "border-border/40 bg-muted/5",
        )}
      >
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "rounded-lg p-2",
              isDraftModified
                ? "bg-primary/10 text-primary"
                : "border bg-background",
            )}
          >
            {isDraftModified ? (
              <Lightbulb className="size-4 animate-pulse" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
          </div>

          <div>
            <p className="text-sm font-semibold">
              {isDraftModified
                ? "Unsaved changes"
                : "Configuration saved"}
            </p>
            <p className="text-xs text-muted-foreground">
              {isDraftModified
                ? "Simpan untuk memperbarui master QR."
                : "Master QR sudah tersinkronisasi."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isDraftModified ? (
            <Button
              type="button"
              variant="outline"
              disabled={isLoading || isSaving}
              onClick={onCancel}
              className="h-9 rounded-lg px-4 text-[12px] font-bold"
            >
              Cancel
            </Button>
          ) : null}

          <Button
            type="button"
            disabled={disabled || !isDraftModified}
            onClick={onSave}
            className="h-9 rounded-lg px-4 text-[12px] font-bold"
          >
            <Save className="mr-2 size-3.5" />
            {isSaving ? "Saving..." : "Save QR Engine"}
          </Button>
        </div>
      </div>
    </div>
  )
}

type ColorFieldProps = {
  value: string
  disabled: boolean
  onChange: (value: string) => void
  className?: string
}

function ColorField({
  value,
  disabled,
  onChange,
  className,
}: ColorFieldProps) {
  return (
    <div
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-xl border border-border/50 bg-background/60 px-2.5 shadow-inner transition-colors duration-300 focus-within:border-foreground/40",
        disabled
          ? "pointer-events-none opacity-50"
          : "hover:border-foreground/30",
        className,
      )}
    >
      <div className="relative size-5.5 shrink-0 overflow-hidden rounded-lg border border-border/60 shadow-sm">
        <input
          type="color"
          value={value}
          disabled={disabled}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="absolute -top-2 -left-2 size-10 cursor-pointer border-0 p-0"
        />
      </div>

      <input
        type="text"
        value={value}
        disabled={disabled}
        maxLength={7}
        spellCheck={false}
        onChange={(event) =>
          onChange(event.target.value)
        }
        className="m-0 w-full border-none bg-transparent p-0 font-mono text-[13px] font-medium uppercase outline-none focus:outline-none focus:ring-0 disabled:opacity-50"
      />
    </div>
  )
}