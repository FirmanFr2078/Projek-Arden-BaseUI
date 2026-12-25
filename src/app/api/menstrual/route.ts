import { MenstrualService } from "@/database/menstrual.service"
import { hasCapability } from "@/engine/access-engine"
import { defineRoute, readJsonBody } from "@/lib/api/define-route"
import type { MenstrualSettingsResponse } from "@/types/menstrual"

export const runtime = "nodejs"

export const GET = defineRoute(
  { capability: "menstruation.view" },
  async ({ user }): Promise<MenstrualSettingsResponse> => {
    return {
      settings: await MenstrualService.getSettings(),
      canManage: hasCapability(user, "menstruation.manage"),
    }
  },
)

export const PUT = defineRoute({ capability: "menstruation.manage" }, async ({ user, request }) => {
  const body = await readJsonBody(request)

  return {
    settings: await MenstrualService.updateSettings(user, body),
    canManage: true,
  }
})