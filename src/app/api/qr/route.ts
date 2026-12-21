import { QrService } from "@/database/qr.service"
import { hasCapability } from "@/engine/access-engine"
import {
  defineRoute,
  readJsonBody,
} from "@/lib/api/define-route"
import type {
  QRSettingsResponse,
} from "@/types/qr"

export const runtime = "nodejs"

export const GET = defineRoute(
  {
    capability: "globals.view",
  },
  async ({ user }): Promise<QRSettingsResponse> => {
    return {
      settings: await QrService.getSettings(),
      canManage: hasCapability(
        user,
        "globals.manage",
      ),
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
      settings: await QrService.updateSettings(
        user,
        body,
      ),
      canManage: true,
    }
  },
)