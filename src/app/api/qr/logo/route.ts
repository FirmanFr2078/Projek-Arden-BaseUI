import { defineRoute } from "@/lib/api/define-route"
import { DataError } from "@/lib/data-error"
import {
  deleteQrLogoByUrl,
  uploadQrLogo,
} from "@/lib/storage"

export const runtime = "nodejs"

export const POST = defineRoute(
  {
    capability: "globals.manage",
  },
  async ({ request }) => {
    const formData = await request.formData()
    const file = formData.get("file")

    if (!(file instanceof File)) {
      throw new DataError(
        "VALIDATION_FAILED",
        "File logo tidak ditemukan pada request.",
      )
    }

    const result = await uploadQrLogo(file)

    if (!result.success) {
      throw new DataError(
        "VALIDATION_FAILED",
        result.error,
      )
    }

    return { url: result.url }
  },
)

export const DELETE = defineRoute(
  {
    capability: "globals.manage",
  },
  async ({ request }) => {
    const fileUrl = new URL(
      request.url,
    ).searchParams.get("url")

    if (!fileUrl) {
      throw new DataError(
        "VALIDATION_FAILED",
        "Parameter url wajib diisi.",
      )
    }

    const result = await deleteQrLogoByUrl(fileUrl)

    if (!result.success) {
      throw new DataError(
        "VALIDATION_FAILED",
        result.error,
      )
    }

    return { deleted: true }
  },
)