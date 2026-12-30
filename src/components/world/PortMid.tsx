import type { CSSProperties } from "react";
import { C, clamp01, nightLayer, r1, rng, useUid } from "./art";
import { Glow, Grain, VGrad } from "./defs";
import { FERRY_WATERLINE, FerryBody, FerryLights } from "./Ferry";

export const PORT_MID_W = 5200;
export const PORT_MID_H = 340;
const W = PORT_MID_W;
const H = PORT_MID_H;
const QUAY = H - 20;

const SHIPS = [
  { k: "a", x: 140, s: 0.62, band: "#1d4f86", stripe: "#2f79c0" },
  { k: "b", x: 820, s: 0.54, band: "#8e2b2b", stripe: "#cf4a3c" },
  { k: "c", x: 1640, s: 0.68, band: "#1f4f5a", stripe: "#3b8f86" },
];

const YACHTS = (() => {
  const rand = rng(51);
  return Array.from({ length: 16 }, (_, i) => ({ x: 2620 + i * 50 + rand() * 20, h: 70 + rand() * 50, w: 34 + rand() * 18 }));
})();

const RUBBLE = (() => {
  const rand = rng(61);
  const out: { x: number; y: number; w: number; h: number; c: string }[] = [];
  for (let row = 0; row < 3; row++) {
    for (let x = 3550 + row * 6; x < 4985; x += 7 + rand() * 12) {
      out.push({
        x: r1(x),
        y: r1(H - 4 - row * 7 - rand() * 4),
        w: r1(12 + rand() * 16),
        h: r1(6 + rand() * 6),
        c: ["#9d958c", "#aaa298", "#8e877f", "#b5ada2", "#a19a90"][Math.floor(rand() * 5)],
      });
    }
  }
  return out.sort((p, q) => p.y - q.y);
})();

/** Breakwater rubble as one path per stone colour plus one for the light edges (was ~1000 nodes). */
const RUBBLE_COLORS = ["#9d958c", "#aaa298", "#8e877f", "#b5ada2", "#a19a90"];
const RUBBLE_FILLS = RUBBLE_COLORS.map((c) =>
  RUBBLE.filter((r) => r.c === c)
    .map((r) => `M${r.x} ${r1(r.y + r.h * 0.5)}Q${r1(r.x + 1)} ${r1(r.y - r.h * 0.4)} ${r1(r.x + r.w * 0.45)} ${r1(r.y - r.h * 0.5)}Q${r1(r.x + r.w)} ${r1(r.y - r.h * 0.4)} ${r1(r.x + r.w)} ${r1(r.y + r.h * 0.5)}Z`)
    .join(""),
);
const RUBBLE_LIGHT = RUBBLE.map(
  (r) => `M${r1(r.x + r.w * 0.2)} ${r1(r.y - r.h * 0.25)}Q${r1(r.x + r.w * 0.45)} ${r1(r.y - r.h * 0.5)} ${r1(r.x + r.w * 0.75)} ${r1(r.y - r.h * 0.3)}`,
).join("");

function Terminal({ x, w, u }: { x: number; w: number; u: (n: string) => string }) {
  return (
    <g>
      <rect x={x} y={QUAY - 54} width={w} height="54" fill={`url(#${u("bldg")})`} />
      <rect x={x} y={QUAY - 44} width={w} height="22" fill={`url(#${u("glass")})`} />
      {Array.from({ length: Math.floor(w / 18) }, (_, i) => (
        <rect key={i} x={x + i * 18} y={QUAY - 44} width="2" height="22" fill="#e9e4df" opacity="0.7" />
      ))}
      <path d={`M${x - 16} ${QUAY - 56}L${x + w + 16} ${QUAY - 56}L${x + w + 8} ${QUAY - 62}L${x - 8} ${QUAY - 62}Z`} fill="#f1ece6" />
      <rect x={x - 16} y={QUAY - 56} width={w + 32} height="3" fill="#b9aeb0" opacity="0.6" />
    </g>
  );
}

