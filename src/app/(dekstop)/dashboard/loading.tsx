import { LoaderCircleIcon } from "lucide-react"

export default function DashboardLoading() {
  return (
    <section
      role="status"
      aria-live="polite"
      aria-label="Memuat dashboard"
      className="
        flex
        min-h-[calc(100svh-5rem)]
        flex-1
        items-center
        justify-center
        px-6
        py-10
      "
    >
      <div
        className="
          flex
          w-full
          max-w-sm
          flex-col
          items-center
          gap-6
          rounded-2xl
          border
          border-white/10
          bg-card/60
          px-8
          py-10
          text-center
          shadow-2xl
          shadow-black/20
          backdrop-blur-xl
          motion-safe:animate-fade-in-down
          motion-reduce:animate-none
        "
      >
        <div className="relative flex size-20 items-center justify-center">
          <span
            aria-hidden="true"
            className="
              absolute
              inset-0
              rounded-full
              border
              border-primary/15
              bg-primary/5
              motion-safe:animate-pulse
              motion-reduce:animate-none
            "
          />

          <span
            aria-hidden="true"
            className="
              absolute
              inset-2
              rounded-full
              border
              border-primary/25
              border-t-primary
              motion-safe:animate-spin
              motion-reduce:animate-none
            "
            style={{ animationDuration: "1.4s" }}
          />

          <span
            aria-hidden="true"
            className="
              absolute
              inset-4
              rounded-full
              border
              border-primary/30
              border-b-primary/70
              motion-safe:animate-spin
              motion-reduce:animate-none
            "
            style={{
              animationDirection: "reverse",
              animationDuration: "2.2s",
            }}
          />

          <LoaderCircleIcon
            aria-hidden="true"
            className="
              relative
              size-6
              text-primary
              motion-safe:animate-pulse
              motion-reduce:animate-none
            "
          />
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-sm font-semibold tracking-wide text-foreground">
            Menyiapkan ARDEN
          </p>

          <p className="max-w-xs text-xs leading-5 text-muted-foreground">
            Menyiapkan halaman dan memvalidasi session Anda.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="flex w-full max-w-48 flex-col gap-2"
        >
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="
                h-full
                w-2/5
                rounded-full
                bg-linear-to-r
                from-primary/20
                via-primary
                to-primary/20
                motion-safe:animate-[dashboard-loading-progress_1.8s_ease-in-out_infinite]
                motion-reduce:animate-none
              "
            />
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <span className="size-1 rounded-full bg-primary/40" />
            <span className="size-1 rounded-full bg-primary/60 motion-safe:animate-pulse" />
            <span className="size-1 rounded-full bg-primary/80 motion-safe:animate-pulse" />
          </div>
        </div>
      </div>
    </section>
  )
}