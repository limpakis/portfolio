import type { CSSProperties } from "react";
import { useId } from "react";

/** Shared palette for the world illustrations. */
export const C = {
  sandLight: "#f3e7cf",
  sand: "#e4cfa6",
  sandDark: "#c9a979",
  ochre: "#b68d5c",
  rock: "#a3896b",
  rockDark: "#7d6750",
  white: "#fbfaf6",
  whiteShade: "#e6e5e3",
  whiteShadow: "#cdd2dc",
  blue: "#1f5f9e",
  blueLight: "#3a80c2",
  blueDeep: "#173f6b",
  bougain: "#d23a7f",
  bougainDark: "#a5265f",
  bougainLight: "#ee6fa8",
  leaf: "#5f7a3e",
  olive: "#8a9663",
  oliveDark: "#626f45",
  cypress: "#40563a",
  scrub: "#a3a56c",
  terracotta: "#c4683f",
  wood: "#8b6646",
  woodDark: "#6b4c33",
  slate: "#3b4656",
  glass: "#2e4d6c",
  lamp: "#ffd58a",
  lampWarm: "#ffb85c",
} as const;

/** Small deterministic PRNG so server and client render the same art. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const r1 = (n: number) => Math.round(n * 10) / 10;

export const clamp01 = (n: number | undefined) =>
  n === undefined || Number.isNaN(n) ? 0 : Math.min(1, Math.max(0, n));

export function mixHex(a: string, b: string, t: number): string {
  const k = clamp01(t);
  let out = "#";
  for (let i = 1; i < 7; i += 2) {
    const x = parseInt(a.slice(i, i + 2), 16);
    const y = parseInt(b.slice(i, i + 2), 16);
    out += Math.round(x + (y - x) * k)
      .toString(16)
      .padStart(2, "0");
  }
  return out;
}

/** Unique, url()-safe id factory per component instance. */
export function useUid(): (name: string) => string {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (name: string) => `w${id}-${name}`;
}

/** Catmull-Rom spline through points, as cubic bezier path commands (no leading M). */
export function spline(pts: [number, number][]): string {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${r1(c1x)} ${r1(c1y)} ${r1(c2x)} ${r1(c2y)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}

/** Closed silhouette: smooth top edge y=f(x) sampled from x0..x1, closed down to baseY. */
export function profile(f: (x: number) => number, x0: number, x1: number, step: number, baseY: number): string {
  const pts: [number, number][] = [];
  for (let x = x0; x < x1; x += step) pts.push([x, f(x)]);
  pts.push([x1, f(x1)]);
  return `M${r1(x0)} ${baseY}L${r1(pts[0][0])} ${r1(pts[0][1])}${spline(pts)}L${r1(x1)} ${baseY}Z`;
}

/** Same as profile() but only the open top line (for contour strokes). */
export function line(f: (x: number) => number, x0: number, x1: number, step: number): string {
  const pts: [number, number][] = [];
  for (let x = x0; x < x1; x += step) pts.push([x, f(x)]);
  pts.push([x1, f(x1)]);
  return `M${r1(pts[0][0])} ${r1(pts[0][1])}${spline(pts)}`;
}

export const gauss = (x: number, c: number, w: number) => Math.exp(-(((x - c) / w) ** 2));

/** Where the moon sits in the night sky (used by Sky and the sea reflection). */
export const MOON = { xVw: 22, yVh: 15 } as const;

/** Walking surface of foreground layers, in px from the layer's bottom edge. */
export const WALK_LINE = 90;

/** Smooth random hill height function, normalised so the peak is ~h. Zero outside c±w. */
export function hill(seed: number, c: number, w: number, h: number, bumps = 4): (x: number) => number {
  const rand = rng(seed);
  const bs = Array.from({ length: bumps }, (_, i) => ({
    c: c + (rand() - 0.5) * w * (i === 0 ? 0.4 : 1.1),
    w: w * (i === 0 ? 0.45 : 0.14 + rand() * 0.26),
    a: i === 0 ? 1 : 0.25 + rand() * 0.6,
  }));
  const raw = (x: number) => {
    const edge = 1 - ((x - c) / w) ** 2;
    if (edge <= 0) return 0;
    return Math.sqrt(edge) * bs.reduce((s, b) => s + b.a * gauss(x, b.c, b.w), 0);
  };
  let max = 0;
  for (let x = c - w; x <= c + w; x += w / 40) max = Math.max(max, raw(x));
  return (x: number) => (h * raw(x)) / (max || 1);
}

const q2 = (n: number) => Math.round(n * 100) / 100;

/** Rectangle as path commands, so many same-coloured rects can share one <path>. */
export function rectPath(x: number, y: number, w: number, h: number): string {
  return `M${q2(x)} ${q2(y)}h${q2(w)}v${q2(h)}h${q2(-w)}z`;
}

/** Rounded rectangle (corner radius r, clamped like svg's rx/ry) as path commands. */
export function rrectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rx = Math.min(r, w / 2);
  const ry = Math.min(r, h / 2);
  if (rx <= 0 || ry <= 0) return rectPath(x, y, w, h);
  const a = (dx: number, dy: number) => `a${q2(rx)} ${q2(ry)} 0 0 1 ${q2(dx)} ${q2(dy)}`;
  return (
    `M${q2(x + rx)} ${q2(y)}h${q2(w - 2 * rx)}${a(rx, ry)}v${q2(h - 2 * ry)}${a(-rx, ry)}` +
    `h${q2(2 * rx - w)}${a(-rx, -ry)}v${q2(2 * ry - h)}${a(rx, -ry)}z`
  );
}

/** Circle as path commands (two arcs). */
export function circlePath(cx: number, cy: number, r: number): string {
  return `M${q2(cx - r)} ${q2(cy)}a${q2(r)} ${q2(r)} 0 1 0 ${q2(2 * r)} 0a${q2(r)} ${q2(r)} 0 1 0 ${q2(-2 * r)} 0z`;
}

/**
 * Style for a night overlay svg (window lights, lamp glows) stacked exactly over a layer's base
 * svg. Its fade is CSS opacity on the svg box: an opacity group inside the big svg made the
 * compositor split the layer into many small layers.
 */
export const nightLayer = (opacity: number): CSSProperties => ({ position: "absolute", left: 0, top: 0, display: "block", opacity });
