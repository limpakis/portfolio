import type { CSSProperties } from "react";
import { C, clamp01, nightLayer, r1, rng, useUid, WALK_LINE } from "./art";
import { Glow, Grain, Shade, VGrad } from "./defs";
import { Agave, Bench, Bougainvillea, LampPost, Pot, Tamarisk } from "./parts";

export const ISLAND_PATH_W = 3600;
export const ISLAND_PATH_H = 260;
const W = ISLAND_PATH_W;
const H = ISLAND_PATH_H;
const Y = H - WALK_LINE; // walking line / back edge of the paving
/** End of the island quay, where the hero boards the ferry. */
export const ISLAND_QUAY_END = 3560;

const LAMPS = [420, 1180, 1960, 2700, 3340];

const ROCKS = (() => {
  const rand = rng(12);
  const out: { x: number; w: number; h: number; c: string }[] = [];
  for (let x = -20; x < 3080; x += 14 + rand() * 30) {
    out.push({ x: r1(x), w: r1(26 + rand() * 40), h: r1(8 + rand() * 16), c: ["#a8957c", "#958169", "#b6a58c", "#8a7660"][Math.floor(rand() * 4)] });
  }
  return out;
})();

function WhiteWall({ x, w, h = 46, u }: { x: number; w: number; h?: number; u: (n: string) => string }) {
  return (
    <g>
      <rect x={x} y={Y - h} width={w} height={h} rx="3" fill={`url(#${u("wall")})`} />
      <rect x={x - 2} y={Y - h - 4} width={w + 4} height="7" rx="3.5" fill="#ffffff" />
      <rect x={x} y={Y - 6} width={w} height="6" fill="#d6d9df" opacity="0.6" />
      <rect x={x} y={Y - h + 3} width={w} height="3" fill="#d9dde4" opacity="0.5" />
    </g>
  );
}

function Taverna({ x, u }: { x: number; u: (n: string) => string }) {
  return (
    <g>
      {/* house corner */}
      <rect x={x} y={Y - 150} width="230" height="150" fill={`url(#${u("wall")})`} />
      <rect x={x - 3} y={Y - 156} width="236" height="8" rx="2" fill="#ffffff" />
      <rect x={x} y={Y - 148} width="230" height="5" fill="#d9dde4" opacity="0.6" />
      <rect x={x + 30} y={Y - 112} width="44" height="50" fill={C.glass} />
      <rect x={x + 8} y={Y - 116} width="22" height="58" fill={C.blue} />
      <rect x={x + 74} y={Y - 116} width="22" height="58" fill={C.blue} />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x + 10} y={Y - 112 + i * 11} width="18" height="2" fill="#174a80" opacity="0.6" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={x + 76} y={Y - 112 + i * 11} width="18" height="2" fill="#174a80" opacity="0.6" />
      ))}
      <path d={`M${x + 140} ${Y}L${x + 140} ${Y - 84}a26 26 0 0 1 52 0L${x + 192} ${Y}Z`} fill={C.blue} />
      <path d={`M${x + 146} ${Y}L${x + 146} ${Y - 82}a20 20 0 0 1 40 0L${x + 186} ${Y}Z`} fill="#2569ad" />
      <circle cx={x + 180} cy={Y - 44} r="2" fill="#d8c27a" />
      <Bougainvillea x={x + 214} y={Y - 150} scale={2.2} seed={7} />
      <Bougainvillea x={x + 120} y={Y - 152} scale={1.6} seed={9} />
      {/* pergola with vine */}
      <rect x={x + 230} y={Y - 122} width="170" height="6" fill={C.wood} />
      <rect x={x + 392} y={Y - 118} width="5" height="118" fill={C.wood} />
      <rect x={x + 394} y={Y - 118} width="2" height="118" fill={C.woodDark} opacity="0.5" />
      {Array.from({ length: 10 }, (_, i) => (
        <ellipse key={i} cx={x + 240 + i * 17} cy={Y - 126 + (i % 3) * 2} rx="14" ry="9" fill={i % 2 ? "#6f8a45" : "#5d7a3a"} />
      ))}
      {[x + 262, x + 300, x + 352].map((vx, i) => (
        <path key={vx} d={`M${vx} ${Y - 118}q${4 - i * 3} 14 0 ${22 + i * 6}`} stroke="#6f8a45" strokeWidth="5" strokeLinecap="round" fill="none" />
      ))}
      {/* table + chairs */}
      <ellipse cx={x + 316} cy={Y + 1} rx="64" ry="4" fill="#2a2418" opacity="0.22" />
      <rect x={x + 284} y={Y - 40} width="64" height="5" rx="1" fill="#ffffff" />
      <path d={`M${x + 282} ${Y - 36}L${x + 350} ${Y - 36}L${x + 346} ${Y - 22}L${x + 286} ${Y - 22}Z`} fill="#eceff3" />
      <path d={`M${x + 282} ${Y - 36}L${x + 296} ${Y - 36}L${x + 292} ${Y - 22}L${x + 286} ${Y - 22}Z`} fill="#4b86c4" opacity="0.35" />
      <rect x={x + 293} y={Y - 22} width="3" height="22" fill={C.woodDark} />
      <rect x={x + 336} y={Y - 22} width="3" height="22" fill={C.woodDark} />
      {/* chairs: left faces right, right faces left */}
      {[
        { cx: x + 252, back: 0 },
        { cx: x + 360, back: 20 },
      ].map((c) => (
        <g key={c.cx}>
          <rect x={c.cx + c.back} y={Y - 54} width="4" height="54" rx="1" fill="#2a65a3" />
          <rect x={c.cx + (c.back ? 0 : 20)} y={Y - 26} width="4" height="26" fill="#2a65a3" />
          <rect x={c.cx} y={Y - 28} width="24" height="5" rx="1" fill="#3a7cc0" />
          <rect x={c.cx + (c.back ? 14 : 0)} y={Y - 50} width="10" height="3" fill="#3a7cc0" />
          <rect x={c.cx + (c.back ? 14 : 0)} y={Y - 41} width="10" height="3" fill="#3a7cc0" />
        </g>
      ))}
    </g>
  );
}

