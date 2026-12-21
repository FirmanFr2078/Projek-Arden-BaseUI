import type { ReactNode } from "react";
import {
  RefreshCwIcon,
  UserCheckIcon,
  UsersIcon,
  UserXIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/lib/directory/format-time";
import { cn } from "@/lib/utils";

type UsersSummary = {
  total: number;
  active: number;
  online: number;
  inactive: number;
};

type UsersSummaryCardsProps = {
  summary: UsersSummary;
  isLoading: boolean;
  /** Waktu pemuatan terakhir (ms), atau null sebelum data pertama tiba. */
  loadedAt: number | null;
  /** Waktu sekarang (ms) dari useNow, agar label "Diperbarui ..." bergerak. */
  now: number;
  onRefresh: () => void;
};

type SummaryCardProps = {
  label: string;
  value: number;
  icon: ReactNode;
  isLoading: boolean;
  /** Kelas warna untuk kotak ikon dan angka. */
  tone?: string;
  /** Isi tambahan di sebelah label (mis. titik berdenyut). */
  adornment?: ReactNode;
};

function SummaryCard({
  label,
  value,
  icon,
  isLoading,
  tone,
  adornment,
}: SummaryCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card/40 p-4">
      <div
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg border bg-muted/40 text-muted-foreground [&_svg]:size-4",
          tone,
        )}
      >
        {icon}
      </div>

      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          {label}
          {adornment}
        </p>

        {isLoading ? (
          <Skeleton className="mt-1.5 h-6 w-10" />
        ) : (
          <p
            className="
    text-2xl
    leading-tight
    font-semibold
    tabular-nums
    motion-safe:animate-fade-in-down
    motion-reduce:animate-none
  "
          >
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Empat kartu ringkasan di atas tabel Users: total, aktif, online sekarang,
 * dan dinonaktifkan. Angkanya dihitung hook (useUsersPage), kartu hanya
 * menampilkan. Nonaktif tidak pernah dihitung online.
 */
export function UsersSummaryCards({
  summary,
  isLoading,
  loadedAt,
  now,
  onRefresh,
}: UsersSummaryCardsProps) {
  const updatedLabel =
    loadedAt === null
      ? null
      : formatRelativeTime(new Date(loadedAt).toISOString(), now);

  const summaryViewKey = isLoading ? "loading" : "ready";

  return (
    <section
      key={summaryViewKey}
      aria-label="Ringkasan akun"
      className="
      flex
      flex-col
      gap-3
      motion-safe:animate-fade-in-down
      motion-reduce:animate-none
    "
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          label="Total akun"
          value={summary.total}
          icon={<UsersIcon />}
          isLoading={isLoading}
        />
        <SummaryCard
          label="Aktif"
          value={summary.active}
          icon={<UserCheckIcon />}
          isLoading={isLoading}
          tone="border-indigo-500/25 bg-indigo-500/10 text-indigo-300"
        />
        <SummaryCard
          label="Online sekarang"
          value={summary.online}
          icon={<UserCheckIcon />}
          isLoading={isLoading}
          tone="border-emerald-500/25 bg-emerald-500/10 text-emerald-300"
          adornment={
            // Berdenyut hanya bila memang ada yang online; menghormati
            // pengaturan "kurangi gerakan".
            summary.online > 0 ? (
              <span className="relative flex size-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
            ) : null
          }
        />
        <SummaryCard
          label="Dinonaktifkan"
          value={summary.inactive}
          icon={<UserXIcon />}
          isLoading={isLoading}
        />
      </div>

      <div className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
        {updatedLabel !== null ? (
          <span>
            Diperbarui{" "}
            {updatedLabel === "Baru saja" ? "baru saja" : updatedLabel}
          </span>
        ) : null}
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Muat ulang daftar akun"
          title="Muat ulang"
          onClick={onRefresh}
        >
          <RefreshCwIcon />
        </Button>
      </div>
    </section>
  );
}
