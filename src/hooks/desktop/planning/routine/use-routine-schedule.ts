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
import {
  DEFAULT_ROUTINE_SCHEDULE,
  type DailyPrayer,
  type DaySchedule,
  type RoutineScheduleResponse,
  type WeekDay,
} from "@/types/routine"

export function useRoutineSchedule() {
  const [schedule, setSchedule] = useState<DaySchedule[]>(
    DEFAULT_ROUTINE_SCHEDULE,
  )

  const [savedSchedule, setSavedSchedule] = useState<
    DaySchedule[]
  >(DEFAULT_ROUTINE_SCHEDULE)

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
        await apiRequest<RoutineScheduleResponse>(
          "/api/routine",
        )

      setSchedule(response.schedule)
      setSavedSchedule(response.schedule)
      setCanManage(response.canManage)
    } catch (error) {
      setErrorMessage(
        error instanceof ApiClientError
          ? error.message
          : "Jadwal Routine gagal dimuat.",
      )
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
        "Anda tidak memiliki izin mengubah Routine.",
      )
      return
    }

    setIsSaving(true)

    try {
      const response =
        await apiRequest<RoutineScheduleResponse>(
          "/api/routine",
          {
            method: "PUT",
            body: schedule,
          },
        )

      setSchedule(response.schedule)
      setSavedSchedule(response.schedule)

      toast.success(
        "Jadwal Routine berhasil disimpan.",
      )
    } catch (error) {
      toast.error(
        error instanceof ApiClientError
          ? error.message
          : "Jadwal Routine gagal disimpan.",
      )
    } finally {
      setIsSaving(false)
    }
  }, [canManage, schedule])

  /**
   * Batalkan draft: kembali ke kondisi TERSIMPAN terakhir, bukan
   * ke default pabrik. Tidak menyentuh server sama sekali.
   */
  const cancelDraft = useCallback(() => {
    setSchedule(savedSchedule)
  }, [savedSchedule])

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
    cancelDraft,
    saveSchedule,
    reload: loadSchedule,
  }
}