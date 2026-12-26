import { FlowView } from "@/components/dashboard/phases/flow/flow-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function PhasesPage() {
  await requirePageCapability("phases.view")

  return (
    <div className="flex flex-1 flex-col py-6">
      <FlowView />
    </div>
  )
}