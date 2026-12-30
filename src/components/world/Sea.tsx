import type { CSSProperties } from "react";
import "./world.css";
import { MOON, clamp01, rng, r1, useUid } from "./art";

/** Glint rows: closer to the horizon they are thinner, denser and slower. */
const ROWS = [
  { y: 0.02, w: 90, len: 10, h: 1, t: 14, o: 0.5 },
  { y: 0.06, w: 120, len: 14, h: 1, t: 12, o: 0.45 },
  { y: 0.11, w: 150, len: 20, h: 1.4, t: 11, o: 0.4 },
  { y: 0.18, w: 180, len: 26, h: 1.6, t: 10, o: 0.38 },
  { y: 0.27, w: 240, len: 36, h: 2, t: 9, o: 0.34 },
  { y: 0.38, w: 300, len: 48, h: 2.4, t: 8, o: 0.3 },
  { y: 0.52, w: 360, len: 62, h: 3, t: 7, o: 0.28 },
  { y: 0.68, w: 440, len: 80, h: 3.4, t: 6.5, o: 0.26 },
  { y: 0.86, w: 520, len: 96, h: 4, t: 6, o: 0.24 },
];

/**
 * Rows that drift together, each group one composited element. The far rows barely move, so
 * they share one drift (over a distance every row's pattern repeats in); the near rows, where
 * the speed difference shows, drift on their own.
 */
const DRIFTS = [
  { rows: [0, 1, 2, 3], d: 1800, t: 150 },
  { rows: [4, 5], d: 1200, t: 37.5 },
  { rows: [6], d: 360, t: 7 },
  { rows: [7], d: 440, t: 6.5 },
  { rows: [8], d: 520, t: 6 },
];

/** Sun / moon reflection dashes twinkle in two interleaved groups (one opacity animation each),
 *  half a period apart, so one set brightens as the other fades and the column never dims as a whole. */
const SUN_GROUPS = [
  { t: 2.8, delay: 0 },
  { t: 2.8, delay: -1.4 },
];

function dashes(seed: number, w: number, len: number) {
  const rand = rng(seed);
  const n = 3;
  return Array.from({ length: n }, (_, i) => ({
    x: r1((i / n) * w + rand() * (w / n - len)),
    l: r1(len * (0.5 + rand() * 0.6)),
    dy: r1(rand() * 4),
  }));
}

/**
 * The Aegean, filling its parent box. Horizon is the top edge.
 * `sunXVw` adds a shimmering reflection column under the sun; `horizon` tints the far water.
 */
