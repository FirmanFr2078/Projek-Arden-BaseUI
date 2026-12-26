"use client"

import { useEffect, useState } from "react"

import { ChevronDown, Clock } from "lucide-react"

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { cn } from "@/lib/utils"
import type { GeographicSettings } from "@/types/geographic"

type GeographicPreviewProps = {
  settings: GeographicSettings
}

export function GeographicPreview({
  settings,
}: GeographicPreviewProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [now, setNow] = useState<Date | null>(null)

  // Jam cuma jalan (nge-tick tiap detik) selagi panel kebuka —
  // gak ada kerjaan di background pas lagi ketutup.
  useEffect(() => {
    if (!isOpen) {
      return
    }

    // Beda dari kasus city-combobox: effect ini BENERAN
    // mensinkronkan ke sistem eksternal (jam sungguhan), bukan
    // menurunkan state dari props — jadi pola "adjust state during
    // render" gak relevan di sini. Di-set langsung di awal supaya
    // jam tampil seketika saat panel dibuka, bukan nunggu 1 detik
    // sampai tick pertama interval.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date())

    const interval = setInterval(() => {
      setNow(new Date())
    }, 1000)

    return () => {
      clearInterval(interval)
    }
  }, [isOpen])

  const formattedTime = now
    ? new Intl.DateTimeFormat("id-ID", {
        timeZone: settings.timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(now)
    : "--:--:--"

  const formattedDate = now
    ? new Intl.DateTimeFormat("id-ID", {
        timeZone: settings.timezone,
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }).format(now)
    : ""

  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      className="rounded-xl border border-border/40 bg-muted/5"
    >
      <CollapsibleTrigger className="flex w-full items-center justify-between p-4 text-left">
        <div className="flex items-center gap-2">
          <Clock className="size-4 text-primary" />
          <span className="text-[13px] font-semibold">
            Live Preview
          </span>
        </div>

        <ChevronDown
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-300",
            isOpen && "rotate-180",
          )}
        />
      </CollapsibleTrigger>

      <CollapsibleContent className="border-t border-border/40 px-4 pb-4">
        <div className="pt-4 text-center">
          <p className="font-mono text-2xl font-bold tracking-wider">
            {formattedTime}
          </p>
          <p className="mt-1 text-[12px] text-muted-foreground">
            {formattedDate}
          </p>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {settings.city} • {settings.timezone}
          </p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}