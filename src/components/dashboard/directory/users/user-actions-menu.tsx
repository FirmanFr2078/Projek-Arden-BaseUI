"use client"

import type { ReactNode } from "react"
import {
  EllipsisIcon,
  KeyRoundIcon,
  LogOutIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { UserRecord } from "@/types/user"

type UserActionsMenuProps = {
  user: UserRecord
  onEdit: (user: UserRecord) => void
  onResetPassword: (user: UserRecord) => void
  onRevoke: (user: UserRecord) => void
  onDelete: (user: UserRecord) => void
}

type ActionItemProps = {
  icon: ReactNode
  label: string
  /** Aksi tidak boleh dijalankan (flag dari server). */
  disabled: boolean
  /** Alasan dari server; tampil di bawah label saat aksi terkunci. */
  reason: string | null
  destructive?: boolean
  onSelect: () => void
}

/**
 * Satu baris menu aksi. Aksi yang terkunci tidak hilang: tampil redup dengan
 * ALASAN-nya, supaya Admin tahu kenapa (item disabled tidak bisa menampilkan
 * tooltip, jadi alasannya ditulis langsung di dalam item).
 */
function ActionItem({
  icon,
  label,
  disabled,
  reason,
  destructive = false,
  onSelect,
}: ActionItemProps) {
  return (
    <DropdownMenuItem
      disabled={disabled}
      variant={destructive ? "destructive" : "default"}
      onClick={onSelect}
      className="items-start gap-2.5 py-1.5"
    >
      <span className="mt-0.5 flex">{icon}</span>

      <span className="flex min-w-0 flex-col gap-0.5">
        <span>{label}</span>

        {disabled && reason ? (
          <span className="text-xs leading-snug font-normal whitespace-normal text-muted-foreground">
            {reason}
          </span>
        ) : null}
      </span>
    </DropdownMenuItem>
  )
}

/**
 * Menu aksi (⋯) per baris Users: Ubah, Reset password, Keluarkan dari semua
 * perangkat, dan Hapus.
 *
 * Aturan siapa boleh apa TIDAK dihitung di sini. Server mengirim flag per
 * baris (canEdit, canDelete, ...) dan alasan terkunci; menu hanya
 * mencerminkannya. API tetap menolak sendiri bila ada yang menembus UI.
 *
 * Tidak dirender untuk akun sendiri (pemanggil yang memutuskan).
 */
export function UserActionsMenu({
  user,
  onEdit,
  onResetPassword,
  onRevoke,
  onDelete,
}: UserActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Aksi untuk ${user.name}`}
          />
        }
      >
        <EllipsisIcon />
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64 min-w-64">
        {/* Base UI: DropdownMenuLabel wajib berada di dalam Group. */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">
            @{user.username}
          </DropdownMenuLabel>

          <ActionItem
            icon={<PencilIcon />}
            label="Ubah"
            disabled={!user.canEdit}
            reason={user.lockedReason}
            onSelect={() => onEdit(user)}
          />

          <ActionItem
            icon={<KeyRoundIcon />}
            label="Reset password"
            disabled={!user.canResetPassword}
            reason={null}
            onSelect={() => onResetPassword(user)}
          />

          <ActionItem
            icon={<LogOutIcon />}
            label="Keluarkan dari semua perangkat"
            disabled={!user.canRevokeSessions}
            reason={null}
            onSelect={() => onRevoke(user)}
          />
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <ActionItem
            icon={<Trash2Icon />}
            label="Hapus"
            destructive
            disabled={!user.canDelete}
            reason={user.lockedReason ?? user.deleteBlockedReason}
            onSelect={() => onDelete(user)}
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
