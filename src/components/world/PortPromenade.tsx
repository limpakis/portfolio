import type { CSSProperties } from "react";
import { clamp01, nightLayer, r1, rectPath, useUid, WALK_LINE } from "./art";
import { Glow, Grain, VGrad } from "./defs";
import { Bench, Bollard, LampPost, Palm, Pot } from "./parts";

export const PORT_PROMENADE_W = 7000;
export const PORT_PROMENADE_H = 340;
const W = PORT_PROMENADE_W;
const H = PORT_PROMENADE_H;
const Y = H - WALK_LINE;

const LAMPS = [380, 1020, 1660, 2300, 2940, 3580, 4220, 4860, 5500, 6140, 6780];
const BOLLARDS = [180, 560, 840, 1340, 1820, 2120, 2700, 3120, 3400, 3940, 4420, 4680, 5180, 5700, 5980, 6460];
const PALMS = [720, 1960, 3260, 4560, 5840];
const BENCHES = [1140, 2420, 3700, 5000, 6260];

const QUAY_JOINTS = Array.from({ length: Math.ceil(W / 90) }, (_, i) => rectPath(i * 90, Y - 12, 1.5, 14)).join("");

function Kiosk({ x }: { x: number }) {
  return (
    <g>
      <ellipse cx={x + 40} cy={Y + 1} rx="64" ry="5" fill="#2a2418" opacity="0.25" />
      <rect x={x} y={Y - 88} width="80" height="88" fill="#2f6b5e" />
      <rect x={x + 6} y={Y - 74} width="68" height="34" fill="#e9e3d6" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={x + 9 + i * 16} y={Y - 70} width="13" height="26" fill={["#d0614f", "#4f7fb0", "#e3b04f", "#8a5a9a"][i]} opacity="0.85" />
      ))}
      <rect x={x + 6} y={Y - 34} width="68" height="4" fill="#24564b" />
      <path d={`M${x - 10} ${Y - 88}L${x + 90} ${Y - 88}L${x + 96} ${Y - 76}L${x - 16} ${Y - 76}Z`} fill="#e6dccb" />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <rect key={i} x={x - 14 + i * 16} y={Y - 88} width="8" height="12" fill="#c95b4a" opacity="0.85" />
      ))}
      <rect x={x - 4} y={Y - 98} width="88" height="10" fill="#24564b" />
      <rect x={x + 2} y={Y - 30} width="76" height="30" fill="#2a5f53" />
    </g>
  );
}

/** Foreground city promenade at the port: granite edge, bollards, lamps, palms, benches, kiosk. */
export default function PortPromenade({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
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
          <VGrad id={u("pave")} stops={[[0, "#d8d2c8"], [0.5, "#cbc3b7"], [1, "#b2a99b"]]} />
          <VGrad id={u("edge")} stops={[[0, "#ebe6dd"], [1, "#bdb5a8"]]} />
          <VGrad id={u("depth")} stops={[[0, "#2a2418", 0], [1, "#2a2418", 0.3]]} />
          <pattern id={u("slabs")} width="120" height="44" patternUnits="userSpaceOnUse">
            <rect width="120" height="44" fill="#ece7de" opacity="0.6" />
            <rect x="1" y="1" width="58" height="20" rx="1.5" fill="#cfc8bc" />
            <rect x="61" y="1" width="58" height="20" rx="1.5" fill="#c6beb1" />
            <rect x="-29" y="23" width="58" height="20" rx="1.5" fill="#c2baac" />
            <rect x="31" y="23" width="58" height="20" rx="1.5" fill="#d1cabe" />
            <rect x="91" y="23" width="58" height="20" rx="1.5" fill="#c2baac" />
          </pattern>
          <pattern id={u("band")} width="40" height="14" patternUnits="userSpaceOnUse">
            <rect width="40" height="14" fill="#9d9488" />
            <rect x="1" y="1" width="18" height="12" rx="1" fill="#8b8276" />
            <rect x="21" y="1" width="18" height="12" rx="1" fill="#958c80" />
          </pattern>
          <Grain id={u("grain")} seed={88} color="#2d2a26" opacity={0.12} />
          <Glow id={u("lamp")} color="#ffcf7e" />
          <radialGradient id={u("pool")}>
            <stop offset="0" stopColor="#ffd590" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffd590" stopOpacity="0" />
          </radialGradient>
          <mask id={u("mask")} style={{ maskType: "alpha" }}>
            <use href={`#${u("scene")}`} />
          </mask>
        </defs>
        <g id={u("scene")}>
          {/* granite quay edge against the water */}
          <rect x="0" y={Y - 12} width={W} height="14" fill={`url(#${u("edge")})`} />
          <rect x="0" y={Y - 12} width={W} height="2" fill="#f6f2ea" />
          <path d={QUAY_JOINTS} fill="#a69e92" opacity="0.6" />
          {PALMS.map((x, i) => (
            <Palm key={x} x={x} y={Y} h={200 + (i % 2) * 24} seed={i} />
          ))}
          <Kiosk x={2580} />
          {BENCHES.map((x) => (
            <Bench key={x} x={x} y={Y} w={84} />
          ))}
          {[1560, 2880, 4140, 5420].map((x, i) => (
            <g key={x}>
              <Pot x={x} y={Y} s={1.3} flower={i % 2 ? "#e0608f" : "#f0f0ea"} seed={i + 10} />
            </g>
          ))}
          {BOLLARDS.map((x) => (
            <Bollard key={x} x={x} y={Y - 2} />
          ))}
          {LAMPS.map((x) => (
            <LampPost key={x} x={x} y={Y} h={140} style="port" />
          ))}
          {/* paving */}
          <rect x="0" y={Y} width={W} height={H - Y} fill={`url(#${u("pave")})`} />
          <rect x="0" y={Y + 4} width={W} height="40" fill={`url(#${u("slabs")})`} />
          <rect x="0" y={Y + 46} width={W} height="14" fill={`url(#${u("band")})`} opacity="0.85" />
          <rect x="0" y={Y + 62} width={W} height={H - Y - 62} fill={`url(#${u("slabs")})`} />
          <rect x="0" y={Y} width={W} height={H - Y} fill={`url(#${u("grain")})`} />
          <rect x="0" y={Y} width={W} height="4" fill="#e6e0d5" />
          <rect x="0" y={Y} width={W} height={H - Y} fill={`url(#${u("depth")})`} />
        </g>
        {n > 0 && <rect width={W} height={H} fill="#16244a" mask={`url(#${u("mask")})`} opacity={r1(n * 0.6 * 100) / 100} />}
      </svg>
      {n > 0 && (
        <svg
          style={nightLayer(r1(n * 100) / 100)}
          width={W}
          height={H}
          viewBox={`0 0 ${W} ${H}`}
          preserveAspectRatio="xMinYMax meet"
        >
          {LAMPS.map((x) => (
            <g key={x}>
              <ellipse cx={x} cy={Y + 34} rx="150" ry="40" fill={`url(#${u("pool")})`} />
              <circle cx={x} cy={Y - 143} r="60" fill={`url(#${u("lamp")})`} />
              <path d={`M${x - 8} ${Y - 133}L${x + 8} ${Y - 133}L${x + 5.5} ${Y - 153}L${x - 5.5} ${Y - 153}Z`} fill="#fff1cc" />
            </g>
          ))}
          <rect x="2586" y={Y - 74} width="68" height="34" fill="#ffe2a4" opacity="0.85" />
          <circle cx="2620" cy={Y - 56} r="70" fill={`url(#${u("lamp")})`} opacity="0.5" />
        </svg>
      )}
    </div>
  );
}
