import { NextResponse } from "next/server"

import { IntegrationService } from "@/database/integration.service"

export const runtime = "nodejs"

/**
 * Dipanggil Vercel Cron jam 01:00 WIB tiap hari. TIDAK pakai
 * `defineRoute` (itu untuk sesi admin login) — ini dipanggil server-
 * ke-server oleh Vercel, diamankan pakai CRON_SECRET, bukan sesi.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization")

  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const result = await IntegrationService.runSync("cron")

  return NextResponse.json({ ok: true, outcome: result.outcome })
}