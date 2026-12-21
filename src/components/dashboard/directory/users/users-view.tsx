"use client";

import { useMemo } from "react";
import { LogOutIcon, PlusIcon } from "lucide-react";

import { RecordDeleteDialog } from "@/components/dashboard/directory/record-delete-dialog";
import { RecordFormDialog } from "@/components/dashboard/directory/record-form-dialog";
import { RecordTable } from "@/components/dashboard/directory/record-table";
import { PresenceIndicator } from "@/components/dashboard/directory/users/presence-indicator";
import { ResetPasswordDialog } from "@/components/dashboard/directory/users/reset-password-dialog";
import { RoleBadge } from "@/components/dashboard/directory/users/role-badge";
import { UserActionsMenu } from "@/components/dashboard/directory/users/user-actions-menu";
import { UserAvatar } from "@/components/dashboard/directory/users/user-avatar";
import { UsersSummaryCards } from "@/components/dashboard/directory/users/users-summary-cards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useUsersPage } from "@/hooks/desktop/directory/users/use-users-page";
import { useNow } from "@/hooks/desktop/use-now";
import { formatRelativeTime } from "@/lib/directory/format-time";
import type { RecordColumn } from "@/types/table";
import type { UserRecord } from "@/types/user";

const getRowKey = (row: UserRecord) => row.id;

/**
 * Teks yang dicari kotak pencarian untuk satu akun: nama, username, role,
 * dan status (mis. mengetik "admin" atau "dinonaktifkan" ikut menyaring).
 * Didefinisikan di luar komponen agar stabil.
 */
const userSearchText = (row: UserRecord) =>
  [
    row.name,
    row.username,
    row.role,
    row.isActive ? "aktif" : "dinonaktifkan",
    row.isActive && row.isOnline ? "online" : "",
  ].join(" ");

/**
 * Tampilan halaman Directory → Users.
 *
 * Hanya merangkai: data dan aksi dari useUsersPage, tabel dan dialog dari
 * komponen generik, bahan tampilan dari komponen Users. Tidak ada fetch
 * maupun aturan bisnis di sini; flag siapa boleh apa datang dari server.
 */
