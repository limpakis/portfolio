import type { CSSProperties } from "react";
import "./world.css";
import { C, circlePath, clamp01, gauss, hill, line, mixHex, nightLayer, profile, rectPath, rng, rrectPath, r1, useUid } from "./art";
import { Glow, Grain, HGrad, Shade, VGrad } from "./defs";
import { Cypress, House, Olive, makeHouse, type HouseSpec } from "./parts";

export const ISLAND_MID_W = 4800;
export const ISLAND_MID_H = 420;
const W = ISLAND_MID_W;
const H = ISLAND_MID_H;
const X0 = -120;
const X1 = 2700;

const fade = (x: number) => Math.min(1, Math.max(0, (X1 - x) / 380)) * Math.min(1, Math.max(0, (x - X0) / 60));
/** Main island height above the waterline. */
const islandH = (x: number) =>
  (215 * gauss(x, 880, 430) + 140 * gauss(x, 1540, 320) + 90 * gauss(x, 300, 260) + 60 * gauss(x, 2120, 330) + 22 +
    7 * Math.sin(x / 53) + 4 * Math.sin(x / 21 + 1)) *
  fade(x);
const gy = (x: number) => H - islandH(x);
const ridgeH = (x: number) => (250 * gauss(x, 1250, 420) + 165 * gauss(x, 620, 330) + 6 * Math.sin(x / 41)) * fade(x);

/** Village houses, back-to-front. */
const HOUSES: HouseSpec[] = (() => {
  const rand = rng(2024);
  const list: HouseSpec[] = [];
  const zones: [number, number, number][] = [
    [300, 760, 0.8],
    [1030, 1470, 0.85],
    [1760, 2280, 0.9],
  ];
  for (const [a, b, sc] of zones) {
    let x = a;
    while (x < b) {
      const ground = gy(x);
      const rows = 1 + Math.floor(rand() * 3);
      for (let k = 0; k < rows; k++) {
        const y = ground + 9 + k * (20 + rand() * 12);
        if (y < H - 46) list.push(makeHouse(rand, x + (rand() - 0.5) * 10, y, sc));
      }
      x += 22 + rand() * 24;
    }
  }
  return list.sort((p, q) => p.y - q.y);
})();

const OLIVES = (() => {
  const rand = rng(77);
  const out: { x: number; y: number; s: number }[] = [];
  for (let x = 40; x < 2550; x += 40 + rand() * 70) {
    const inVillage = (x > 290 && x < 780) || (x > 1020 && x < 1480) || (x > 1750 && x < 2300);
    if (inVillage && rand() > 0.3) continue;
    const g = gy(x);
    out.push({ x: r1(x), y: r1(g + 12 + rand() * Math.max(10, (H - 60 - g) * 0.8)), s: r1(0.55 + rand() * 0.4) });
  }
  return out.sort((a, b) => a.y - b.y);
})();

const SCRUB = (() => {
  const rand = rng(5);
  return Array.from({ length: 360 }, () => {
    const x = X0 + rand() * (X1 - X0);
    const g = gy(x);
    return { x: r1(x), y: r1(g + 4 + rand() * (H - g - 30)), r: r1(1.5 + rand() * 3.5), c: rand() > 0.5 ? C.scrub : C.olive };
  }).filter((d) => d.y < H - 26);
})();

const MILLS = [860, 945];
const CHAPEL = { x: 1210 };
const islet = hill(404, 3640, 240, 84, 3);

