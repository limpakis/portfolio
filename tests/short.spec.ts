import { test, expect, type Page } from "@playwright/test";
import { hackathons } from "../src/content";

/** Landscape phones: every station card must fit between the top bar and the bottom edge,
 *  and every link in it must be on screen. */
const SIZES = [
  { width: 844, height: 390 },
  { width: 667, height: 375 },
];

async function goTo(page: Page, f: number) {
  await page.evaluate((frac) => {
    const track = document.getElementById("track")!;
    const max = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.round(frac * max), behavior: "instant" });
  }, f);
  await page.waitForTimeout(300);
}

for (const size of SIZES) {
  test.describe(`landscape ${size.width}x${size.height}`, () => {
    test.use({ viewport: size });

    test("every station card fits the viewport and shows all its links", async ({ page }) => {
      await page.goto("/");
      await expect(page.locator("[data-station][data-short]").first()).toBeAttached();
      const stations = page.locator("[data-station][role=group]:not([aria-label='Padel and skydiving'])");
      // project cards after the first have no label: include every station block with a card
      const all = page.locator("[data-station]:has(article)");
      expect(await all.count()).toBeGreaterThanOrEqual(await stations.count());
      const n = await all.count();
      for (let i = 0; i < n; i++) {
        const st = all.nth(i);
        const f = Number(await st.getAttribute("data-station"));
        await goTo(page, f);
        const box = await st.boundingBox();
        expect(box, `station ${f}`).not.toBeNull();
        expect(box!.y, `station ${f} top`).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height, `station ${f} bottom`).toBeLessThanOrEqual(size.height);
        // nothing hidden behind an internal scroll: the content fits the box
        const overflow = await st.evaluate((el) => el.scrollHeight - el.clientHeight);
        expect(overflow, `station ${f} scrolls`).toBeLessThanOrEqual(1);
        const links = st.locator("a");
        for (let k = 0; k < (await links.count()); k++) {
          await expect(links.nth(k)).toBeVisible();
          await expect(links.nth(k)).toBeInViewport();
        }
        await expect(st.locator("article").last()).toBeInViewport({ ratio: 0.99 });
      }
    });

    test("hackathons card shows Apps4Athens 2.0 and its link", async ({ page }) => {
      await page.goto("/?p=0.66");
      const card = page.getByRole("group", { name: "Hackathons" });
      await expect(card.getByRole("heading", { name: /Apps4Athens 2\.0/ })).toBeInViewport({ ratio: 0.99 });
      const links = card.getByRole("link");
      const total = hackathons.reduce((n, h) => n + h.links.length, 0);
      await expect(links).toHaveCount(total);
      for (let k = 0; k < total; k++) await expect(links.nth(k)).toBeInViewport({ ratio: 0.99 });
    });
  });
}
