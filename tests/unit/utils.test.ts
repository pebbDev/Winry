import { expect, test } from "vitest";
import { cn } from "@/lib/utils";

test("menggabungkan kelas kondisional dan memakai padding terakhir", () => {
  expect(cn("px-4", { "opacity-50": true, hidden: false }, "px-8")).toBe(
    "opacity-50 px-8",
  );
});
