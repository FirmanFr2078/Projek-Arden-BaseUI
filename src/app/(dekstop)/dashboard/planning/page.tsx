import { PlanningView } from "@/components/dashboard/planning/planning-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function PlanningPage() {
  await requirePageCapability("planning.view")

  return (
    <div className="flex flex-1 flex-col py-6">
      <PlanningView />
    </div>
  )
}