// src/app/api/routine/route.ts

import { RoutineService } from "@/database/routine.service"
import { hasCapability } from "@/engine/access-engine"
import {
  defineRoute,
  readJsonBody,
} from "@/lib/api/define-route"
import type { RoutineScheduleResponse } from "@/types/routine"

export const runtime = "nodejs"

export const GET = defineRoute(
  {
    capability: "planning.view",
  },
  async ({ user }): Promise<RoutineScheduleResponse> => {
    return {
      schedule: await RoutineService.getSchedule(),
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
      schedule: await RoutineService.updateSchedule(
        user,
        body,
      ),
      canManage: true,
    }
  },
)