// src/app/api/planning/route.ts

import { PlanningService } from "@/database/planning.service"
import { hasCapability } from "@/engine/access-engine"
import {
  defineRoute,
  readJsonBody,
} from "@/lib/api/define-route"
import type { PlanningSettingsResponse } from "@/types/planning"

export const runtime = "nodejs"

export const GET = defineRoute(
  {
    capability: "planning.view",
  },
  async ({ user }): Promise<PlanningSettingsResponse> => {
    return {
      schedule: await PlanningService.getSchedule(),
      canManage: hasCapability(user, "planning.manage"),
    }
  },
)

export const PUT = defineRoute(
  {
    capability: "planning.manage",
  },
  async ({ user, request }) => {
    const body = await readJsonBody(request)

    return {
      schedule: await PlanningService.updateSchedule(
        user,
        body,
      ),
      canManage: true,
    }
  },
)