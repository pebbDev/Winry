import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

import type { SetupSmokeStatus } from "@/types/setup-smoke";

export function SetupSmoke({ status }: { status: SetupSmokeStatus }) {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12 sm:py-16">
      <h1 className="text-2xl font-semibold sm:text-[28px]">
        Pemeriksaan setup lokal
      </h1>
      <Button asChild size="lg" className="mt-6">
        <a href="#status">
          Lihat status setup
          <ArrowDown aria-hidden="true" />
        </a>
      </Button>
      <section
        id="status"
        className="mt-12"
        aria-labelledby="status-title"
        data-setup-status={status.status}
      >
        <h2 id="status-title" className="text-lg font-semibold">
          Aplikasi berhasil dimuat
        </h2>
      </section>
    </main>
  );
}
