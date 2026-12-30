import { WALK_LINE } from "@/components/world/art";

/** Shared stage geometry for Journey and its stations. */

/** Hero's fixed screen position as a fraction of the viewport width. */
export const HERO_X = 0.22;
/** Feet line, px above the bottom edge: a little in front of the paving's back edge. */
export const FEET = WALK_LINE - 12;
/** Below this viewport width cards are centred on screen instead of sitting right of the hero. */
export const NARROW = 640;
/** Widest a card may be on a narrow screen, so it reads as a card over the scene, not a page. */
export const NARROW_CARD_MAX = 340;

/** Viewports shorter than this (landscape phones) get compact station cards: they sit just
 *  under the top bar, use tighter type, and never grow past the bottom edge. */
export const SHORT = 500;
/** Compact station cards start this far from the top: just under the top bar. */
export const SHORT_TOP = 64;

export type Layout = { W: number; H: number; world: number };

/** World x of a station (fraction of the journey): it sits just right of the hero when p = f. */
export const stationX = (f: number, lay: Layout) => f * lay.world + HERO_X * lay.W + 70;

/** Left edge and width of a card for a station at fraction f.
 *  Narrow screens: one width for every card (at most NARROW_CARD_MAX, 16px gutters), centred when p = f. */
export function cardBox(f: number, lay: Layout, maxW: number): { left: number; width: number } {
  if (lay.W < NARROW) {
    const width = Math.min(NARROW_CARD_MAX, lay.W - 32);
    return { left: f * lay.world + (lay.W - width) / 2, width };
  }
  return { left: stationX(f, lay), width: Math.min(maxW, lay.W - HERO_X * lay.W - 90) };
}
