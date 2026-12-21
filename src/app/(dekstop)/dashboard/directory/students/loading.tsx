import { Skeleton } from "@/components/ui/skeleton"

const STUDENT_COLUMNS = 6
const STUDENT_ROWS = 5

export default function StudentsLoading() {
  return (
    <section
      role="status"
      aria-label="Memuat direktori siswi"
      className="
        flex
        w-full
        flex-col
        gap-6
        py-6
        motion-safe:animate-fade-in-down
        motion-reduce:animate-none
      "
    >
      <header className="flex flex-col gap-4">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Skeleton className="h-9 w-full sm:w-60" />
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-36" />
          </div>
        </div>

        <div className="h-px w-full bg-linear-to-r from-border via-border/50 to-transparent" />
      </header>

      <div className="overflow-hidden rounded-xl border bg-card/40">
        <div className="border-b bg-muted/50 px-4 py-3">
          <div className="grid grid-cols-6 gap-4">
            {Array.from({ length: STUDENT_COLUMNS }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-3 w-20"
                style={{
                  animationDelay: `${index * 60}ms`,
                }}
              />
            ))}
          </div>
        </div>

        <div className="divide-y divide-border/70">
          {Array.from({ length: STUDENT_ROWS }).map((_, rowIndex) => (
            <div
              key={rowIndex}
              className="grid grid-cols-6 items-center gap-4 px-4 py-4"
            >
              {Array.from({ length: STUDENT_COLUMNS }).map(
                (_, columnIndex) => (
                  <Skeleton
                    key={columnIndex}
                    className={
                      columnIndex === 0
                        ? "h-8 w-full max-w-44"
                        : "h-4 w-full max-w-28"
                    }
                    style={{
                      animationDelay: `${rowIndex * 70 + columnIndex * 35}ms`,
                    }}
                  />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}