/** Windmill sails: their own small svg (rotated by the compositor) over the windmill body. */
function WindmillSails({ x, y, tint }: { x: number; y: number; tint: (c: string) => string }) {
  const R = 40;
  return (
    <svg
      data-amb=""
      className="w-spin-el"
      style={{ position: "absolute", left: x - 12 - R, top: y - 48 - R, overflow: "visible", ["--w-t" as string]: "18s" }}
      width={2 * R}
      height={2 * R}
      viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`}
    >
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 45})`}>
          <rect x="-0.7" y="-36" width="1.4" height="36" fill={tint("#9a8a76")} />
          <path d="M0.7 -35 L9 -32 L4 -9 L0.7 -9Z" fill={tint("#fbf8f0")} opacity="0.92" />
          <path d="M4 -9 L9 -32 L7.4 -32.4 L2.8 -9Z" fill={tint("#e0d9cc")} />
        </g>
      ))}
      <circle r="3.2" fill={tint("#5b4a3a")} />
    </svg>
  );
}

function Windmill({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <ellipse cx={x + 2} cy={y} rx="22" ry="3" fill="#2a2418" opacity="0.2" />
      <path d={`M${x - 14} ${y}L${x - 11} ${y - 44}L${x + 11} ${y - 44}L${x + 14} ${y}Z`} fill="#f6f4ee" />
      <path d={`M${x - 14} ${y}L${x - 11} ${y - 44}L${x - 3} ${y - 44}L${x - 4} ${y}Z`} fill="#dcdfe6" />
      <rect x={x - 3} y={y - 14} width="7" height="14" rx="3" fill={C.blue} />
      <rect x={x + 3} y={y - 34} width="5" height="6" fill={C.glass} />
      <path d={`M${x - 13} ${y - 44}Q${x} ${y - 64} ${x + 13} ${y - 44}Z`} fill={C.wood} />
      <path d={`M${x - 13} ${y - 44}Q${x - 4} ${y - 60} ${x} ${y - 58}L${x - 2} ${y - 44}Z`} fill={C.woodDark} opacity="0.6" />
    </g>
  );
}

function Chapel({ x, y, u }: { x: number; y: number; u: (n: string) => string }) {
  return (
    <g>
      <ellipse cx={x + 30} cy={y + 2} rx="44" ry="4" fill="#2a2418" opacity="0.18" />
      <rect x={x - 22} y={y - 34} width="24" height="34" fill={C.whiteShadow} />
      <rect x={x} y={y - 40} width="62" height="40" fill={`url(#${u("wall")})`} />
      <rect x={x - 1} y={y - 42} width="64" height="3" fill="#ffffff" />
      <rect x={x + 21} y={y - 48} width="20" height="8" fill="#f1f1ee" />
      <path d={`M${x + 13} ${y - 48}a18 18 0 0 1 36 0Z`} fill={`url(#${u("dome")})`} />
      <path d={`M${x + 20} ${y - 56}a12 12 0 0 1 9 -7`} stroke="#8cbbe8" strokeWidth="2" fill="none" opacity="0.8" />
      <rect x={x + 30} y={y - 74} width="2" height="10" fill="#f4f1e6" />
      <rect x={x + 27} y={y - 71} width="8" height="2" fill="#f4f1e6" />
      <path d={`M${x + 22} ${y}L${x + 22} ${y - 18}a7 7 0 0 1 14 0L${x + 36} ${y}Z`} fill={C.blue} />
      <circle cx={x + 50} cy={y - 26} r="3.5" fill={C.glass} />
      {/* bell gable */}
      <path d={`M${x - 20} ${y - 34}L${x - 20} ${y - 56}Q${x - 10} ${y - 66} ${x} ${y - 56}L${x} ${y - 34}Z`} fill="#fbfaf6" />
      <path d={`M${x - 15} ${y - 40}L${x - 15} ${y - 52}a5 5 0 0 1 10 0L${x - 5} ${y - 40}Z`} fill="#c9cfd9" />
      <path d={`M${x - 13} ${y - 41}q3 -8 6 0Z`} fill="#b88a3a" />
    </g>
  );
}