/** Foreground coastal path on the island: stone paving, sea wall, whitewash, bougainvillea, taverna, quay. */
export default function IslandPath({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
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
          <VGrad id={u("wall")} stops={[[0, "#fdfcf9"], [1, "#ebe8e1"]]} />
          <VGrad id={u("pave")} stops={[[0, "#d9ccb4"], [0.4, "#cdbd9f"], [1, "#b9a483"]]} />
          <VGrad id={u("quay")} stops={[[0, "#dcd6cb"], [1, "#b9b1a4"]]} />
          <VGrad id={u("depth")} stops={[[0, "#3b2c1a", 0], [1, "#3b2c1a", 0.28]]} />
          <pattern id={u("stones")} width="64" height="26" patternUnits="userSpaceOnUse">
            <rect width="64" height="26" fill="#f4efe4" opacity="0.55" />
            <rect x="1.5" y="1.5" width="27" height="10" rx="4" fill="#cdbfa5" />
            <rect x="31" y="1.5" width="31" height="10" rx="4" fill="#c3b496" />
            <rect x="-14" y="14.5" width="30" height="10" rx="4" fill="#bfae8f" />
            <rect x="18.5" y="14.5" width="24" height="10" rx="4" fill="#d2c4aa" />
            <rect x="45" y="14.5" width="30" height="10" rx="4" fill="#bfae8f" />
          </pattern>
          <pattern id={u("stonesBig")} width="110" height="40" patternUnits="userSpaceOnUse">
            <rect width="110" height="40" fill="#f2ede2" opacity="0.5" />
            <rect x="2" y="2" width="48" height="16" rx="6" fill="#c7b89c" />
            <rect x="53" y="2" width="55" height="16" rx="6" fill="#bcab8c" />
            <rect x="-26" y="22" width="52" height="16" rx="6" fill="#b5a385" />
            <rect x="29" y="22" width="40" height="16" rx="6" fill="#cbbda2" />
            <rect x="72" y="22" width="52" height="16" rx="6" fill="#b5a385" />
          </pattern>
          <Grain id={u("grain")} seed={21} color="#4a3720" opacity={0.14} />
          <Shade id={u("shade")} />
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
          {/* rocks and low sea wall along the back edge */}
          {ROCKS.map((r, i) => (
            <path key={i} d={`M${r.x} ${Y + 2}Q${r.x + 2} ${Y - r.h} ${r.x + r.w * 0.45} ${Y - r.h - 2}Q${r.x + r.w - 2} ${Y - r.h + 2} ${r.x + r.w} ${Y + 2}Z`} fill={r.c} />
          ))}
          {ROCKS.filter((_, i) => i % 3 === 0).map((r, i) => (
            <path key={i} d={`M${r.x + r.w * 0.45} ${Y - r.h - 2}Q${r.x + r.w - 2} ${Y - r.h + 2} ${r.x + r.w} ${Y + 2}L${r.x + r.w * 0.6} ${Y + 2}Z`} fill="#6f5f4c" opacity="0.35" />
          ))}

          {/* whitewashed walls, bougainvillea */}
          <WhiteWall x={120} w={420} u={u} />
          <Bougainvillea x={500} y={Y - 50} scale={2.4} seed={3} />
          <Bougainvillea x={180} y={Y - 50} scale={1.8} seed={4} />
          <WhiteWall x={1420} w={360} h={60} u={u} />
          <rect x="1560" y={Y - 60} width="60" height="60" fill={C.blue} />
          <rect x="1566" y={Y - 54} width="48" height="54" fill="#2569ad" />
          <Bougainvillea x={1740} y={Y - 64} scale={2.6} seed={5} />
          <Bougainvillea x={1460} y={Y - 64} scale={1.6} seed={6} />
          <WhiteWall x={2820} w={300} h={38} u={u} />

          <Tamarisk x={760} y={Y} s={1.15} seed={1} />
          <Tamarisk x={2560} y={Y} s={1} seed={2} />
          <Agave x={980} y={Y} s={1.1} />
          <Agave x={2390} y={Y} s={0.9} />
          <Pot x={600} y={Y} seed={1} />
          <Pot x={632} y={Y} s={0.8} flower="#c93d8c" seed={2} />
          <Pot x={1840} y={Y} seed={3} />
          <Pot x={1380} y={Y} s={0.9} flower="#c93d8c" seed={4} />
          <Bench x={1060} y={Y} />
          <Bench x={2440} y={Y} />
          <Taverna x={1960 - 260} u={u} />
          {LAMPS.map((x) => (
            <LampPost key={x} x={x} y={Y} h={124} />
          ))}

          {/* quay for the ferry */}
          <rect x="3080" y={Y - 6} width={ISLAND_QUAY_END - 3080} height={H - Y + 6} fill={`url(#${u("quay")})`} />
          <rect x="3080" y={Y - 6} width={ISLAND_QUAY_END - 3080} height="5" fill="#efebe4" />
          <rect x={ISLAND_QUAY_END - 6} y={Y - 6} width="6" height={H - Y + 6} fill="#9d9486" />
          {[3200, 3440].map((bx) => (
            <g key={bx}>
              <ellipse cx={bx + 7} cy={Y - 4} rx="12" ry="2.5" fill="#2a2418" opacity="0.25" />
              <path d={`M${bx} ${Y - 4}L${bx} ${Y - 18}Q${bx} ${Y - 24} ${bx + 7} ${Y - 24}Q${bx + 14} ${Y - 24} ${bx + 14} ${Y - 18}L${bx + 14} ${Y - 4}Z`} fill={C.slate} />
              <rect x={bx - 2} y={Y - 22} width="18" height="3" rx="1.5" fill="#4b5768" />
            </g>
          ))}

          {/* paving */}
          <rect x="0" y={Y} width="3080" height={H - Y} fill={`url(#${u("pave")})`} />
          <rect x="0" y={Y + 6} width="3080" height="30" fill={`url(#${u("stones")})`} />
          <rect x="0" y={Y + 38} width="3080" height={H - Y - 38} fill={`url(#${u("stonesBig")})`} />
          <rect x="0" y={Y} width={ISLAND_QUAY_END} height={H - Y} fill={`url(#${u("grain")})`} />
          <rect x="0" y={Y} width="3080" height="6" fill="#efe5d1" />
          <rect x="0" y={Y + 6} width="3080" height="2" fill="#a8946f" opacity="0.4" />
          <rect x="0" y={Y} width={ISLAND_QUAY_END} height={H - Y} fill={`url(#${u("depth")})`} />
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
              <ellipse cx={x + 10} cy={Y + 30} rx="120" ry="34" fill={`url(#${u("pool")})`} />
              <circle cx={x + 18} cy={Y - 124} r="46" fill={`url(#${u("lamp")})`} />
              <path d={`M${x + 12} ${Y - 116}L${x + 24} ${Y - 116}L${x + 22} ${Y - 132}L${x + 14} ${Y - 132}Z`} fill="#fff0c8" />
            </g>
          ))}
          <rect x="1730" y={Y - 112} width="44" height="50" fill="#ffcf7a" />
          <circle cx="1752" cy={Y - 87} r="60" fill={`url(#${u("lamp")})`} opacity="0.6" />
        </svg>
      )}
    </div>
  );
}
