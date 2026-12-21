import { UsersView } from "@/components/dashboard/directory/users/users-view"
import { requirePageCapability } from "@/lib/page-guard"

/**
 * /dashboard/directory/users
 *
 * Halaman tipis: pagar capability di server, lalu render tampilan.
 *
 * Pagar ini yang SEBENARNYA menahan Pemantau (user.view hanya dimiliki
 * Admin). Proxy bisa dilonggarkan lewat ARDEN_DEV_RELAXED_DESKTOP_ACCESS,
 * jadi jangan dihapus. Yang tidak berhak dialihkan ke /dashboard.
 */

export default async function UsersPage() {
  await requirePageCapability("user.view")

  return <UsersView />
}
