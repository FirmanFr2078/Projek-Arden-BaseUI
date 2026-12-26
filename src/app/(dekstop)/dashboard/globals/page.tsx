import { GeographicView } from "@/components/dashboard/globals/geographic/geographic-view"
import { QRGeneratorView } from "@/components/dashboard/globals/qr/qr-generator-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function GlobalsPage() {
  await requirePageCapability("globals.view")

  return (
    <div className="flex flex-1 flex-col gap-8 py-6">
      <GeographicView />
      <QRGeneratorView />
    </div>
  )
}