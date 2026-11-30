import { expect, test } from "@playwright/test";

test("halaman setup merender status dan aksi dapat dipakai dengan keyboard", async ({
  page,
  browser,
}) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("#status")).toHaveAttribute(
    "data-setup-status",
    "ready",
  );
  console.log(`Chromium ${browser.version()}`);
  await expect(
    page.getByRole("heading", { name: "Pemeriksaan setup lokal" }),
  ).toBeVisible();

  const link = page.getByRole("link", { name: "Lihat status setup" });
  const unfocusedShadow = await link.evaluate(
    (element) => getComputedStyle(element).boxShadow,
  );
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await expect(link).toHaveCSS("background-color", "rgb(183, 242, 0)");
  const focusedShadow = await link.evaluate(
    (element) => getComputedStyle(element).boxShadow,
  );
  expect(focusedShadow).not.toBe("none");
  expect(focusedShadow).not.toBe(unfocusedShadow);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#status$/);
  await expect(
    page.getByRole("heading", { name: "Aplikasi berhasil dimuat" }),
  ).toBeVisible();
});

test("tampilan sempit tidak meluap dan aksi utama memenuhi 44 piksel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const link = page.getByRole("link", { name: "Lihat status setup" });
  const bounds = await link.boundingBox();
  expect(bounds?.width).toBeGreaterThanOrEqual(44);
  expect(bounds?.height).toBeGreaterThanOrEqual(44);
  await expect(link).toHaveCSS("transition-duration", "0s");
  expect(
    await page.locator("html").evaluate((element) => element.scrollWidth),
  ).toBe(320);
});
