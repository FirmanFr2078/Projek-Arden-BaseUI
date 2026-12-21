"use client"

import {
  CheckCircle2,
  Lightbulb,
  Save,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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
  canManage: boolean
  isLoading: boolean
  isSaving: boolean
  isDraftModified: boolean
  onChange: <K extends keyof QRSettings>(
    field: K,
    value: QRSettings[K],
  ) => void
  onResetCustomColors: () => void
  onSave: () => void
}

const fieldClass =
  "h-9 rounded-xl border-border/60 bg-background/60"

export function QRGeneratorForm({
  settings,
  canManage,
  isLoading,
  isSaving,
  isDraftModified,
  onChange,
  onResetCustomColors,
  onSave,
}: QRGeneratorFormProps) {
  const disabled =
    isLoading || isSaving || !canManage

  return (
    <div className="flex w-full flex-col gap-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Overall Shape</Label>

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
            <SelectTrigger className={fieldClass}>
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
          <Label>Error Correction</Label>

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
            <SelectTrigger className={fieldClass}>
              <SelectValue />
            </SelectTrigger>

            <SelectContent>
              <SelectItem value="L">
                Low - 7%
              </SelectItem>
              <SelectItem value="M">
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
          <Label>Main Dot Pattern</Label>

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
            <SelectTrigger className={fieldClass}>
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
          <Label>Outer Eye</Label>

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
            <SelectTrigger className={fieldClass}>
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
          <Label>Inner Pupil</Label>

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
            <SelectTrigger className={fieldClass}>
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

        <ColorField
          label="Global QR Color"
          value={settings.qrColor}
          disabled={disabled}
          onChange={(value) =>
            onChange("qrColor", value)
          }
        />

        <ColorField
          label="Background Color"
          value={settings.bgColor}
          disabled={
            disabled || settings.isBgTransparent
          }
          onChange={(value) =>
            onChange("bgColor", value)
          }
        />

        <div className="space-y-2">
          <Label>Logo URL</Label>

          <Input
            value={settings.qrIcon}
            placeholder="https://..."
            disabled={disabled}
            onChange={(event) =>
              onChange(
                "qrIcon",
                event.target.value,
              )
            }
          />

          <p className="text-[11px] text-muted-foreground">
            Upload logo akan dipisahkan ke storage flow berikutnya.
          </p>
        </div>

        <div className="space-y-2">
          <Label>Icon Margin</Label>

          <Input
            type="number"
            min={0}
            max={30}
            value={settings.iconMargin}
            disabled={disabled}
            onChange={(event) =>
              onChange(
                "iconMargin",
                Number(event.target.value),
              )
            }
          />
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border bg-muted/10 p-4 sm:grid-cols-2">
        <label className="flex items-center gap-3">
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

          <span className="text-sm">
            Transparent background
          </span>
        </label>

        <label className="flex items-center gap-3">
          <Checkbox
            checked={settings.isCustomColor}
            disabled={disabled}
            onCheckedChange={(checked) => {
              const enabled = Boolean(checked)

              onChange(
                "isCustomColor",
                enabled,
              )

              if (!enabled) {
                onResetCustomColors()
              }
            }}
          />

          <span className="text-sm">
            Use custom eye colors
          </span>
        </label>

        {settings.isCustomColor ? (
          <>
            <ColorField
              label="Main Dot Color"
              value={settings.mainDotColor}
              disabled={disabled}
              onChange={(value) =>
                onChange(
                  "mainDotColor",
                  value,
                )
              }
            />

            <ColorField
              label="Outer Eye Color"
              value={settings.cornerSquareColor}
              disabled={disabled}
              onChange={(value) =>
                onChange(
                  "cornerSquareColor",
                  value,
                )
              }
            />

            <ColorField
              label="Inner Pupil Color"
              value={settings.cornerDotColor}
              disabled={disabled}
              onChange={(value) =>
                onChange(
                  "cornerDotColor",
                  value,
                )
              }
            />
          </>
        ) : null}

        <label className="flex items-center gap-3">
          <Checkbox
            checked={settings.hideDotsBg}
            disabled={
              disabled || !settings.qrIcon
            }
            onCheckedChange={(checked) =>
              onChange(
                "hideDotsBg",
                Boolean(checked),
              )
            }
          />

          <span className="text-sm">
            Clear dots behind logo
          </span>
        </label>
      </div>

      <div
        className={cn(
          "flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center",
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
              <Lightbulb className="size-4" />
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

        <Button
          type="button"
          disabled={
            disabled || !isDraftModified
          }
          onClick={onSave}
        >
          <Save />
          {isSaving ? "Saving..." : "Save QR Engine"}
        </Button>
      </div>
    </div>
  )
}

type ColorFieldProps = {
  label: string
  value: string
  disabled: boolean
  onChange: (value: string) => void
}

function ColorField({
  label,
  value,
  disabled,
  onChange,
}: ColorFieldProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>

      <div className="flex h-9 items-center gap-2 rounded-xl border border-border/60 bg-background/60 px-2.5">
        <input
          type="color"
          value={value}
          disabled={disabled}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
        />

        <Input
          value={value}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className="h-7 border-0 bg-transparent px-0 font-mono uppercase shadow-none focus-visible:ring-0"
        />
      </div>
    </div>
  )
}