export default function Sea({
  night = 0,
  sunXVw,
  horizon = "#e6f3fc",
  className,
  style,
}: {
  night?: number;
  sunXVw?: number;
  horizon?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const n = clamp01(night);
  const u = useUid();
  const rand = rng(9);
  // reflection: many short dashes, narrow near the horizon, spreading toward the viewer
  const sunCol = Array.from({ length: 46 }, () => {
    const k = Math.pow(rand(), 0.8);
    const spread = 6 + k * 70;
    const g = (rand() + rand() + rand() + rand() - 2) / 1.4;
    return { y: r1(k * 96 + 0.5), w: r1(3 + k * 26 + rand() * 22), dx: r1(g * spread), h: r1(0.5 + k * 1.6), t: r1(1.6 + rand() * 2.6) };
  });
  // the night water used to be drawn over the glints; folding it into their opacity gives the same look
  const rowO = (o: number) => r1(o * (1 - n * 0.6) * (1 - n * 0.82) * 100) / 100;
  const abs: CSSProperties = { position: "absolute", left: 0, top: 0, display: "block" };
  // a 1px-wide column at x, stretched to the sea height (viewBox y: 0..100)
  const column = (x: string, extra?: CSSProperties): CSSProperties => ({ ...abs, left: x, overflow: "visible", ...extra });
  return (
    <div aria-hidden="true" className={className} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style }}>
      <svg width="100%" height="100%" style={abs}>
        <defs>
          <linearGradient id={u("water")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#7fbde0" />
            <stop offset="0.18" stopColor="#4f9ccc" />
            <stop offset="0.55" stopColor="#2b7db4" />
            <stop offset="1" stopColor="#165584" />
          </linearGradient>
          <linearGradient id={u("tint")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={horizon} stopOpacity="0.55" />
            <stop offset="0.25" stopColor={horizon} stopOpacity="0" />
          </linearGradient>
          <linearGradient id={u("nightW")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a2a52" />
            <stop offset="1" stopColor="#06101f" />
          </linearGradient>
          <radialGradient id={u("swell")}>
            <stop offset="0" stopColor="#0d4470" stopOpacity="0.28" />
            <stop offset="1" stopColor="#0d4470" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${u("water")})`} />
        <rect width="100%" height="100%" fill={`url(#${u("tint")})`} />
        {/* large soft swells for depth */}
        <svg width="100%" height="100%" viewBox="0 0 1600 400" preserveAspectRatio="none">
          <ellipse cx="300" cy="260" rx="420" ry="40" fill={`url(#${u("swell")})`} />
          <ellipse cx="1100" cy="330" rx="520" ry="46" fill={`url(#${u("swell")})`} />
          <ellipse cx="800" cy="150" rx="600" ry="22" fill={`url(#${u("swell")})`} />
        </svg>
        {/* horizon line */}
        <rect width="100%" height="1.5" fill="#ffffff" opacity={r1((0.35 - n * 0.2) * 100) / 100} />
        {/* night water */}
        {n > 0 && <rect width="100%" height="100%" fill={`url(#${u("nightW")})`} opacity={r1(n * 0.82 * 100) / 100} />}
      </svg>
      {/* glint rows: each drift group is one element sliding left by a whole number of pattern tiles */}
      {DRIFTS.map((g, k) => {
        const y0 = ROWS[g.rows[0]].y;
        const span = ROWS[g.rows[g.rows.length - 1]].y - y0;
        return (
          <div
            key={k}
            className="w-drift"
            style={{
              position: "absolute",
              left: 0,
              top: `${y0 * 100}%`,
              height: `${span * 100}%`,
              width: `calc(100% + ${g.d}px)`,
              ["--w-d" as string]: `-${g.d}px`,
              ["--w-t" as string]: `${g.t}s`,
            }}
          >
            {g.rows.map((i) => {
              const row = ROWS[i];
              return (
                <svg
                  key={i}
                  width="100%"
                  height="8"
                  style={{ ...abs, top: span ? `${((row.y - y0) / span) * 100}%` : 0 }}
                  opacity={rowO(row.o)}
                >
                  <defs>
                    <pattern id={u(`g${i}`)} width={row.w} height="8" patternUnits="userSpaceOnUse">
                      {dashes(i * 31 + 5, row.w, row.len).map((d, j) => (
                        <rect key={j} x={d.x} y={d.dy} width={d.l} height={row.h} rx={row.h / 2} fill="#ffffff" />
                      ))}
                    </pattern>
                  </defs>
                  <rect width="100%" height="8" fill={`url(#${u(`g${i}`)})`} />
                </svg>
              );
            })}
          </div>
        );
      })}
      {/* sun reflection column */}
      {sunXVw !== undefined && n < 1 && (
        <>
          <svg width="1" height="100%" style={column(`${sunXVw}%`)} viewBox="0 0 1 100" preserveAspectRatio="none">
            <defs>
              <radialGradient id={u("col")}>
                <stop offset="0" stopColor="#fff4d6" stopOpacity="0.45" />
                <stop offset="1" stopColor="#fff4d6" stopOpacity="0" />
              </radialGradient>
            </defs>
            <ellipse cx="0" cy="40" rx="70" ry="60" fill={`url(#${u("col")})`} opacity={r1((1 - n) * 50) / 100} />
          </svg>
          {SUN_GROUPS.map((g, k) => (
            <svg
              key={k}
              className="w-shimmer"
              width="1"
              height="100%"
              viewBox="0 0 1 100"
              preserveAspectRatio="none"
              style={column(`${sunXVw}%`, {
                ["--w-t" as string]: `${g.t}s`,
                animationDelay: `${g.delay}s`,
                ["--w-o1" as string]: String(r1(25 * (1 - n)) / 100),
                ["--w-o2" as string]: String(r1(85 * (1 - n)) / 100),
              })}
            >
              <path d={dashPath(sunCol.filter((_, i) => i % SUN_GROUPS.length === k), (c) => [c.dx - c.w / 2, c.y, c.w, c.h * 0.5])} fill="#fff4d6" />
            </svg>
          ))}
        </>
      )}
      {/* moon reflection */}
      {n > 0 &&
        SUN_GROUPS.map((g, k) => (
          <svg
            key={k}
            className="w-shimmer"
            width="1"
            height="100%"
            viewBox="0 0 1 100"
            preserveAspectRatio="none"
            style={column(`${MOON.xVw}%`, {
              ["--w-t" as string]: `${g.t + 1}s`,
              animationDelay: `${(g.delay * (g.t + 1)) / g.t}s`,
              ["--w-o1" as string]: String(r1(20 * n * 0.8) / 100),
              ["--w-o2" as string]: String(r1(70 * n * 0.8) / 100),
            })}
          >
            <path d={dashPath(sunCol.slice(0, 30).filter((_, i) => i % SUN_GROUPS.length === k), (c) => [c.dx * 0.6 - c.w * 0.3, c.y, c.w * 0.6, c.h * 0.3])} fill="#e8efff" />
          </svg>
        ))}
    </div>
  );
}

type Dash = { y: number; w: number; dx: number; h: number; t: number };
/** Many dashes as one path: plain rectangles (the 0.3 corner radius never showed at this size). */
function dashPath(list: Dash[], box: (d: Dash) => [number, number, number, number]): string {
  return list
    .map((d) => {
      const [x, y, w, h] = box(d).map((v) => Math.round(v * 1000) / 1000);
      return `M${x} ${y}h${w}v${h}h${-w}z`;
    })
    .join("");
}
