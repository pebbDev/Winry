import { SetupSmoke } from "@/features/setup-smoke/setup-smoke";
import { getSetupStatus } from "@/modules/setup-smoke/get-setup-status";

export default function Home() {
  return <SetupSmoke status={getSetupStatus()} />;
}
