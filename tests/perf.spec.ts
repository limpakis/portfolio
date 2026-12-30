import { test, expect, type Page } from "@playwright/test";

/**
 * Scroll performance guards. Every ambient animation used to run all the time inside the huge
 * layer svgs and repainted them each frame; now off-screen motion pauses and what runs is on
 * small composited elements. These tests keep it that way.
 */

const MAX_RUNNING = 30;

/** The server markup has every animation running; the client measures the stage, then pauses what is off screen. */
async function hydrated(page: Page) {
  await expect(page.locator('#track[data-w="1440"]')).toBeAttached();
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

/** Running animations, and how many of them sit inside an svg wider than the viewport. */
function sample(page: Page) {
  return page.evaluate(() => {
    const running = document.getAnimations().filter((a) => a.playState === "running");
    const inWideSvg = running.filter((a) => {
      const t = (a.effect as KeyframeEffect | null)?.target;
      if (!(t instanceof SVGElement) || !t.ownerSVGElement) return false; // outer <svg> boxes are fine
      let top: SVGSVGElement = t.ownerSVGElement;
      while (top.ownerSVGElement) top = top.ownerSVGElement;
      return top.getBoundingClientRect().width > window.innerWidth;
    });
    return { running: running.length, inWideSvg: inWideSvg.length };
  });
}

test.describe("journey scroll performance", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("at most 30 animations run while scrolling through the journey", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const max = await page.evaluate(() => document.getElementById("track")!.offsetHeight - window.innerHeight);
    await page.mouse.move(720, 450);
    const seen: string[] = [];
    // wheel through the whole walk; the hero's walk cycle is running while we sample
    for (let y = 0; y <= max; y += 300) {
      await page.mouse.wheel(0, 300);
      await page.waitForTimeout(80);
      const p = (await page.evaluate(() => window.scrollY)) / max;
      const { running, inWideSvg } = await sample(page);
      seen.push(`p=${p.toFixed(2)}:${running}`);
      expect(running, `running animations at p=${p.toFixed(2)} (${seen.join(" ")})`).toBeLessThanOrEqual(MAX_RUNNING);
      expect(inWideSvg, `animations inside a layer svg wider than the viewport at p=${p.toFixed(2)}`).toBe(0);
    }
    expect(await page.evaluate(() => window.scrollY / (document.getElementById("track")!.offsetHeight - window.innerHeight))).toBeGreaterThan(0.99);
  });

  for (const p of [0, 0.2, 0.5, 0.6, 0.82, 0.97]) {
    test(`at most 30 animations run at p=${p}`, async ({ page }) => {
      await page.goto(`/?p=${p}`);
      await hydrated(page);
      await page.waitForTimeout(800); // let the night fade-in transitions of a deep link settle
      // a small scroll so the walk cycle runs too
      await page.mouse.move(720, 450);
      await page.mouse.wheel(0, 40);
      await page.waitForTimeout(60);
      const { running, inWideSvg } = await sample(page);
      expect(running).toBeLessThanOrEqual(MAX_RUNNING);
      expect(inWideSvg).toBe(0);
    });
  }
});
