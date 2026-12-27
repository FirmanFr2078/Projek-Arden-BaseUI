"use client"

import {
  AlertCircleIcon,
  CalendarOff,
  CalendarRange,
  CheckCircle2,
  Circle,
  Lightbulb,
  Save,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { useRoutineSchedule } from "@/hooks/desktop/planning/routine/use-routine-schedule"
import { cn } from "@/lib/utils"
import { DAILY_PRAYERS } from "@/types/routine"

const DAY_STATUS_LABEL = {
  active: "Active School Day",
  inactive: "Holiday / Day Off",
} as const

export function RoutineView() {
  const routine = useRoutineSchedule()

  const isBusy = routine.isLoading || routine.isSaving

  return (
    <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
      <header className="rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
        <div className="flex items-center gap-2 text-[16px] font-bold">
          <CalendarRange className="size-4 text-primary" />
          Weekly Tracking Routine
        </div>

        <p className="mt-1 text-[12px] text-muted-foreground">
          Define active school days and mandatory prayer
          tracking requirements.
        </p>
      </header>

      <div className="space-y-6 p-5">
        {routine.errorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
          >
            <AlertCircleIcon className="size-5 shrink-0" />
            <span>{routine.errorMessage}</span>
          </div>
        ) : null}

        <div className="flex flex-col divide-y divide-border/40">
          {routine.schedule.map((day) => (
            <div
              key={day.day}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4"
            >
              <Switch
                checked={day.isActive}
                disabled={!routine.canManage || isBusy}
                onCheckedChange={(checked) =>
                  routine.updateDay(day.day, {
                    isActive: checked,
                  })
                }
              />

              <div className="w-32 shrink-0">
                <div
                  className={cn(
                    "text-[13.5px] font-semibold",
                    !day.isActive &&
                      "text-muted-foreground line-through decoration-muted-foreground/50",
                  )}
                >
                  {day.day}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {day.isActive
                    ? DAY_STATUS_LABEL.active
                    : DAY_STATUS_LABEL.inactive}
                </div>
              </div>

              <div className="sm:ml-auto">
                {day.isActive ? (
                  <div className="flex flex-wrap gap-1.5 sm:justify-end">
                    {DAILY_PRAYERS.map((prayer) => {
                      const isTracked =
                        day.trackedPrayers.includes(prayer)

                      return (
                        <button
                          key={prayer}
                          type="button"
                          disabled={
                            !routine.canManage || isBusy
                          }
                          onClick={() =>
                            routine.toggleDayPrayer(
                              day.day,
                              prayer,
                            )
                          }
                          className={cn(
                            "flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                            isTracked
                              ? "border-primary/50 bg-primary/10 text-primary"
                              : "border-border/50 bg-transparent text-muted-foreground hover:bg-muted/40",
                            (!routine.canManage || isBusy) &&
                              "pointer-events-none opacity-50",
                          )}
                        >
                          {isTracked ? (
                            <CheckCircle2 className="size-3" />
                          ) : (
                            <Circle className="size-3" />
                          )}
                          {prayer}
                        </button>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-full border border-dashed border-border/40 px-3 py-1.5 text-[11px] text-muted-foreground sm:ml-auto sm:w-fit">
                    <CalendarOff className="size-3.5" />
                    No tracking needed
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div
          className={cn(
            "flex flex-col justify-between gap-4 rounded-xl border p-4 transition-colors duration-500 sm:flex-row sm:items-center",
            routine.isDraftModified
              ? "border-primary/20 bg-primary/5"
              : "border-border/40 bg-muted/5",
          )}
        >
          <div className="flex items-center gap-3">
            <div
              className={cn(
                "rounded-lg p-2",
                routine.isDraftModified
                  ? "bg-primary/10 text-primary"
                  : "border bg-background",
              )}
            >
              {routine.isDraftModified ? (
                <Lightbulb className="size-4 animate-pulse" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
            </div>

            <div>
              <p className="text-sm font-semibold">
                {routine.isDraftModified
                  ? "Unsaved changes"
                  : "Schedules saved"}
              </p>
              <p className="text-xs text-muted-foreground">
                {routine.isDraftModified
                  ? "Simpan untuk memperbarui jadwal tracking."
                  : "Jadwal tracking mingguan sudah tersinkronisasi."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {routine.isDraftModified ? (
              <Button
                type="button"
                variant="outline"
                disabled={routine.isLoading || routine.isSaving}
                onClick={routine.cancelDraft}
                className="h-9 rounded-lg px-4 text-[12px] font-bold"
              >
                Cancel
              </Button>
            ) : null}

            <Button
              type="button"
              disabled={
                routine.isSaving ||
                routine.isLoading ||
                !routine.isDraftModified ||
                !routine.canManage
              }
              onClick={() => void routine.saveSchedule()}
              className="h-9 rounded-lg px-4 text-[12px] font-bold"
            >
              <Save className="mr-2 size-3.5" />
              {routine.isSaving ? "Saving..." : "Save Schedules"}
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}