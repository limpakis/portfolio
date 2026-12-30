import { test, expect } from "@playwright/test";

test('smoke: home responds 200 and shows "Sotirios Lympakis"', async ({ page }) => {
  const res = await page.goto("/");
  expect(res?.status()).toBe(200);
  await expect(page.getByText("Sotirios Lympakis").first()).toBeVisible();
});

test("metadata: robots, sitemap, Open Graph and icon", async ({ page, request }) => {
  expect((await request.get("/robots.txt")).status()).toBe(200);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/work");
  await page.goto("/");
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Sotirios Lympakis/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
  await expect(page.locator('link[rel="icon"][type="image/svg+xml"]')).toHaveCount(1);
});

test("hidden project is not in any script the home page loads", async ({ page, request }) => {
  await page.goto("/");
  const srcs = await page.locator("script[src]").evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src));
  expect(srcs.length).toBeGreaterThan(0);
  for (const src of srcs) expect(await (await request.get(src)).text()).not.toMatch(/Offline AI|offline-assistant/);
  expect(await page.content()).not.toMatch(/Offline AI|offline-assistant/);
});
