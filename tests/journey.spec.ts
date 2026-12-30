import { test, expect } from "@playwright/test";

test("hero visible at p=0", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByTestId("hero");
  await expect(hero).toBeVisible();
  await expect(hero).toBeInViewport();
});

test("End key shows contact", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#track")).toBeAttached();
  await page.keyboard.press("End");
  await page.waitForTimeout(500);
  await expect(page.getByRole("heading", { name: /Let.s build something/ })).toBeInViewport();
});

test("ferry visible mid-journey", async ({ page }) => {
  await page.goto("/?p=0.5");
  const ferry = page.locator("[data-testid=ferry]");
  await expect(ferry).toBeVisible();
  await expect(ferry).toBeInViewport({ ratio: 0.3 });
});

test("resize keeps hero on screen", async ({ page }) => {
  await page.goto("/?p=0.7");
  await expect(page.getByTestId("hero")).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  const box = await page.getByTestId("hero").boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  expect(box!.y + box!.height).toBeLessThanOrEqual(844);
});

test("keyboard focus on a station link keeps the stage in place and shows the card", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#track")).toBeAttached();
  // Tab through the journey (stations are in walk order) until a contact-card link has focus
  let inContact = false;
  for (let i = 0; i < 60 && !inContact; i++) {
    await page.keyboard.press("Tab");
    inContact = await page.evaluate(
      () => !!document.activeElement?.closest("[data-station]")?.querySelector("h2")?.textContent?.includes("build something"),
    );
  }
  expect(inContact).toBe(true);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.getElementById("stage")!.scrollLeft)).toBe(0);
  await expect(page.getByRole("heading", { name: /Let.s build something/ })).toBeInViewport();
  await expect(page.locator(":focus")).toBeInViewport();
  const hero = await page.getByTestId("hero").boundingBox();
  expect(hero!.x).toBeGreaterThanOrEqual(0);
  expect(hero!.x + hero!.width).toBeLessThanOrEqual(1280);
});