function Caique({ x, y, trim, s = 1 }: { x: number; y: number; trim: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="3" rx="40" ry="3" fill="#0d3c63" opacity="0.25" />
      <path d="M-38 -12 L36 -12 Q40 -14 44 -20 Q40 -2 30 2 L-30 2 Q-38 -2 -38 -12Z" fill="#f7f5ef" />
      <path d="M-37 -8 L40 -8 L38 -5 L-36 -5Z" fill={trim} />
      <path d="M-30 2 Q-37 -2 -38 -6 L39 -6 Q36 0 30 2Z" fill="#dfe3e8" opacity="0.6" />
      <rect x="-16" y="-24" width="20" height="12" rx="1.5" fill="#f2efe7" />
      <rect x="-12" y="-21" width="5" height="4" fill={C.glass} />
      <rect x="-4" y="-21" width="5" height="4" fill={C.glass} />
      <rect x="-17" y="-26" width="22" height="2.5" fill={trim} />
    </g>
  );
}

/** A sailboat bobbing at anchor: a small svg of its own, moved by the compositor. */
function Sailboat({ x, y, s = 1, tint }: { x: number; y: number; s?: number; tint: (c: string) => string }) {
  return (
    <div data-amb="" style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "0 0" }}>
      <svg
        className="w-bob"
        style={{ position: "absolute", left: -50, top: -100, overflow: "visible", ["--w-t" as string]: "5s", ["--w-b" as string]: "1.5px" }}
        width="100"
        height="110"
        viewBox="-50 -100 100 110"
      >
        <ellipse cx="0" cy="4" rx="46" ry="3" fill={tint("#0d3c63")} opacity="0.25" />
        <path d="M-40 -6 L44 -6 Q40 2 30 4 L-30 4 Q-38 0 -40 -6Z" fill={tint("#fbfaf6")} />
        <path d="M-40 -6 L44 -6 L43 -3 L-39 -3Z" fill={tint(C.blueDeep)} />
        <rect x="-1.2" y="-96" width="2.4" height="90" fill={tint("#9aa3ad")} />
        <path d="M2 -94 L2 -10 L40 -10Z" fill={tint("#f4f6f8")} />
        <path d="M2 -94 L2 -10 L14 -10Z" fill={tint("#dfe5ec")} />
        <path d="M-3 -80 L-3 -10 L-30 -10Z" fill={tint("#eef1f4")} />
      </svg>
    </div>
  );
}

const SCRUB_PATHS = [C.scrub, C.olive].map((c) => SCRUB.filter((d) => d.c === c).map((d) => circlePath(d.x, d.y, d.r)).join(""));
/** Night window and door glow of every house, as two paths. */
const HOUSE_WINDOWS = HOUSES.flatMap((h) => h.windows.filter((_, i) => h.lit[i]).map((wx) => rectPath(h.x + wx, h.y - h.h + h.h * 0.3, 6, 7))).join("");
const HOUSE_DOORS = HOUSES.filter((h) => h.lit[h.windows.length]).map((h) => rrectPath(h.x + h.door, h.y - 12, 7, 12, 3.5)).join("");
const SAILBOATS = [
  { x: 2980, y: H - 10, s: 0.9 },
  { x: 4300, y: H - 22, s: 0.6 },
];

