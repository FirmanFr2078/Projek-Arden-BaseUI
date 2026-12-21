import { QRGeneratorView } from "@/components/dashboard/globals/qr/qr-generator-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function GlobalsPage() {
  await requirePageCapability("globals.view")

  return (
    <div className="flex flex-1 flex-col py-6">
      <QRGeneratorView />
    </div>
  )
}