export function UsersView() {
  const page = useUsersPage();
  const now = useNow();

  const {
    canManage,
    openCreate,
    openEdit,
    openDelete,
    openResetPassword,
    openRevoke,
    dialog,
  } = page;

  const columns = useMemo<RecordColumn<UserRecord>[]>(() => {
    const base: RecordColumn<UserRecord>[] = [
      {
        id: "account",
        header: "Akun",
        cell: (row) => (
          <div className="flex items-center gap-3">
            <UserAvatar
              name={row.name}
              photoUrl={row.photoUrl}
              showOnlineDot={row.isActive && row.isOnline}
            />

            <div className="flex min-w-0 flex-col">
              <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                {row.name}
                {row.isSelf ? (
                  <Badge
                    variant="outline"
                    className="border-primary/30 text-2xs tracking-wider uppercase"
                  >
                    Akun Anda
                  </Badge>
                ) : null}
              </span>
              <span className="text-xs text-muted-foreground">
                @{row.username}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: "role",
        header: "Role",
        cell: (row) => <RoleBadge role={row.role} />,
      },
      {
        id: "presence",
        header: "Aktivitas",
        cell: (row) => (
          <PresenceIndicator
            isOnline={row.isOnline}
            isActive={row.isActive}
            lastSeenAt={row.lastSeenAt}
            now={now}
          />
        ),
      },
      {
        id: "lastLogin",
        header: "Login terakhir",
        cell: (row) => (
          <span
            className="text-xs text-muted-foreground"
            title={
              row.lastLoginAt
                ? new Date(row.lastLoginAt).toLocaleString("id-ID")
                : undefined
            }
          >
            {formatRelativeTime(row.lastLoginAt, now)}
          </span>
        ),
      },
    ];

    if (!canManage) {
      return base;
    }

    return [
      ...base,
      {
        id: "actions",
        header: "Aksi",
        className: "w-20 text-right",
        cell: (row) =>
          // Akun sendiri tanpa menu: profil lewat Profile, keluar lewat logout.
          row.isSelf ? null : (
            <div className="flex justify-end">
              <UserActionsMenu
                user={row}
                onEdit={openEdit}
                onResetPassword={openResetPassword}
                onRevoke={openRevoke}
                onDelete={openDelete}
              />
            </div>
          ),
      },
    ];
  }, [canManage, now, openEdit, openResetPassword, openRevoke, openDelete]);

  const usersViewKey = page.isLoading
    ? "loading"
    : page.errorMessage
      ? "error"
      : `ready-${columns.length}`;

  return (
    <div
      key={usersViewKey}
      className="
      flex
      flex-col
      gap-6
      py-6
      motion-safe:animate-fade-in-down
      motion-reduce:animate-none
    "
    >
      <UsersSummaryCards
        key={page.isLoading ? "loading" : "ready"}
        summary={page.summary}
        isLoading={page.isLoading}
        loadedAt={page.loadedAt}
        now={now}
        onRefresh={page.retry}
      />

      <RecordTable
        title="Direktori Akun"
        description="Kelola akun, role, dan sesi pengguna ARDEN. Status online diperbarui otomatis."
        rows={page.items}
        columns={columns}
        getRowKey={getRowKey}
        searchText={userSearchText}
        searchPlaceholder="Cari nama, username, atau role..."
        isLoading={page.isLoading}
        errorMessage={page.errorMessage}
        onRetry={page.retry}
        emptyMessage="Belum ada akun."
        actions={
          canManage ? (
            <Button onClick={openCreate}>
              <PlusIcon />
              Tambah Akun
            </Button>
          ) : null
        }
      />

      {dialog.type === "create" && (
        <RecordFormDialog
          mode="create"
          title="Tambah Akun"
          description="Akun lokal untuk masuk ke ARDEN. Password dapat diganti Admin kapan saja lewat Reset password."
          fields={page.createFields}
          initialValues={page.formInitialValues}
          isSaving={page.isSaving}
          onSubmit={page.submitForm}
          onClose={page.closeDialog}
        />
      )}

      {dialog.type === "edit" && (
        <RecordFormDialog
          key={dialog.record.id}
          mode="edit"
          title="Ubah Akun"
          description={`Mengubah akun @${dialog.record.username}. Mengubah role atau status mengeluarkan akun dari semua perangkat.`}
          fields={page.editFields}
          initialValues={page.formInitialValues}
          isSaving={page.isSaving}
          onSubmit={page.submitForm}
          onClose={page.closeDialog}
        />
      )}

      {dialog.type === "reset-password" && (
        <ResetPasswordDialog
          key={dialog.record.id}
          user={dialog.record}
          isSaving={page.isSaving}
          onSubmit={page.submitResetPassword}
          onClose={page.closeDialog}
        />
      )}

      {dialog.type === "revoke" && (
        <RecordDeleteDialog
          title="Keluarkan dari Semua Perangkat"
          description={
            <p>
              <strong className="font-semibold text-foreground">
                {dialog.record.name}
              </strong>{" "}
              (@{dialog.record.username}) akan keluar dari semua perangkat dan
              harus masuk ulang. Tindakan ini tercatat di activity log.
            </p>
          }
          confirmLabel="Keluarkan"
          icon={<LogOutIcon />}
          isDeleting={page.isSaving}
          onConfirm={page.confirmRevoke}
          onClose={page.closeDialog}
        />
      )}

      {dialog.type === "delete" && (
        <RecordDeleteDialog
          title="Hapus Akun"
          description={
            <p>
              Akun{" "}
              <strong className="font-semibold text-foreground">
                {dialog.record.name}
              </strong>{" "}
              (@{dialog.record.username}) akan dihapus permanen. Hanya akun yang
              belum pernah beraksi yang dapat dihapus; selebihnya cukup
              dinonaktifkan.
            </p>
          }
          isDeleting={page.isSaving}
          onConfirm={page.confirmDelete}
          onClose={page.closeDialog}
        />
      )}
    </div>
  );
}
