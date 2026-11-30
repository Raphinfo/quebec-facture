import ChoosePlanClient from "@/components/ChoosePlanClient";
import { isDemoMode } from "@/lib/config";

export const dynamic = "force-dynamic";

export default function Page() {
  return <ChoosePlanClient demo={isDemoMode()} />;
}
