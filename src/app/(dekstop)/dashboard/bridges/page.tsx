import { IntegrationView } from "@/components/dashboard/bridges/integration/integration-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function BridgesPage() {
  await requirePageCapability("bridges.view")

  return (
    <div className="flex flex-1 flex-col py-6">
      <IntegrationView />
    </div>
  )
}