import type { CSSProperties } from "react";
import { MOON, circlePath, clamp01, mixHex, rng, r1, useUid } from "./art";
import { Glow } from "./defs";

const DAY = { top: "#78beeb", bottom: "#e6f3fc" };
const NIGHT = { top: "#0e1a33", bottom: "#2b3a66" };

const STARS = (() => {
  const rand = rng(42);
  return Array.from({ length: 140 }, () => ({
    x: r1(rand() * 1600),
    y: r1(Math.pow(rand(), 1.6) * 560),
    r: r1(0.5 + Math.pow(rand(), 3) * 1.6),
    o: r1(0.35 + rand() * 0.65),
  }));
})();

/** Stars as a few paths, one per brightness step of 0.1 (fill-opacity), instead of 140 circles. */
const STAR_BANDS = [...new Set(STARS.map((st) => Math.round(st.o * 10)))].map((k) => ({
  o: k / 10,
  d: STARS.filter((st) => Math.round(st.o * 10) === k).map((st) => circlePath(st.x, st.y, st.r)).join(""),
}));

const SVG_BOX: CSSProperties = { position: "absolute", left: 0, top: 0, display: "block" };

type Cloud = { x: number; y: number; s: number; o: number };
const CLOUDS: Cloud[] = [
  { x: 180, y: 150, s: 1.1, o: 0.9 },
  { x: 760, y: 90, s: 0.7, o: 0.75 },
  { x: 1180, y: 210, s: 1.35, o: 0.85 },
  { x: 1480, y: 120, s: 0.6, o: 0.7 },
];

/** Full-viewport sky: gradient, soft cirrus/cumulus, stars and moon at night. */
export default function Sky({
  night = 0,
  top,
  bottom,
  className,
  style,
}: {
  night?: number;
  top?: string;
  bottom?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const n = clamp01(night);
  const u = useUid();
  const t = top ?? mixHex(DAY.top, NIGHT.top, n);
  const b = bottom ?? mixHex(DAY.bottom, NIGHT.bottom, n);
  const stars = r1(Math.max(0, (n - 0.25) / 0.75) * 100) / 100;
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        overflow: "hidden",
        background: `linear-gradient(to bottom, ${t} 0%, ${mixHex(t, b, 0.55)} 55%, ${b} 100%)`,
        ...style,
      }}
    >
      {/* Each fading part is its own svg with CSS opacity: opacity groups nested inside one svg
          that sits over the composited sky gradients split it into many compositor layers. */}
      <svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={SVG_BOX}>
        <defs>
          <radialGradient id={u("puff")}>
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={u("puffShade")}>
            <stop offset="0" stopColor="#c9d6e6" stopOpacity="0.7" />
            <stop offset="1" stopColor="#c9d6e6" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={u("haze")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* horizon haze */}
        {n < 1 && <rect x="0" y="560" width="1600" height="340" fill={`url(#${u("haze")})`} opacity={r1((1 - n) * 0.8 * 100) / 100} />}
      </svg>

      {/* clouds: overlapping soft puffs with a cool underside */}
      <svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ ...SVG_BOX, opacity: r1((1 - n * 0.75) * 100) / 100 }}>
        {CLOUDS.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} opacity={c.o}>
            <ellipse cx="0" cy="18" rx="190" ry="26" fill={`url(#${u("puffShade")})`} />
            <ellipse cx="-70" cy="4" rx="90" ry="34" fill={`url(#${u("puff")})`} />
            <ellipse cx="10" cy="-12" rx="110" ry="46" fill={`url(#${u("puff")})`} />
            <ellipse cx="96" cy="2" rx="88" ry="32" fill={`url(#${u("puff")})`} />
            <ellipse cx="20" cy="14" rx="170" ry="22" fill={`url(#${u("puff")})`} />
          </g>
        ))}
        {/* thin high streaks */}
        <g opacity="0.45">
          <ellipse cx="520" cy="250" rx="240" ry="7" fill={`url(#${u("puff")})`} />
          <ellipse cx="620" cy="264" rx="150" ry="5" fill={`url(#${u("puff")})`} />
          <ellipse cx="1020" cy="330" rx="280" ry="8" fill={`url(#${u("puff")})`} />
        </g>
      </svg>

      {/* stars and moon: only drawn at night */}
      {stars > 0 && (
        <svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ ...SVG_BOX, opacity: stars }}>
          {STAR_BANDS.map((b) => (
            <path key={b.o} d={b.d} fill="#fdfbf0" fillOpacity={b.o} />
          ))}
        </svg>
      )}
      {n > 0 && (
        <svg width="100%" height="100%" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" style={{ ...SVG_BOX, opacity: r1(n * 100) / 100 }}>
          <defs>
            <Glow id={u("moonGlow")} color="#dfe8ff" core={0.55} />
            <radialGradient id={u("moon")} cx="0.38" cy="0.35" r="0.75">
              <stop offset="0" stopColor="#fffdf4" />
              <stop offset="1" stopColor="#e3e2d6" />
            </radialGradient>
          </defs>
          <g transform={`translate(${MOON.xVw * 16} ${MOON.yVh * 9})`}>
            <circle r="120" fill={`url(#${u("moonGlow")})`} />
            <circle r="26" fill={`url(#${u("moon")})`} />
            <circle cx="-8" cy="-6" r="5" fill="#d6d4c6" opacity="0.6" />
            <circle cx="9" cy="7" r="7" fill="#d6d4c6" opacity="0.45" />
            <circle cx="6" cy="-12" r="3" fill="#d6d4c6" opacity="0.5" />
          </g>
        </svg>
      )}
    </div>
  );
}
