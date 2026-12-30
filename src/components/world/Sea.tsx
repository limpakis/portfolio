import type { CSSProperties } from "react";
import "./world.css";
import { MOON, clamp01, rng, r1, useUid } from "./art";

/** Glint rows: closer to the horizon they are thinner, denser and slower. */
const ROWS = [
  { y: 0.02, w: 90, len: 10, h: 1, t: 14, o: 0.5 },
  { y: 0.06, w: 120, len: 14, h: 1, t: 12, o: 0.45 },
  { y: 0.11, w: 150, len: 20, h: 1.4, t: 11, o: 0.4 },
  { y: 0.18, w: 190, len: 26, h: 1.6, t: 10, o: 0.38 },
  { y: 0.27, w: 240, len: 36, h: 2, t: 9, o: 0.34 },
  { y: 0.38, w: 300, len: 48, h: 2.4, t: 8, o: 0.3 },
  { y: 0.52, w: 360, len: 62, h: 3, t: 7, o: 0.28 },
  { y: 0.68, w: 440, len: 80, h: 3.4, t: 6.5, o: 0.26 },
  { y: 0.86, w: 520, len: 96, h: 4, t: 6, o: 0.24 },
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
  return (
    <div aria-hidden="true" className={className} style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", ...style }}>
      <svg width="100%" height="100%" style={{ display: "block" }}>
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
          {ROWS.map((row, i) => (
            <pattern key={i} id={u(`g${i}`)} width={row.w} height="8" patternUnits="userSpaceOnUse">
              {dashes(i * 31 + 5, row.w, row.len).map((d, j) => (
                <rect key={j} x={d.x} y={d.dy} width={d.l} height={row.h} rx={row.h / 2} fill="#ffffff" />
              ))}
            </pattern>
          ))}
          <radialGradient id={u("col")}>
            <stop offset="0" stopColor="#fff4d6" stopOpacity="0.45" />
            <stop offset="1" stopColor="#fff4d6" stopOpacity="0" />
          </radialGradient>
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
        {ROWS.map((row, i) => (
          <g key={i} opacity={r1(row.o * (1 - n * 0.6) * 100) / 100}>
            <g className="w-drift" style={{ ["--w-d" as string]: `-${row.w}px`, ["--w-t" as string]: `${row.t}s` }}>
              <rect x={-row.w} y={`${row.y * 100}%`} width="8000" height="8" fill={`url(#${u(`g${i}`)})`} />
            </g>
          </g>
        ))}
        {/* night water */}
        <rect width="100%" height="100%" fill={`url(#${u("nightW")})`} opacity={r1(n * 0.82 * 100) / 100} />
        {/* sun reflection column */}
        {sunXVw !== undefined && (
          <svg x={`${sunXVw}%`} width="1" height="100%" overflow="visible" viewBox="0 0 1 100" preserveAspectRatio="none">
            <g opacity={r1((1 - n) * 100) / 100}>
              <ellipse cx="0" cy="40" rx="70" ry="60" fill={`url(#${u("col")})`} opacity="0.5" />
              {sunCol.map((s, i) => (
                <rect
                  key={i}
                  className="w-shimmer"
                  style={{ ["--w-t" as string]: `${s.t}s`, ["--w-o1" as string]: "0.25", ["--w-o2" as string]: "0.85" }}
                  x={s.dx - s.w / 2}
                  y={s.y}
                  width={s.w}
                  height={s.h * 0.5}
                  rx="0.3"
                  fill="#fff4d6"
                />
              ))}
            </g>
          </svg>
        )}
        {/* moon reflection */}
        <svg x={`${MOON.xVw}%`} width="1" height="100%" overflow="visible" viewBox="0 0 1 100" preserveAspectRatio="none">
          <g opacity={r1(n * 0.8 * 100) / 100}>
            {sunCol.slice(0, 30).map((s, i) => (
              <rect
                key={i}
                className="w-shimmer"
                style={{ ["--w-t" as string]: `${s.t + 1}s`, ["--w-o1" as string]: "0.2", ["--w-o2" as string]: "0.7" }}
                x={s.dx * 0.6 - s.w * 0.3}
                y={s.y}
                width={s.w * 0.6}
                height={s.h * 0.3}
                fill="#e8efff"
              />
            ))}
          </g>
        </svg>
      </svg>
    </div>
  );
}
