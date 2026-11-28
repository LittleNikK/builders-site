import { expect, test } from "@playwright/test";

test("Section 12.3 behavioral walkthrough", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => {
    console.log("PAGEERROR:", e.message);
    errors.push(`pageerror: ${e.message}`);
  });
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning") {
      console.log("CONSOLE:", m.type(), m.text());
    }
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });
  await page.evaluate(() => window.localStorage.clear());
  await page.reload({ waitUntil: "domcontentloaded" });

  // Wait for engine ready (is-loaded) + initial showWorld (2600ms)
  await expect(page.locator(".hero-headline")).toBeVisible();
  await page.waitForSelector(".stage-skeleton.is-loaded", {
    state: "attached",
    timeout: 15_000,
  });
  await page.waitForTimeout(4000);

  // Hero -> World
  await page.getByRole("button", { name: "START BUILDING" }).click();
  await expect(page.locator(".world-phase-card")).toBeVisible();

  // Dock select Builder, then back to Genesis
  await page.locator(".world-phase-dock").getByRole("button", { name: "Builder" }).click();
  await expect(page.locator(".world-phase-title")).toHaveText("Builder");
  await page.locator(".world-phase-dock").getByRole("button", { name: "Genesis" }).click();
  await expect(page.locator(".world-phase-title")).toHaveText("Genesis");

  // Dive into Genesis (retry click if SwiftShader initial showWorld frame is still settling)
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
  await expect(page.locator(".sea-glass-console")).toBeVisible({
    timeout: 20_000,
  });
  // Wait for dive + enterSea + 700ms settle
  await page.waitForTimeout(3000);

  // g1 (chain verify): should already be open as firstOpen(0)
  await page.getByRole("button", { name: "Verify on-chain" }).click({ force: true });
  await expect(page.getByText("Scanning MST testnet…")).toBeVisible();
  await expect(page.getByText("Verified on MST testnet")).toBeVisible({ timeout: 5_000 });

  // g2 (link: invalid URL -> error -> valid URL -> done)
  await page.getByRole("button", { name: /02.*Complete blockchain fundamentals/ }).click();
  const g2Input = page.locator("#proof-input-g2");
  await g2Input.fill("not-a-url");
  await page.getByRole("button", { name: "Verify", exact: true }).click();
  await expect(page.getByText("Enter a full URL starting with https://")).toBeVisible();
  await g2Input.fill("https://tidewater.xyz/g2");
  await g2Input.press("Enter");
  await expect(page.getByText("Proof accepted")).toBeVisible();

  // g5 (review: submit -> pending -> simulate approval)
  await page.getByRole("button", { name: /05.*Post your founder intro/ }).click();
  const g5Input = page.locator("#proof-input-g5");
  await g5Input.fill("https://tidewater.xyz/g5");
  await page.getByRole("button", { name: "Submit" }).click();
  await expect(page.getByText("In review with a program guide")).toBeVisible();
  await page.getByRole("button", { name: "Simulate guide approval" }).click();
  await expect(page.getByText("Approved by guide")).toBeVisible();

  // g3 (chain)
  await page.getByRole("button", { name: /03.*Claim testnet tokens/ }).click({ force: true });
  await page.getByRole("button", { name: "Verify on-chain" }).click({ force: true });
  await expect(page.getByText("Verified on MST testnet")).toBeVisible({ timeout: 5_000 });

  // g4 (chain — last task in Genesis)
  await page.getByRole("button", { name: /04.*Send your first transaction/ }).click({ force: true });
  await page.getByRole("button", { name: "Verify on-chain" }).click({ force: true });

  // Unlock modal appears ~850ms after g4 finishes (1700ms + 850ms)
  await expect(page.getByRole("dialog")).toBeVisible({ timeout: 6_000 });
  await expect(
    page.getByRole("dialog").getByText("Genesis is complete."),
  ).toBeVisible();

  // Continue to Builder (cross transition)
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Continue to Builder" })
    .click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("h1.headline-lg")).toHaveText("Builder", {
    timeout: 15_000,
  });
  await page.waitForTimeout(3000);

  // Open Activity Log -> 1 of 7 phases · 1 of 7 badges + timeline entries
  await page.getByRole("button", { name: "ACTIVITY LOGS" }).click();
  await expect(page.getByText("1 of 7 phases · 1 of 7 badges")).toBeVisible();
  await expect(page.getByText("Completed Genesis · Badge: First Light")).toBeVisible();

  // Reload -> starts on hero with progress intact
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator(".hero-headline")).toBeVisible();
  await page.waitForSelector(".stage-skeleton.is-loaded", {
    state: "attached",
    timeout: 15_000,
  });
  await page.waitForTimeout(2800);

  // Open docs/log from hero to confirm progress persisted
  await page.getByRole("link", { name: "DOCS" }).click();
  await expect(page.getByText("1 of 7 phases · 1 of 7 badges")).toBeVisible();

  expect(errors).toEqual([]);
});

