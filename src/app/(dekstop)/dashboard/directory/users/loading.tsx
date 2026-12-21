import { Skeleton } from "@/components/ui/skeleton"

const USER_COLUMNS = 6
const USER_ROWS = 5

export default function UsersLoading() {
  return (
    <section
      role="status"
      aria-label="Memuat direktori akun"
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
      {/* Summary cards */}
      <section
        aria-label="Memuat ringkasan akun"
        className="flex flex-col gap-3"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="
                flex
                items-center
                gap-4
                rounded-xl
                border
                bg-card/40
                p-4
              "
            >
              <Skeleton
                className="size-10 shrink-0 rounded-lg"
                style={{
                  animationDelay: `${index * 90}ms`,
                }}
              />

              <div className="flex min-w-0 flex-col gap-2">
                <Skeleton
                  className="h-3 w-24"
                  style={{
                    animationDelay: `${index * 90 + 35}ms`,
                  }}
                />

                <Skeleton
                  className="h-6 w-10"
                  style={{
                    animationDelay: `${index * 90 + 70}ms`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          <Skeleton className="h-4 w-28" />
        </div>
      </section>

      {/* Users table */}
      <section className="flex w-full flex-col gap-6">
        <header className="flex flex-col gap-4">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex flex-col gap-2">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-4 w-96 max-w-full" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Skeleton className="h-9 w-full sm:w-60" />
              <Skeleton className="h-9 w-32" />
            </div>
          </div>

          <div className="h-px w-full bg-linear-to-r from-border via-border/50 to-transparent" />
        </header>

        <div className="overflow-hidden rounded-xl border bg-card/40">
          <div className="border-b bg-muted/50 px-4 py-3">
            <div className="grid grid-cols-6 gap-4">
              {Array.from({ length: USER_COLUMNS }).map((_, index) => (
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
            {Array.from({ length: USER_ROWS }).map((_, rowIndex) => (
              <div
                key={rowIndex}
                className="grid grid-cols-6 items-center gap-4 px-4 py-4"
              >
                {Array.from({ length: USER_COLUMNS }).map(
                  (_, columnIndex) => (
                    <Skeleton
                      key={columnIndex}
                      className={
                        columnIndex === 0
                          ? "h-8 w-full max-w-48"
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
    </section>
  )
}