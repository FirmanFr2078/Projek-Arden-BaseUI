"use client"

import {
  CalendarCheck2,
  CalendarOff,
  CalendarRange,
  CheckCircle2,
  Circle,
  Loader2,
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
    <div className="flex w-full flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold tracking-tight">
          Planning
        </h1>
        <p className="mt-1 text-[13px] text-primary/80">
          Define active school days and mandatory tracking
          routines.
        </p>
      </div>

      <section className="rounded-3xl border border-border/60 bg-card shadow-lg">
        <header className="flex items-center gap-3 rounded-t-3xl border-b border-border/40 bg-muted/5 p-5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <CalendarRange className="size-4 text-primary" />
          </div>

          <div>
            <div className="text-[15px] font-bold">
              Weekly Tracking Routine
            </div>
            <p className="text-[12px] text-muted-foreground">
              Configure daily attendance requirements.
            </p>
          </div>
        </header>

        <div className="flex flex-col divide-y divide-border/30">
          {routine.schedule.map((day) => (
            <div
              key={day.day}
              className="flex items-center gap-4 px-5 py-4"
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

              <div className="ml-auto">
                {day.isActive ? (
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {DAILY_PRAYERS.map((prayer) => {
                      const isTracked =
                        day.trackedPrayers.includes(
                          prayer,
                        )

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
                  <div className="flex items-center gap-2 rounded-full border border-dashed border-border/40 px-3 py-1.5 text-[11px] text-muted-foreground">
                    <CalendarOff className="size-3.5" />
                    No tracking needed
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {routine.canManage && (
          <div className="flex items-center justify-between rounded-b-3xl border-t border-border/40 bg-muted/5 px-5 py-4">
            <div className="flex items-center gap-2 text-[12.5px]">
              <CalendarCheck2
                className={cn(
                  "size-4",
                  routine.isDraftModified
                    ? "text-muted-foreground"
                    : "text-emerald-500",
                )}
              />

              <div>
                <div className="font-semibold">
                  {routine.isDraftModified
                    ? "Unsaved Changes"
                    : "Schedules Saved"}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  {routine.isDraftModified
                    ? "You have pending changes."
                    : "Active routing is secured."}
                </div>
              </div>
            </div>

            <Button
              type="button"
              disabled={
                !routine.isDraftModified || isBusy
              }
              onClick={() => void routine.saveSchedule()}
              className="h-9 gap-2 text-[12px] font-bold"
            >
              {routine.isSaving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              Save Schedules
            </Button>
          </div>
        )}
      </section>
    </div>
  )
}