/** Harbour across the basin: moored ferries, terminal, marina masts, breakwater and lighthouse. */
export default function PortMid({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  return (
    <div aria-hidden="true" className={className} style={{ position: "relative", width: W, height: H, pointerEvents: "none", ...style }}>
      <svg
        style={{ display: "block" }}
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMinYMax meet"
      >
        <defs>
          <VGrad id={u("quay")} stops={[[0, "#e2d6cc"], [1, "#b7aaa4"]]} />
          <VGrad id={u("bldg")} stops={[[0, "#efe4da"], [1, "#d6c8c0"]]} />
          <VGrad id={u("glass")} stops={[[0, "#6d7f9c"], [1, "#4a5b78"]]} />
          <VGrad id={u("bw")} stops={[[0, "#c9c1b8"], [1, "#a39b92"]]} />
          <VGrad id={u("reflect")} stops={[[0, "#0b2a4a", 0.35], [1, "#0b2a4a", 0]]} />
          <Grain id={u("grain")} seed={71} color="#3a3030" opacity={0.1} />
          <Glow id={u("glow")} color="#ffc878" />
          <Glow id={u("green")} color="#5dff9a" />
          <mask id={u("mask")} style={{ maskType: "alpha" }}>
            <use href={`#${u("scene")}`} />
          </mask>
        </defs>
        <g id={u("scene")}>
          {/* far quay with terminals */}
          <Terminal x={260} w={420} u={u} />
          <Terminal x={1240} w={300} u={u} />
          <rect x="1980" y={QUAY - 36} width="220" height="36" fill="#d9cbc1" />
          <rect x="1980" y={QUAY - 36} width="220" height="3" fill="#efe6dd" />
          <rect x="0" y={QUAY} width="3560" height="14" fill={`url(#${u("quay")})`} />
          <rect x="0" y={QUAY} width="3560" height="2" fill="#f3ece4" />
          {/* marina masts */}
          {YACHTS.map((y, i) => (
            <g key={i}>
              <rect x={y.x + y.w * 0.45} y={QUAY + 6 - y.h} width="1.4" height={y.h} fill="#d9dbe2" />
              <path d={`M${y.x} ${QUAY + 6}L${y.x + y.w} ${QUAY + 6}Q${y.x + y.w + 2} ${QUAY + 12} ${y.x + y.w - 6} ${QUAY + 16}L${y.x + 4} ${QUAY + 16}Z`} fill="#f6f4f1" />
              <rect x={y.x + 2} y={QUAY + 9} width={y.w - 4} height="1.5" fill={i % 3 ? "#4b6a92" : "#a0463e"} />
            </g>
          ))}
          {/* moored ferries */}
          {SHIPS.map((s) => (
            <g key={s.k} transform={`translate(${s.x} ${r1(H - 6 - FERRY_WATERLINE * s.s)}) scale(${s.s})`}>
              <FerryBody u={u} k={s.k} band={s.band} stripe={s.stripe} />
            </g>
          ))}
          {SHIPS.map((s) => (
            <rect key={s.k} x={s.x + 10} y={H - 6} width={820 * s.s} height="6" fill={`url(#${u("reflect")})`} />
          ))}
          {/* tug */}
          <g transform={`translate(2380 ${H - 8})`}>
            <path d="M-46 -14 L46 -14 Q50 -10 44 0 L-40 0 Q-48 -6 -46 -14Z" fill="#2e3440" />
            <rect x="-46" y="-14" width="92" height="4" fill="#c2443a" />
            <rect x="-20" y="-32" width="36" height="18" fill="#f2ece4" />
            <rect x="-14" y="-28" width="24" height="5" fill={C.glass} />
            <rect x="-6" y="-46" width="10" height="14" fill="#c2443a" />
            <rect x="-6" y="-46" width="10" height="3" fill="#2e3440" />
          </g>
          {/* breakwater */}
          <path d={`M3540 ${H}L3560 ${H - 26}L4960 ${H - 26}L4990 ${H}Z`} fill={`url(#${u("bw")})`} />
          <rect x="3560" y={H - 30} width="1400" height="5" fill="#ddd6cd" />
          {RUBBLE_FILLS.map((d, k) => (
            <path key={k} d={d} fill={RUBBLE_COLORS[k]} />
          ))}
          <path d={RUBBLE_LIGHT} stroke="#d6cfc4" strokeWidth="1.2" fill="none" opacity="0.6" />
          <path d={`M3540 ${H}L3560 ${H - 26}L4960 ${H - 26}L4990 ${H}Z`} fill={`url(#${u("grain")})`} />
          <rect x="3540" y={H - 2} width="1450" height="2" fill="#ffffff" opacity="0.55" />
          {/* lighthouse at the breakwater head */}
          <g transform={`translate(4920 ${H - 30})`}>
            <ellipse cx="0" cy="0" rx="22" ry="3" fill="#2a2418" opacity="0.25" />
            <path d="M-12 0 L-8 -92 L8 -92 L12 0Z" fill="#fbfaf6" />
            <path d="M-12 0 L-8 -92 L-2 -92 L-3 0Z" fill="#d9dde4" />
            <path d="M-11 -20 L11 -20 L10.5 -34 L-10.5 -34Z" fill="#3f8f6a" />
            <path d="M-9.6 -56 L9.6 -56 L9.2 -68 L-9.2 -68Z" fill="#3f8f6a" />
            <rect x="-13" y="-96" width="26" height="4" fill={C.slate} />
            <rect x="-7" y="-110" width="14" height="14" fill="#d9f2e2" />
            <path d="M-9 -110 Q0 -122 9 -110Z" fill="#2f7a58" />
            <rect x="-1" y="-126" width="2" height="8" fill={C.slate} />
            <rect x="-3" y="-8" width="6" height="8" fill={C.slate} />
          </g>
          {/* quay lamps */}
          {[100, 760, 1180, 1560, 2260, 2600, 3200].map((x) => (
            <g key={x}>
              <rect x={x} y={QUAY - 34} width="2" height="34" fill="#4d5566" />
              <rect x={x - 4} y={QUAY - 37} width="10" height="3" fill="#4d5566" />
            </g>
          ))}
        </g>
        {n > 0 && <rect width={W} height={H} fill="#1a2348" mask={`url(#${u("mask")})`} opacity={r1(n * 0.7 * 100) / 100} />}
      </svg>
      {n > 0 && (
        <svg
          style={nightLayer(r1(n * 100) / 100)}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMinYMax meet"
        >
          {SHIPS.map((s) => (
            <g key={s.k} transform={`translate(${s.x} ${r1(H - 6 - FERRY_WATERLINE * s.s)}) scale(${s.s})`}>
              <FerryLights u={u} k={s.k} />
            </g>
          ))}
          {[100, 760, 1180, 1560, 2260, 2600, 3200].map((x) => (
            <g key={x}>
              <circle cx={x + 1} cy={QUAY - 36} r="22" fill={`url(#${u("glow")})`} />
              <rect x={x - 3} y={QUAY - 37} width="8" height="2.5" fill="#fff0c8" />
              <rect x={x - 10} y={QUAY + 16} width="22" height="1.5" fill="#ffd38a" opacity="0.6" />
              <rect x={x - 6} y={QUAY + 22} width="14" height="1.5" fill="#ffd38a" opacity="0.4" />
            </g>
          ))}
          <rect x="260" y={QUAY - 44} width="420" height="22" fill="#ffd894" opacity="0.75" />
          <rect x="1240" y={QUAY - 44} width="300" height="22" fill="#ffd894" opacity="0.75" />
          <circle cx="4920" cy={H - 133} r="70" fill={`url(#${u("green")})`} />
          <rect x="4913" y={H - 140} width="14" height="14" fill="#c9ffd9" />
        </svg>
      )}
    </div>
  );
}
