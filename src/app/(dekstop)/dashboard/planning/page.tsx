import { RoutineView } from "@/components/dashboard/planning/routine/routine-view"
import { requirePageCapability } from "@/lib/page-guard"

export default async function PlanningPage() {
  await requirePageCapability("planning.view")

  return (
    <div className="flex flex-1 flex-col py-6">
      <RoutineView />
    </div>
  )
}