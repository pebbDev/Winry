import "server-only";

import type { SetupSmokeStatus } from "@/types/setup-smoke";

export function getSetupStatus(): SetupSmokeStatus {
  return { status: "ready" };
}
