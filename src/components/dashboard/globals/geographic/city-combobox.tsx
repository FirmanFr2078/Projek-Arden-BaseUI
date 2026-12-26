"use client"

import {
  useEffect,
  useRef,
  useState,
} from "react"

import { ChevronDown, MapPin } from "lucide-react"

import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  INDONESIAN_CITIES,
  type CityData,
} from "@/lib/indonesia-cities"

function formatCityLabel(city: CityData): string {
  const typeLabel =
    city.type === "Kabupaten"
      ? "Kab."
      : city.type === "Kota Adm."
        ? "Kota"
        : city.type

  return `${typeLabel} ${city.name}`
}

function formatCityDisplay(city: CityData): string {
  return `${formatCityLabel(city)} / ${city.province}`
}

type CityGroup = {
  province: string
  cities: CityData[]
}

function groupCitiesByProvince(
  cities: CityData[],
): CityGroup[] {
  const map = new Map<string, CityData[]>()

  for (const city of cities) {
    const existing = map.get(city.province)

    if (existing) {
      existing.push(city)
    } else {
      map.set(city.province, [city])
    }
  }

  return Array.from(map.entries())
    .map(([province, cities]) => ({
      province,
      cities,
    }))
    .sort((a, b) => a.province.localeCompare(b.province))
}

type CityComboboxProps = {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  className?: string
}

export function CityCombobox({
  value,
  onChange,
  disabled,
  className,
}: CityComboboxProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [prevValue, setPrevValue] = useState(value)
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  // Pola "adjust state during rendering" (react.dev) — bukan efek.
  // Menyinkronkan query kalau value berubah dari LUAR (mis. reset),
  // tanpa cascading render yang kena warning set-state-in-effect.
  if (value !== prevValue) {
    setPrevValue(value)
    setQuery(value)
  }

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsOpen(false)

        if (query.trim() === "") {
          setQuery(value)
        }
      }
    }

    document.addEventListener(
      "mousedown",
      handleClickOutside,
    )

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClickOutside,
      )
    }
  }, [query, value])

  const handleType = (text: string) => {
    setQuery(text)
    onChange(text)
    setIsOpen(true)
  }

  const handleSelect = (city: CityData) => {
    const display = formatCityDisplay(city)

    setQuery(display)
    onChange(display)
    setIsOpen(false)
  }

  const normalizedQuery = query.toLowerCase().trim()

  // Cari di nama kota ATAU nama provinsi — ketik nama provinsi
  // bakal nampilin semua kota yang ada di provinsi itu.
  const filtered = INDONESIAN_CITIES.filter((city) =>
    `${city.name} ${city.province} ${city.type}`
      .toLowerCase()
      .includes(normalizedQuery),
  )

  const groups = groupCitiesByProvince(filtered)

  return (
    <div ref={wrapperRef} className="relative w-full">
      <Input
        value={query}
        onChange={(event) =>
          handleType(event.target.value)
        }
        onFocus={() => setIsOpen(true)}
        disabled={disabled}
        placeholder="Cari kota atau provinsi..."
        autoComplete="off"
        spellCheck={false}
        className={cn(className, "pr-10")}
      />

      <ChevronDown
        className={cn(
          "pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground opacity-50 transition-transform duration-300",
          isOpen && "rotate-180",
        )}
      />

      {isOpen ? (
        <div className="absolute top-[calc(100%+6px)] left-0 z-50 max-h-72 w-full overflow-y-auto rounded-lg border border-border/50 bg-popover p-1.5 shadow-xl">
          {groups.length > 0 ? (
            groups.map((group) => (
              <div key={group.province} className="mb-1">
                <div className="px-3 py-1.5 text-2xs font-bold tracking-wider text-muted-foreground uppercase">
                  {group.province}
                </div>

                {group.cities.map((city) => (
                  <button
                    key={`${city.name}-${city.type}`}
                    type="button"
                    onClick={() => handleSelect(city)}
                    className="flex w-full items-center rounded-md px-3 py-2 text-left text-[13px] font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                  >
                    {formatCityLabel(city)}
                  </button>
                ))}
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center gap-1 px-3 py-5 text-center">
              <MapPin className="mb-1 size-5 text-muted-foreground/30" />
              <span className="text-[12px] font-medium text-muted-foreground">
                Kota tidak ditemukan di daftar cepat.
              </span>
              <span className="text-2xs text-muted-foreground/70">
                Akan disimpan sebagai input manual.
              </span>
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}