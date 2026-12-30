"use client"

import {
  AlertCircleIcon,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  TriangleAlert,
  Waypoints,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { useIntegration } from "@/hooks/desktop/bridges/integration/use-integration"

const PRAYER_FIELDS = [
  { key: "fajr", label: "Fajr" },
  { key: "dhuhr", label: "Dhuhr" },
  { key: "asr", label: "Asr" },
  { key: "maghrib", label: "Maghrib" },
  { key: "isha", label: "Isha" },
] as const

function ConnectivityBadge({ connected }: { connected: boolean }) {
  return (
    <span
      className={cn(
        "flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold",
        connected
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "border-destructive/30 bg-destructive/10 text-destructive",
      )}
    >
      <span
        className={cn("size-1.5 rounded-full", connected ? "bg-emerald-500" : "bg-destructive")}
      />
      {connected ? "Terhubung" : "Terputus"}
    </span>
  )
}

export function IntegrationView() {
  const integration = useIntegration()
  const { status, settingsDraft } = integration

  const outcome = status?.outcome

  return (
    <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
      <header className="rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold">
          <Waypoints className="size-4 text-primary" />
          Aladhan Integration
        </div>
        <p className="mt-1 text-[12px] text-muted-foreground">
          Sinkronisasi jadwal sholat harian dari Aladhan.com ke database lokal.
        </p>
      </header>

      <div className="space-y-6 p-5">
        {integration.errorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircleIcon className="size-5 shrink-0" />
            <span>{integration.errorMessage}</span>
          </div>
        ) : null}

        {/* ===== Pengaturan URL + switch ===== */}
        {integration.isLoading ? (
          <Skeleton className="h-40 w-full rounded-2xl" />
        ) : (
          <div className="space-y-4 rounded-2xl border border-border/50 bg-muted/5 p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="w-full max-w-xl space-y-1">
                <Label htmlFor="primary-url">Primary URL</Label>
                <div className="flex items-center gap-2">
                  <Input
                    id="primary-url"
                    value={settingsDraft.primaryUrl}
                    placeholder="https://api.aladhan.com"
                    onChange={(e) => integration.updateDraftField("primaryUrl", e.target.value)}
                  />
                  <ConnectivityBadge connected={status?.connectivity.primary ?? false} />
                </div>
              </div>

              <div className="flex shrink-0 flex-col items-end gap-1 pt-6">
                <span
                  className={cn(
                    "relative h-5 w-9 rounded-full transition-colors duration-500",
                    settingsDraft.isSyncActive ? "bg-primary" : "bg-muted-foreground/30",
                  )}
                >
                  <button
                    type="button"
                    aria-label="Toggle sinkronisasi"
                    onClick={() =>
                      integration.updateDraftField("isSyncActive", !settingsDraft.isSyncActive)
                    }
                    className="absolute inset-0"
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 size-4 rounded-full bg-background shadow transition-transform duration-500",
                        settingsDraft.isSyncActive ? "translate-x-4.5" : "translate-x-0.5",
                      )}
                    />
                  </button>
                </span>
              </div>
            </div>

            <div className="w-full max-w-xl space-y-1">
              <Label htmlFor="backup-url">Backup URL</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="backup-url"
                  value={settingsDraft.backupUrl}
                  placeholder="https://..."
                  onChange={(e) => integration.updateDraftField("backupUrl", e.target.value)}
                />
                <ConnectivityBadge connected={status?.connectivity.backup ?? false} />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <a
                href="https://aladhan.com"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-[12px] font-mono text-primary hover:underline"
              >
                aladhan.com
                <ExternalLink className="size-3" />
              </a>

              {integration.isSettingsDraftModified ? (
                <Button
                  type="button"
                  size="sm"
                  disabled={!integration.canManage || integration.isSavingSettings}
                  onClick={integration.saveSettings}
                >
                  {integration.isSavingSettings ? "Menyimpan..." : "Simpan URL"}
                </Button>
              ) : null}
            </div>
          </div>
        )}

        {/* ===== Jadwal aktif ===== */}
        {integration.isLoading ? (
          <Skeleton className="h-20 w-full rounded-2xl" />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/50 p-4">
            {PRAYER_FIELDS.map((field) => (
              <div key={field.key} className="flex flex-col items-center gap-1">
                <span className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
                  {field.label}
                </span>
                <span className="font-mono text-[13px] font-medium">
                  {status?.activeSchedule?.schedule[field.key] ?? "--:--"}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ===== Banner status ===== */}
        {integration.isLoading ? (
          <Skeleton className="h-18 w-full rounded-xl" />
        ) : outcome ? (
          <div
            className={cn(
              "flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-500 sm:flex-row sm:items-center",
              outcome.kind === "pending-correction"
                ? "border-primary/20 bg-primary/5"
                : outcome.kind === "degraded"
                  ? "border-amber-500/30 bg-amber-500/5"
                  : "border-border/40 bg-muted/5",
            )}
          >
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "rounded-lg p-2",
                  outcome.kind === "pending-correction"
                    ? "bg-primary/10 text-primary"
                    : outcome.kind === "degraded"
                      ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : "border bg-background",
                )}
              >
                {outcome.kind === "pending-correction" ? (
                  <RefreshCw className="size-4" />
                ) : outcome.kind === "degraded" ? (
                  <TriangleAlert className="size-4" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
              </div>

              <div>
                <p className="text-sm font-semibold">
                  {outcome.kind === "off" && "Sinkronisasi dimatikan"}
                  {outcome.kind === "degraded" && "Sinkronisasi tidak berjalan lancar"}
                  {outcome.kind === "synced" && "Tersinkron"}
                  {(outcome.kind === "auto-updated" || outcome.kind === "pending-correction") &&
                    "Ketemu perubahan jadwal"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {outcome.kind === "off" && "Memakai jadwal tersimpan terakhir."}
                  {outcome.kind === "degraded" &&
                    "Primary dan Backup tidak terjangkau, memakai jadwal tersimpan terakhir."}
                  {outcome.kind === "synced" &&
                    `Jadwal sudah sesuai Aladhan (sumber: ${outcome.source === "primary" ? "Primary" : "Backup"}).`}
                  {outcome.kind === "pending-correction" &&
                    `Aladhan (${outcome.source === "primary" ? "Primary" : "Backup"}) punya jadwal berbeda. Simpan untuk menerapkan.`}
                  {outcome.kind === "auto-updated" && "Perubahan baru saja diterapkan."}
                </p>
              </div>
            </div>

            {outcome.kind === "pending-correction" ? (
              <Button
                type="button"
                disabled={!integration.canManage || integration.isConfirming}
                onClick={integration.confirmCorrection}
                className="h-9 rounded-lg px-4 text-[12px] font-bold"
              >
                {integration.isConfirming ? "Menyimpan..." : "Simpan Jadwal Baru"}
              </Button>
            ) : (
              <Badge variant={outcome.kind === "degraded" ? "outline" : "secondary"}>
                {outcome.kind === "off" && "Nonaktif"}
                {outcome.kind === "degraded" && "Degradasi"}
                {outcome.kind === "synced" && "Aman"}
                {outcome.kind === "auto-updated" && "Diperbarui"}
              </Badge>
            )}
          </div>
        ) : null}
      </div>
    </section>
  )
}