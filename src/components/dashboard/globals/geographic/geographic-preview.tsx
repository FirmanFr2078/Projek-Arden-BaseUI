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

  useEffect(() => {
    if (!isOpen) {
      return
    }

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
        <div className="flex items-center justify-center gap-4 pt-4">
          <p className="font-mono text-2xl leading-none font-bold tracking-wider">
            {formattedTime}
          </p>

          <div className="flex flex-col gap-0.5">
            <span className="text-[12px] text-muted-foreground">
              {formattedDate}
            </span>
            <span className="text-[11px] text-muted-foreground">
              {settings.city} • {settings.timezone}
            </span>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}