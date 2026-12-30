import { FORBIDDEN_PLACE, PRIVATE_REPO } from "./forbidden";
import { test, expect, type Page } from "@playwright/test";
import { featuredProjects, hackathons } from "../src/content";

/** Scrolls the journey so progress equals the station fraction stored on `[data-station]`. */
async function goToStation(page: Page, f: number) {
  await page.evaluate((frac) => {
    const track = document.getElementById("track")!;
    const max = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(frac * max), behavior: "instant" });
  }, f);
  await page.waitForTimeout(250);
}

test("hello station greets at the start", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Hi, I.m Sotirios/ })).toBeInViewport();
});

test("padel hit increments", async ({ page }) => {
  await page.goto("/?p=0.2");
  const ball = page.locator("[data-testid=padel-ball]");
  // wait for the ?p= deep link to land, so click() never has to scroll the journey itself
  await expect(ball).toBeInViewport();
  await ball.click();
  await ball.click();
  await expect(page.getByText("Rally: 2").first()).toBeVisible();
});

test("skydive drops parachute", async ({ page }) => {
  await page.goto("/?p=0.2");
  const plane = page.locator("[data-testid=skydive-plane]");
  await expect(plane).toBeInViewport();
  await plane.click();
  await expect(page.locator("[data-testid=parachute]")).toBeVisible();
});

test("travel card shows on the ferry", async ({ page }) => {
  await page.goto("/?p=0.5");
  await expect(page.getByRole("heading", { name: "Travel" })).toBeInViewport();
});

test("hackathons station lists every hackathon", async ({ page }) => {
  await page.goto("/?p=0.66");
  for (const h of hackathons) {
    await expect(page.getByRole("heading", { name: h.title, exact: true })).toBeInViewport();
  }
});

test("projects scene shows every visible project", async ({ page }) => {
  await page.goto("/?p=0.8");
  await expect(page.locator("#track")).toBeAttached();
  for (const p of featuredProjects()) {
    const card = page.locator(`[data-project="${p.id}"]`);
    await expect(card).toHaveCount(1);
    const f = Number(await card.locator("xpath=ancestor-or-self::*[@data-station][1]").getAttribute("data-station"));
    expect(f).toBeGreaterThanOrEqual(0.74);
    expect(f).toBeLessThanOrEqual(0.86);
    await goToStation(page, f);
    await expect(card.getByRole("heading", { name: p.title, exact: true })).toBeInViewport();
  }
  await expect(page.locator("body")).not.toContainText("Offline AI");
});

test("no forbidden place name on page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#track")).toBeAttached();
  expect(await page.content()).not.toMatch(FORBIDDEN_PLACE);
  expect(await page.content()).not.toContain(PRIVATE_REPO);
});