/** The home island: terraced hills, whitewashed village, chapel, windmills, harbour; open sea with an islet. */
export default function IslandMid({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  const islandPath = profile(gy, X0, X1, 20, H);
  const ridgePath = profile((x) => H - ridgeH(x), X0, X1 - 300, 24, H);
  const isletPath = profile((x) => H - 6 - islet(x), 3400, 3880, 12, H);
  // the sails and boats sit outside the svg (so they animate on the compositor); the night tint
  // the svg applies with its mask is mixed into their colours instead
  const tint = (c: string) => (n > 0 ? mixHex(c, "#16244a", n * 0.72) : c);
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
          <VGrad id={u("ridge")} stops={[[0, "#b7b9b2"], [1, "#c9c4b0"]]} />
          <VGrad id={u("land")} stops={[[0, "#d9be8e"], [0.5, "#cfae7c"], [1, "#b08b5d"]]} />
          <HGrad id={u("landShade")} stops={[[0, "#6b5236", 0.35], [0.3, "#6b5236", 0.05], [0.6, "#6b5236", 0.15], [1, "#6b5236", 0.4]]} />
          <VGrad id={u("rock")} stops={[[0, "#a48b6c"], [1, "#7b6650"]]} />
          <VGrad id={u("wall")} stops={[[0, "#fdfcf8"], [1, "#ebe8e0"]]} />
          <radialGradient id={u("dome")} cx="0.35" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#3f8ad0" />
            <stop offset="1" stopColor="#174c86" />
          </radialGradient>
          <Grain id={u("grain")} seed={3} color="#5a4127" opacity={0.12} />
          <Shade id={u("shade")} />
          <Glow id={u("glow")} color="#ffc56e" />
          <Glow id={u("beam")} color="#fff1c4" />
          <clipPath id={u("clip")}>
            <path d={islandPath} />
          </clipPath>
          <mask id={u("mask")} style={{ maskType: "alpha" }}>
            <use href={`#${u("scene")}`} />
          </mask>
        </defs>

        <g id={u("scene")}>
          <path d={ridgePath} fill={`url(#${u("ridge")})`} />
          <path d={islandPath} fill={`url(#${u("land")})`} />
          <g clipPath={`url(#${u("clip")})`}>
            <path d={islandPath} fill={`url(#${u("grain")})`} />
            <rect x={X0} y="0" width={X1 - X0} height={H} fill={`url(#${u("landShade")})`} />
            {/* dry-stone terraces */}
            {Array.from({ length: 7 }, (_, k) => (
              <g key={k} opacity={r1(0.55 - k * 0.05)}>
                <path d={line((x) => gy(x) + 24 + k * 34 + 4 * Math.sin(x / 90 + k), X0, X1, 40)} stroke="#a7865a" strokeWidth="1.6" fill="none" opacity="0.4" />
                <path d={line((x) => gy(x) + 26 + k * 34 + 4 * Math.sin(x / 90 + k), X0, X1, 40)} stroke="#ead6ad" strokeWidth="1" fill="none" opacity="0.45" />
              </g>
            ))}
            {SCRUB_PATHS.map((d, i) => (
              <path key={i} d={d} fill={i ? C.olive : C.scrub} opacity="0.75" />
            ))}
            {/* rocky shoreline */}
            <path d={profile((x) => H - 30 - 8 * Math.sin(x / 17) - 5 * Math.sin(x / 7.3), X0, X1, 10, H)} fill={`url(#${u("rock")})`} />
            <path d={profile((x) => H - 14 - 4 * Math.sin(x / 11), X0, X1, 10, H)} fill="#6e5a46" opacity="0.6" />
          </g>
          {OLIVES.slice(0, Math.floor(OLIVES.length / 2)).map((o, i) => (
            <Olive key={i} x={o.x} y={o.y} scale={o.s} seed={i} />
          ))}
          {MILLS.map((mx) => (
            <Windmill key={mx} x={mx} y={gy(mx) + 6} />
          ))}
          {HOUSES.map((h, i) => (
            <House key={i} s={h} wall={`url(#${u("wall")})`} />
          ))}
          <Chapel x={CHAPEL.x} y={gy(CHAPEL.x) + 14} u={u} />
          <Cypress x={CHAPEL.x + 78} y={gy(CHAPEL.x + 78) + 16} h={64} seed={2} />
          <Cypress x={CHAPEL.x + 92} y={gy(CHAPEL.x + 92) + 18} h={48} seed={3} />
          <Cypress x={540} y={gy(540) + 30} h={56} seed={4} />
          {OLIVES.slice(Math.floor(OLIVES.length / 2)).map((o, i) => (
            <Olive key={i} x={o.x} y={o.y} scale={o.s} seed={i + 50} />
          ))}
          {/* harbour quay */}
          <rect x="1760" y={H - 30} width="640" height="22" fill="#d8d0c2" />
          <rect x="1760" y={H - 30} width="640" height="4" fill="#efe9de" />
          <rect x="1760" y={H - 12} width="640" height="9" fill="#9c8f7c" />
          <rect x="1760" y={H - 3} width="640" height="3" fill="#0d3c63" opacity="0.3" />
          {[1800, 1920, 2040, 2160, 2280].map((bx) => (
            <rect key={bx} x={bx} y={H - 36} width="6" height="7" rx="2" fill={C.slate} />
          ))}
          <Caique x={1880} y={H - 4} trim={C.blue} s={0.9} />
          <Caique x={2010} y={H - 3} trim="#c0453a" />
          <Caique x={2200} y={H - 4} trim="#e0a03a" s={0.85} />
          {/* islet with lighthouse */}
          <path d={isletPath} fill={`url(#${u("land")})`} />
          <path d={isletPath} fill={`url(#${u("grain")})`} />
          <path d={profile((x) => H - 18 - 5 * Math.sin(x / 9), 3410, 3870, 10, H)} fill={`url(#${u("rock")})`} />
          <g transform={`translate(3660 ${H - 6 - islet(3660) + 6})`}>
            <rect x="-34" y="-20" width="26" height="20" fill="#f6f4ee" />
            <rect x="-40" y="-20" width="6" height="20" fill={C.whiteShadow} />
            <rect x="-26" y="-12" width="6" height="7" fill={C.blue} />
            <path d="M-8 0 L-6 -56 L6 -56 L8 0Z" fill="#fbfaf6" />
            <path d="M-8 0 L-6 -56 L-1 -56 L-2 0Z" fill="#dde1e8" />
            <rect x="-9" y="-60" width="18" height="4" fill={C.slate} />
            <rect x="-5" y="-70" width="10" height="10" fill="#f8e7b0" />
            <path d="M-6 -70 Q0 -79 6 -70Z" fill={C.slate} />
          </g>
          <rect x={X0} y={H - 3} width={X1 - X0 - 120} height="3" fill="#ffffff" opacity="0.55" />
          <rect x="3420" y={H - 3} width="440" height="3" fill="#ffffff" opacity="0.5" />
        </g>

        {/* evening: whole layer sinks into blue */}
        {n > 0 && <rect width={W} height={H} fill="#16244a" mask={`url(#${u("mask")})`} opacity={r1(n * 0.72 * 100) / 100} />}

      </svg>
      {n > 0 && (
        <svg style={nightLayer(r1(n * 100) / 100)} width={W} height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax meet">
          <path d={HOUSE_WINDOWS} fill="#ffd27e" />
          <path d={HOUSE_DOORS} fill="#ffbf66" opacity="0.85" />
          {HOUSES.filter((_, i) => i % 5 === 0).map((h, i) => (
            <circle key={i} cx={h.x + h.w / 2} cy={h.y - h.h / 2} r="26" fill={`url(#${u("glow")})`} opacity="0.35" />
          ))}
          <circle cx="3660" cy={H - islet(3660) - 65} r="60" fill={`url(#${u("beam")})`} />
          <rect x="3655" y={H - islet(3660) - 70} width="10" height="10" fill="#fff3c8" />
          {[1800, 2040, 2280].map((lx) => (
            <circle key={lx} cx={lx} cy={H - 44} r="18" fill={`url(#${u("glow")})`} />
          ))}
        </svg>
      )}
      {MILLS.map((mx) => (
        <WindmillSails key={mx} x={mx} y={gy(mx) + 6} tint={tint} />
      ))}
      {SAILBOATS.map((b) => (
        <Sailboat key={b.x} {...b} tint={tint} />
      ))}
    </div>
  );
}
