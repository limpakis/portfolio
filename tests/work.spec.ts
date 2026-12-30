import { FORBIDDEN_PLACE, PRIVATE_REPO } from "./forbidden";
import { test, expect } from "@playwright/test";
import { visibleProjects, featuredProjects, moreProjects, hackathons, profile, skills } from "../src/content";

test("skip goes to /work", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Skip to projects/ }).click();
  await expect(page).toHaveURL(/\/work#projects$/);
});

test("/work lists every visible project title and every hackathon title", async ({ page }) => {
  await page.goto("/work");
  for (const p of visibleProjects()) {
    await expect(page.getByRole("heading", { name: p.title, exact: true })).toBeVisible();
  }
  for (const h of hackathons) {
    await expect(page.getByRole("heading", { name: h.title, exact: true })).toBeVisible();
  }
  await expect(page.locator("body")).not.toContainText("Offline AI");
});

test("CV link returns PDF", async ({ page, request }) => {
  await page.goto("/work");
  const href = await page.getByRole("link", { name: /CV/ }).first().getAttribute("href");
  expect(href).toBe(profile.links.cv);
  const res = await request.get(href!);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});

test("/work shows every featured and more-projects title, featured first", async ({ page }) => {
  await page.goto("/work");
  const featured = page.getByRole("region", { name: "Projects", exact: true });
  for (const p of featuredProjects()) {
    await expect(featured.getByRole("heading", { name: p.title, exact: true })).toBeVisible();
  }
  const more = page.getByRole("region", { name: "More projects" });
  for (const p of moreProjects()) {
    await expect(more.getByRole("heading", { name: p.title, exact: true })).toBeVisible();
  }
  const ids = await page.locator("[data-project]").evaluateAll((els) => els.map((e) => e.getAttribute("data-project")));
  expect(ids).toEqual([...featuredProjects(), ...moreProjects()].map((p) => p.id));
});

test("/work skills section shows its five groups", async ({ page }) => {
  await page.goto("/work");
  const sec = page.getByRole("region", { name: "Skills" });
  await expect(sec.getByRole("heading", { name: "Skills", exact: true })).toBeVisible();
  expect(skills).toHaveLength(5);
  for (const g of skills) {
    await expect(sec.getByRole("heading", { name: g.label, exact: true })).toBeVisible();
    for (const item of g.items) await expect(sec.getByText(item, { exact: true })).toBeVisible();
  }
});

test("/work has three hobby cards and skydiving only as next adventure", async ({ page }) => {
  await page.goto("/work");
  const sec = page.getByRole("region", { name: "Off the clock" });
  for (const name of ["Padel", "Travel", "Adrenaline"]) {
    await expect(sec.getByRole("article").filter({ has: page.getByRole("heading", { name, exact: true }) })).toBeVisible();
  }
  await expect(sec.getByRole("article")).toHaveCount(3);
  await expect(sec.getByText("Next adventure: skydiving")).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/(did|done|went|have)\s+skydiv/i);
});

test("/work has a header illustration and a contact band with four buttons", async ({ page }) => {
  await page.goto("/work");
  await expect(page.getByTestId("work-header-art")).toBeVisible();
  const contact = page.getByRole("region", { name: "Contact" });
  await expect(contact.getByRole("link", { name: profile.email })).toBeVisible();
  for (const name of [/LinkedIn/, /GitHub/, /CV/]) await expect(contact.getByRole("link", { name })).toBeVisible();
});

test("/work has no horizontal overflow at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/work");
  await expect(page.getByRole("heading", { name: "Skills", exact: true })).toBeAttached();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("/work project cards sit in two columns at 1280px and one at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/work");
  for (const list of [featuredProjects(), moreProjects()]) {
    const a = (await page.locator(`[data-project="${list[0].id}"]`).boundingBox())!;
    const b = (await page.locator(`[data-project="${list[1].id}"]`).boundingBox())!;
    expect(Math.abs(a.y - b.y)).toBeLessThanOrEqual(1);
    expect(b.x).toBeGreaterThan(a.x + a.width);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const a = (await page.locator(`[data-project="${featuredProjects()[0].id}"]`).boundingBox())!;
  const b = (await page.locator(`[data-project="${featuredProjects()[1].id}"]`).boundingBox())!;
  expect(b.y).toBeGreaterThan(a.y + a.height - 1);
});

test("/work has no forbidden strings, private links or hidden project", async ({ page, request }) => {
  await page.goto("/work");
  const html = await page.content();
  expect(html).not.toMatch(FORBIDDEN_PLACE);
  expect(html.toLowerCase()).not.toContain(PRIVATE_REPO);
  expect(html).not.toMatch(/Offline AI|offline-assistant/i);
  const srcs = await page.locator("script[src]").evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src));
  for (const src of srcs) expect(await (await request.get(src)).text()).not.toMatch(/Offline AI|offline-assistant/);
});

test("the journey shows exactly the featured projects", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#track")).toBeAttached();
  const ids = await page.locator("[data-project]").evaluateAll((els) => els.map((e) => e.getAttribute("data-project")));
  expect(ids).toEqual(featuredProjects().map((p) => p.id));
});
