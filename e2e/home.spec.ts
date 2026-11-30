import { expect, test } from "@playwright/test";

test("Home page renders public site navbar and Get Started navigates to /oceans", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });

  // Wait for preloader to finish or check navbar is present in DOM and becomes visible
  const nav = page.locator(".site-nav");
  await expect(nav).toBeAttached();
  await expect(nav.getByRole("button", { name: "Start Building" })).toBeVisible({
    timeout: 10_000,
  });
  await expect(nav.getByRole("button", { name: "Login" })).toBeVisible();
  await expect(nav.getByRole("button", { name: "Events" })).toBeVisible();

  // Scroll down on home page and verify scroll choreography + arc section slide visibility
  const scrollShell = page.locator(".public-scroll-shell");
  await scrollShell.evaluate((el) => {
    el.scrollTop = 900;
    el.dispatchEvent(new Event("scroll", { bubbles: true }));
  });
  await page.waitForTimeout(200);
  const heroT = await scrollShell.evaluate((el) =>
    el.style.getPropertyValue("--hero-t"),
  );
  expect(Number(heroT)).toBeGreaterThan(0);
  await expect(page.locator(".uc-arc-slide.is-current")).toBeAttached();

  // Navigate to Events & Event Detail
  await nav.getByRole("button", { name: "Events" }).click();
  await expect(
    page.getByRole("heading", { name: "Find your next build" }),
  ).toBeVisible();
  await page.getByRole("heading", { name: "Next MST Buildathon" }).click();
  await expect(page.getByRole("button", { name: /← All Events/i })).toBeVisible();

  // Navigate to Showcase & Project Detail
  await nav.getByRole("button", { name: "Projects" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("heading", { level: 2 }).first().click();
  await expect(page.getByRole("button", { name: /← .*Showcase/i })).toBeVisible();

  // Navigate to Academy & Course Detail
  await nav.getByRole("button", { name: "Academy+" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("heading", { level: 3 }).first().click();
  await expect(page.getByRole("button", { name: /← .*Academy/i })).toBeVisible();

  // Navigate to About
  await nav.getByRole("button", { name: "About" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Navigate to Grants via footer
  await page.locator(".site-footer").getByRole("button", { name: "Grants" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  // Click Start Building -> /oceans (opens directly on world Genesis view, skipping hero)
  await nav.getByRole("button", { name: "Start Building" }).click();
  await expect(page).toHaveURL(/\/oceans/, { timeout: 30_000 });
  await expect(page.locator(".world-phase-title")).toHaveText("Genesis", {
    timeout: 30_000,
  });
  await expect(page.locator(".hero-headline")).toBeHidden();
  await expect(
    page.getByRole("button", { name: /Enter Genesis/i }),
  ).toBeVisible();

  // Clicking ← BACK in /oceans world header redirects back to / hero section
  await page.getByRole("button", { name: "← BACK" }).click();
  await expect(page).toHaveURL(/\/$/, { timeout: 30_000 });
  await expect(
    page.getByRole("heading", { name: /BUILD ON MST/i }),
  ).toBeVisible({ timeout: 15_000 });

  expect(errors).toEqual([]);
});

