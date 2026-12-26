"use client"

import {
  CalendarDays,
  Loader2,
  Save,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { usePlanningSchedule } from "@/hooks/desktop/planning/use-planning-schedule"
import { cn } from "@/lib/utils"
import {
  DAILY_PRAYERS,
  type WeekDay,
} from "@/types/planning"

const DAY_LABELS: Record<WeekDay, string> = {
  Monday: "Senin",
  Tuesday: "Selasa",
  Wednesday: "Rabu",
  Thursday: "Kamis",
  Friday: "Jumat",
  Saturday: "Sabtu",
  Sunday: "Minggu",
}

export function PlanningView() {
  const planning = usePlanningSchedule()

  const isBusy = planning.isLoading || planning.isSaving

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-2">
      <header className="flex items-center gap-3 rounded-3xl border border-border/40 bg-card/40 px-6 py-5 shadow-sm">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary/10">
          <CalendarDays className="size-5 text-primary" />
        </div>

        <div>
          <h1 className="text-base font-bold tracking-tight">
            Planning — Jadwal Tracking Mingguan
          </h1>
          <p className="text-[12px] text-muted-foreground">
            Tentukan hari aktif sekolah dan waktu sholat yang
            ditrack untuk validasi kehadiran.
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-3 rounded-3xl border border-border/40 bg-card/20 p-4 shadow-sm">
        {planning.schedule.map((day) => (
          <div
            key={day.day}
            className={cn(
              "flex flex-col gap-3 rounded-2xl border border-border/30 bg-background/40 p-4 transition-opacity sm:flex-row sm:items-center sm:justify-between",
              !day.isActive && "opacity-60",
            )}
          >
            <div className="flex items-center gap-3">
              <Checkbox
                checked={day.isActive}
                disabled={!planning.canManage || isBusy}
                onCheckedChange={(checked) =>
                  planning.updateDay(day.day, {
                    isActive: Boolean(checked),
                  })
                }
              />

              <span className="w-20 shrink-0 text-[13px] font-semibold">
                {DAY_LABELS[day.day]}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DAILY_PRAYERS.map((prayer) => {
                const isTracked =
                  day.trackedPrayers.includes(prayer)

                return (
                  <button
                    key={prayer}
                    type="button"
                    disabled={
                      !planning.canManage ||
                      isBusy ||
                      !day.isActive
                    }
                    onClick={() =>
                      planning.toggleDayPrayer(
                        day.day,
                        prayer,
                      )
                    }
                    className={cn(
                      "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                      isTracked
                        ? "border-primary/40 bg-primary/10 text-primary"
                        : "border-border/40 bg-transparent text-muted-foreground hover:bg-muted/40",
                      (!planning.canManage ||
                        isBusy ||
                        !day.isActive) &&
                        "pointer-events-none opacity-50",
                    )}
                  >
                    {prayer}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {planning.canManage && (
        <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-card/40 px-4 py-3 shadow-sm">
          <span className="text-[12px] text-muted-foreground">
            {planning.isDraftModified
              ? "Ada perubahan yang belum disimpan."
              : "Semua perubahan sudah tersimpan."}
          </span>

          <Button
            type="button"
            disabled={!planning.isDraftModified || isBusy}
            onClick={() => void planning.saveSchedule()}
            className="h-9 gap-2 text-[12px] font-bold"
          >
            {planning.isSaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5" />
            )}
            Save Planning
          </Button>
        </div>
      )}
    </div>
  )
}