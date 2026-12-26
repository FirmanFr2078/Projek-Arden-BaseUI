// src/app/api/geographic/route.ts

import { GeographicService } from "@/database/geographic.service"
import { hasCapability } from "@/engine/access-engine"
import {
  defineRoute,
  readJsonBody,
} from "@/lib/api/define-route"
import type { GeographicSettingsResponse } from "@/types/geographic"

export const runtime = "nodejs"

export const GET = defineRoute(
  {
    capability: "globals.view",
  },
  async ({
    user,
  }): Promise<GeographicSettingsResponse> => {
    return {
      settings: await GeographicService.getSettings(),
      canManage: hasCapability(user, "globals.manage"),
    }
  },
)

export const PUT = defineRoute(
  {
    capability: "globals.manage",
  },
  async ({ user, request }) => {
    const body = await readJsonBody(request)

    return {
      settings: await GeographicService.updateSettings(
        user,
        body,
      ),
      canManage: true,
    }
  },
)