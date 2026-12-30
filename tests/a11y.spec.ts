import { test, expect, type Page } from "@playwright/test";
import { visibleProjects, hobbies, profile } from "../src/content";

const MOBILE = { width: 390, height: 844 };

async function goToP(page: Page, p: number) {
  await page.evaluate((frac) => {
    const track = document.getElementById("track")!;
    const max = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(frac * max), behavior: "instant" });
  }, p);
  await page.waitForTimeout(250);
}

test.describe("mobile", () => {
  test.use({ viewport: MOBILE, hasTouch: true });

  test("mobile has no horizontal overflow", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#track")).toBeAttached();
    for (const p of [0, 0.2, 0.5, 0.66, 0.8, 1]) {
      await goToP(page, p);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    }
  });

  test("cards readable on mobile", async ({ page }) => {
    await page.goto("/");
    // wait for the client to measure the phone viewport (the server renders a desktop layout)
    await expect(page.locator('#track[data-w="390"]')).toBeAttached();
    const cards = page.locator("[data-station] article");
    const n = await cards.count();
    expect(n).toBeGreaterThan(4);
    for (let i = 0; i < n; i++) {
      const box = await cards.nth(i).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.width).toBeLessThanOrEqual(340);
      expect(box!.width).toBeGreaterThanOrEqual(300);
    }
  });

  test("hackathon blurbs are shown on mobile", async ({ page }) => {
    await page.goto("/?p=0.66");
    const blurbs = page.locator('[data-station] [aria-label="Hackathons"] li p, [data-station][aria-label="Hackathons"] li p');
    expect(await blurbs.count()).toBeGreaterThan(0);
    for (let i = 0; i < (await blurbs.count()); i++) await expect(blurbs.nth(i)).toBeVisible();
  });

  test("top bar is one row with the role visible", async ({ page }) => {
    await page.goto("/");
    const bar = page.locator("header");
    await expect(bar.getByText(profile.role)).toBeVisible();
    const h = (await bar.boundingBox())!.height;
    expect(h).toBeLessThanOrEqual(64);
    const nav = (await bar.locator("nav").boundingBox())!;
    expect(nav.height).toBeLessThanOrEqual(36);
  });

  test("plane flies overhead, clear of the hobbies card", async ({ page }) => {
    await page.goto("/?p=0.2");
    await expect(page.locator('#track[data-w="390"]')).toBeAttached();
    const plane = page.getByTestId("skydive-plane");
    await expect(plane).toBeInViewport();
    const pb = (await plane.boundingBox())!;
    const card = (await page.getByRole("heading", { name: "Off the clock" }).locator("xpath=ancestor::article").boundingBox())!;
    // the plane sits above the card, not beside or under it
    expect(pb.y + pb.height).toBeLessThanOrEqual(card.y + 2);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("reduced motion shows static content", async ({ page }) => {
    await page.goto("/");
    for (const p of visibleProjects()) {
      await expect(page.getByRole("heading", { name: p.title, exact: true })).toBeVisible();
    }
    await expect(page.locator("#track")).toHaveCount(0);
    // hello, hobbies and contact come along in plain form
    await expect(page.getByText(profile.hello)).toBeVisible();
    await expect(page.getByText(hobbies.padel)).toBeVisible();
    await expect(page.getByText(hobbies.skydive)).toBeVisible();
    await expect(page.getByRole("link", { name: profile.email })).toBeVisible();
  });
});

test("/work background stays light in OS dark mode", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/work");
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(bg).toBe("rgb(255, 255, 255)");
});

test("padel ball and plane are focusable and show a focus ring", async ({ page }) => {
  await page.goto("/?p=0.2");
  for (const id of ["padel-ball", "skydive-plane"]) {
    const el = page.getByTestId(id);
    await expect(el).toHaveAttribute("tabindex", "0");
    const ring = el.locator(".w-focus-ring");
    await expect(ring).toHaveCount(1);
    expect(await ring.evaluate((r) => getComputedStyle(r).opacity)).toBe("0");
    await page.keyboard.press("Tab"); // keyboard modality, so :focus-visible applies
    await el.focus();
    await expect(el).toBeFocused();
    await expect.poll(() => ring.evaluate((r) => getComputedStyle(r).opacity)).toBe("1");
  }
});

test("desktop ferry wake is above the bottom edge", async ({ page }) => {
  await page.goto("/?p=0.5");
  const wake = page.getByTestId("ferry-wake");
  await expect(wake).toBeAttached();
  const box = (await wake.boundingBox())!;
  const vh = page.viewportSize()!.height;
  // most of the wake sits on screen
  expect(box.y).toBeLessThan(vh - 20);
  expect(vh - box.y).toBeGreaterThanOrEqual(0.6 * box.height);
});
