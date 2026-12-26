import { PhasesView } from "@/components/dashboard/phases/phases-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function PhasesPage() {
  await requirePageCapability("menstruation.view")

  return (
    <div className="flex flex-1 flex-col py-6">
      <PhasesView />
    </div>
  )
}