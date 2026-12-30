import { IntegrationService } from "@/database/integration.service"
import { hasCapability } from "@/engine/access-engine"
import { defineRoute } from "@/lib/api/define-route"
import type { IntegrationStatusResponse } from "@/types/integration"

export const runtime = "nodejs"

/**
 * Dipanggil saat admin klik Save di banner "pending-correction".
 * SENGAJA tidak menerima jadwal dari body request — jadwal yang
 * benar-benar disimpan selalu dihitung ULANG di server (runSync),
 * supaya tidak ada celah admin mengirim angka palsu lewat request
 * yang dimanipulasi.
 */
export const POST = defineRoute(
  { capability: "bridges.manage" },
  async ({ user }): Promise<IntegrationStatusResponse> => {
    const result = await IntegrationService.runSync("confirm")

    return {
      ...result,
      canManage: hasCapability(user, "bridges.manage"),
    }
  },
)