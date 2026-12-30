import { IntegrationService } from "@/database/integration.service"
import { hasCapability } from "@/engine/access-engine"
import { defineRoute, readJsonBody } from "@/lib/api/define-route"
import type { IntegrationStatusResponse } from "@/types/integration"

export const runtime = "nodejs"

export const GET = defineRoute(
  { capability: "bridges.view" },
  async ({ user }): Promise<IntegrationStatusResponse> => {
    const result = await IntegrationService.runSync("view")

    return {
      ...result,
      canManage: hasCapability(user, "bridges.manage"),
    }
  },
)

export const PUT = defineRoute({ capability: "bridges.manage" }, async ({ user, request }) => {
  const body = await readJsonBody(request)

  return {
    settings: await IntegrationService.updateSettings(user, body),
    canManage: true,
  }
})