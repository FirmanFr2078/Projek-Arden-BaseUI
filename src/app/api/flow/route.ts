import { FlowService } from "@/database/flow.service"
import { hasCapability } from "@/engine/access-engine"
import { defineRoute, readJsonBody } from "@/lib/api/define-route"
import type { FlowSettingsResponse } from "@/types/flow"

export const runtime = "nodejs"

export const GET = defineRoute(
  { capability: "phases.view" },
  async ({ user }): Promise<FlowSettingsResponse> => {
    return {
      settings: await FlowService.getSettings(),
      canManage: hasCapability(user, "phases.manage"),
    }
  },
)

export const PUT = defineRoute({ capability: "phases.manage" }, async ({ user, request }) => {
  const body = await readJsonBody(request)

  return {
    settings: await FlowService.updateSettings(user, body),
    canManage: true,
  }
})