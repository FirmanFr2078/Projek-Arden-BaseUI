"use client"

import {
  useCallback,
  useEffect,
  useState,
} from "react"
import { toast } from "sonner"

import {
  apiRequest,
  ApiClientError,
} from "@/lib/api/client"
import type {
  DailyPrayer,
  DaySchedule,
  PlanningSettingsResponse,
  WeekDay,
} from "@/types/planning"

export function usePlanningSchedule() {
  const [schedule, setSchedule] =
    useState<DaySchedule[]>([])

  const [savedSchedule, setSavedSchedule] =
    useState<DaySchedule[]>([])

  const [canManage, setCanManage] =
    useState(false)

  const [isLoading, setIsLoading] =
    useState(true)

  const [isSaving, setIsSaving] =
    useState(false)

  const [errorMessage, setErrorMessage] =
    useState<string | null>(null)

  const loadSchedule = useCallback(async () => {
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const response =
        await apiRequest<PlanningSettingsResponse>(
          "/api/planning",
        )

      setSchedule(response.schedule)
      setSavedSchedule(response.schedule)
      setCanManage(response.canManage)
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Jadwal Planning gagal dimuat."

      setErrorMessage(message)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadSchedule()
  }, [loadSchedule])

  const updateDay = useCallback(
    (
      day: WeekDay,
      patch: Partial<Omit<DaySchedule, "day">>,
    ) => {
      setSchedule((current) =>
        current.map((item) =>
          item.day === day
            ? { ...item, ...patch }
            : item,
        ),
      )
    },
    [],
  )

  const toggleDayPrayer = useCallback(
    (day: WeekDay, prayer: DailyPrayer) => {
      setSchedule((current) =>
        current.map((item) => {
          if (item.day !== day) {
            return item
          }

          const isTracked =
            item.trackedPrayers.includes(prayer)

          return {
            ...item,
            trackedPrayers: isTracked
              ? item.trackedPrayers.filter(
                  (value) => value !== prayer,
                )
              : [...item.trackedPrayers, prayer],
          }
        }),
      )
    },
    [],
  )

  const saveSchedule = useCallback(async () => {
    if (!canManage) {
      toast.error(
        "Anda tidak memiliki izin mengubah Planning.",
      )
      return
    }

    setIsSaving(true)

    try {
      const response =
        await apiRequest<PlanningSettingsResponse>(
          "/api/planning",
          {
            method: "PUT",
            body: schedule,
          },
        )

      setSchedule(response.schedule)
      setSavedSchedule(response.schedule)

      toast.success(
        "Jadwal Planning berhasil disimpan.",
      )
    } catch (error) {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Jadwal Planning gagal disimpan.",
      )
    } finally {
      setIsSaving(false)
    }
  }, [canManage, schedule])

  return {
    schedule,
    canManage,
    isLoading,
    isSaving,
    errorMessage,
    isDraftModified:
      JSON.stringify(schedule) !==
      JSON.stringify(savedSchedule),
    updateDay,
    toggleDayPrayer,
    saveSchedule,
    reload: loadSchedule,
  }
}