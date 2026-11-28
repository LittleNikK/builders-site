import { expect, test } from "@playwright/test";

test("Section 12.4-12.7 persistence, keyboard, resize, and single-canvas lifecycle", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  // 12.4 Persistence compatibility: inject a legacy-shaped mst7.v1 blob
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    const legacyBlob = {
      prog: {
        tasks: {
          g1: { s: "done", at: 1700000000000, tx: "0x" + "a".repeat(64) },
          g2: { s: "checking" },
        },
        log: [
          {
            t: 1700000000000,
            text: "Program started. Phase 01 (Genesis) is open.",
            o: 0,
          },
        ],
        charted: {},
      },
      view: "sea",
      ocean: 0,
      sel: 2,
    };
    window.localStorage.setItem("mst7.v1", JSON.stringify(legacyBlob));
  });

  await page.reload({ waitUntil: "domcontentloaded" });
  // Always starts on hero even if saved view was "sea"
  await expect(page.locator(".hero-headline")).toBeVisible();
  await page.waitForSelector(".stage-skeleton.is-loaded", {
    state: "attached",
    timeout: 15_000,
  });
  await page.waitForTimeout(4000);

  // 12.7 Lifecycle: exactly 1 canvas in .stage-canvas-host
  const canvasCount = await page.locator(".stage-canvas-host canvas").count();
  expect(canvasCount).toBe(1);

  // Mark the canvas node to verify it is never remounted across resize
  await page.evaluate(() => {
    const cv = document.querySelector(".stage-canvas-host canvas");
    if (cv) cv.setAttribute("data-instance-id", "persistent-canvas");
  });

  // Go to world view -> sel should be 2 (Creator) from legacy blob
  await page.getByRole("button", { name: "EXPLORE PHASES" }).click();
  await expect(page.locator(".world-phase-title")).toHaveText("Creator");
  await page.waitForTimeout(150);

  // 12.5 Keyboard: ArrowRight / ArrowLeft cycle phases in world view
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".world-phase-title")).toHaveText("Prototyper");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".world-phase-title")).toHaveText("Creator");

  // 12.5 Keyboard: Escape closes Activity Drawer
  await page.getByRole("button", { name: "ACTIVITY LOGS" }).click();
  await expect(page.locator(".glass-drawer")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".glass-drawer")).toBeHidden();

  // Verify checking -> todo reset from legacy blob by diving into Genesis
  await page.locator(".world-phase-dock").getByRole("button", { name: "Genesis" }).click();
  for (let i = 0; i < 15; i++) {
    const worldVisible = await page.locator(".world-phase-card").isVisible().catch(() => false);
    if (!worldVisible) break;
    const op = await page
      .locator(".world-phase-card")
      .evaluate((el) => getComputedStyle(el.parentElement ?? el).opacity)
      .catch(() => "0");
    if (op === "0") break;
    await page.getByRole("button", { name: /Enter Genesis/ }).click({ force: true });
    await page.waitForTimeout(800);
  }
  await expect(page.locator(".sea-glass-console")).toBeVisible({ timeout: 20_000 });

  // g2 was 'checking' in legacy blob -> reset to 'todo' -> firstOpen is g2
  await expect(page.locator("#proof-input-g2")).toBeVisible();

  // 12.6 Resize crossing 760px switches layout without remounting canvas
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(200);
  // On mobile in sea view, .world-phase-dock is hidden and console body is collapsed
  await expect(page.locator(".world-phase-dock")).toBeHidden();
  await expect(page.locator(".sea-console-scroll")).toBeHidden();
  // Same canvas element is preserved
  const preserved = await page
    .locator('.stage-canvas-host canvas[data-instance-id="persistent-canvas"]')
    .count();
  expect(preserved).toBe(1);

  // Resize back to desktop
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);
  await expect(page.locator(".world-phase-dock")).toBeVisible();
  await expect(page.locator(".sea-console-scroll")).toBeVisible();

  expect(errors).toEqual([]);
});

