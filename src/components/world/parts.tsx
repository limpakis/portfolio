import { C, circlePath, rectPath, rng, r1 } from "./art";

/** A Cycladic cube house. (x, y) is the bottom-left of the front face. */
export type HouseSpec = {
  x: number;
  y: number;
  w: number;
  h: number;
  side: number;
  door: number;
  doorColor: string;
  windows: number[];
  lit: boolean[];
  bougain: boolean;
  dome: boolean;
};

export function makeHouse(rand: () => number, x: number, y: number, scale = 1): HouseSpec {
  const w = r1((30 + rand() * 30) * scale);
  const h = r1((24 + rand() * 18) * scale);
  const nWin = w > 44 * scale ? 2 : 1;
  const doorColors = [C.blue, C.blue, C.blue, "#3a8aa6", "#2c6fae", "#6e8b3d"];
  return {
    x: r1(x),
    y: r1(y),
    w,
    h,
    side: r1((6 + rand() * 6) * scale),
    door: r1(w * (0.15 + rand() * 0.5)),
    doorColor: doorColors[Math.floor(rand() * doorColors.length)],
    windows: Array.from({ length: nWin }, (_, i) => r1(w * (nWin === 1 ? 0.62 : 0.2 + i * 0.5))),
    lit: Array.from({ length: nWin + 1 }, () => rand() > 0.4),
    bougain: rand() > 0.72,
    dome: rand() > 0.93,
  };
}

export function House({ s, wall, scale = 1 }: { s: HouseSpec; wall: string; scale?: number }) {
  const top = s.y - s.h;
  const dw = 7 * scale;
  const dh = 12 * scale;
  return (
    <>
      <ellipse cx={s.x + s.w * 0.4} cy={s.y + 1} rx={s.w * 0.75} ry={3 * scale} fill="#3b2c1a" opacity="0.16" />
      <path d={`M${s.x - s.side} ${top + 3 * scale}L${s.x} ${top}L${s.x} ${s.y}L${s.x - s.side} ${s.y}Z`} fill={C.whiteShadow} />
      <rect x={s.x} y={top} width={s.w} height={s.h} fill={wall} />
      <rect x={s.x - s.side} y={top + 2 * scale} width={s.side} height={1.6 * scale} fill="#e9ecf1" />
      <rect x={s.x - 0.5} y={top - 1.6 * scale} width={s.w + 1} height={2.4 * scale} fill="#ffffff" />
      {s.dome && (
        <g>
          <path
            d={`M${s.x + s.w * 0.25} ${top}a${s.w * 0.25} ${s.w * 0.25} 0 0 1 ${s.w * 0.5} 0Z`}
            fill={C.blue}
          />
          <path d={`M${s.x + s.w * 0.36} ${top - s.w * 0.17}a${s.w * 0.1} ${s.w * 0.1} 0 0 1 ${s.w * 0.12} -${s.w * 0.04}`} stroke="#6fa6dc" strokeWidth={1.4 * scale} fill="none" />
        </g>
      )}
      <rect x={s.x + s.door} y={s.y - dh} width={dw} height={dh} rx={dw / 2} ry={dw / 2.4} fill={s.doorColor} />
      {s.windows.map((wx, i) => (
        <rect key={i} x={s.x + wx} y={top + s.h * 0.3} width={6 * scale} height={7 * scale} fill={C.glass} />
      ))}
      {s.bougain && <Bougainvillea x={s.x + s.w - 4 * scale} y={top + 2 * scale} scale={scale * 0.9} seed={Math.round(s.x)} merged />}
    </>
  );
}

/** Night window glow for a house (render after the night tint). */
export function HouseLights({ s, scale = 1 }: { s: HouseSpec; scale?: number }) {
  const top = s.y - s.h;
  return (
    <>
      {s.windows.map((wx, i) =>
        s.lit[i] ? <rect key={i} x={s.x + wx} y={top + s.h * 0.3} width={6 * scale} height={7 * scale} fill="#ffd27e" /> : null,
      )}
      {s.lit[s.windows.length] && (
        <rect x={s.x + s.door} y={s.y - 12 * scale} width={7 * scale} height={12 * scale} rx={3.5 * scale} fill="#ffbf66" opacity="0.85" />
      )}
    </>
  );
}

/** Cascading bougainvillea: leaves plus magenta bracts. */
export function Bougainvillea({ x, y, scale = 1, seed = 1, merged = false }: { x: number; y: number; scale?: number; seed?: number; merged?: boolean }) {
  const rand = rng(seed + 991);
  const blobs = Array.from({ length: 16 }, () => ({
    dx: r1((rand() - 0.6) * 22 * scale),
    dy: r1(rand() * rand() * 30 * scale),
    r: r1((2.2 + rand() * 3.4) * scale),
    c: [C.bougain, C.bougainLight, C.bougainDark, C.bougain][Math.floor(rand() * 4)],
  }));
  return (
    <>
      <ellipse cx={x - 3 * scale} cy={y + 7 * scale} rx={12 * scale} ry={9 * scale} fill={C.leaf} opacity="0.9" />
      {merged
        ? // small background bushes: one path per colour (4 nodes instead of 16)
          [C.bougain, C.bougainLight, C.bougainDark].map((c) => (
            <path key={c} d={blobs.filter((b) => b.c === c).map((b) => circlePath(x + b.dx, y + b.dy, b.r)).join("")} fill={c} />
          ))
        : blobs.map((b, i) => <circle key={i} cx={x + b.dx} cy={y + b.dy} r={b.r} fill={b.c} />)}
    </>
  );
}

/** Olive tree: twisted trunk, silvery canopy clusters. */
export function Olive({ x, y, scale = 1, seed = 1 }: { x: number; y: number; scale?: number; seed?: number }) {
  const rand = rng(seed + 17);
  const s = scale;
  const clusters = Array.from({ length: 7 }, () => ({
    dx: r1((rand() - 0.5) * 34 * s),
    dy: r1(-(18 + rand() * 18) * s),
    rx: r1((9 + rand() * 8) * s),
    ry: r1((6 + rand() * 5) * s),
  }));
  return (
    <>
      <ellipse cx={x} cy={y} rx={20 * s} ry={3.5 * s} fill="#2a2418" opacity="0.18" />
      <path
        d={`M${x - 3 * s} ${y}C${x - 2 * s} ${y - 8 * s} ${x - 6 * s} ${y - 12 * s} ${x - 4 * s} ${y - 20 * s}L${x - 1 * s} ${y - 20 * s}C${x} ${y - 14 * s} ${x + 4 * s} ${y - 10 * s} ${x + 3 * s} ${y}Z`}
        fill="#6b5a44"
      />
      {clusters.map((c, i) => (
        <ellipse key={i} cx={x + c.dx} cy={y + c.dy} rx={c.rx} ry={c.ry} fill={i % 3 === 0 ? C.oliveDark : C.olive} />
      ))}
      {clusters.slice(0, 4).map((c, i) => (
        <ellipse key={i} cx={x + c.dx + 2 * s} cy={y + c.dy - 2 * s} rx={c.rx * 0.55} ry={c.ry * 0.5} fill="#aab38a" opacity="0.7" />
      ))}
    </>
  );
}

/** Mediterranean cypress: tall flame shape with a lit right edge. */
export function Cypress({ x, y, h = 70, seed = 1 }: { x: number; y: number; h?: number; seed?: number }) {
  const w = h * (0.16 + (seed % 5) * 0.01);
  return (
    <>
      <ellipse cx={x} cy={y} rx={w * 0.9} ry={2.5} fill="#2a2418" opacity="0.2" />
      <path d={`M${x} ${y - h}C${x + w * 0.9} ${y - h * 0.6} ${x + w} ${y - h * 0.15} ${x + w * 0.3} ${y}L${x - w * 0.3} ${y}C${x - w} ${y - h * 0.15} ${x - w * 0.9} ${y - h * 0.6} ${x} ${y - h}Z`} fill={C.cypress} />
      <path d={`M${x} ${y - h}C${x + w * 0.9} ${y - h * 0.6} ${x + w} ${y - h * 0.15} ${x + w * 0.3} ${y}L${x + w * 0.05} ${y}C${x + w * 0.5} ${y - h * 0.3} ${x + w * 0.4} ${y - h * 0.7} ${x} ${y - h}Z`} fill="#5b7449" />
    </>
  );
}

/** Feathery tamarisk tree. (x, y) = trunk base. */
export function Tamarisk({ x, y, s = 1, seed = 1 }: { x: number; y: number; s?: number; seed?: number }) {
  const rand = rng(seed + 303);
  const puffs = Array.from({ length: 22 }, () => ({
    dx: r1((rand() - 0.5) * 120 * s),
    dy: r1(-(70 + rand() * 60) * s),
    rx: r1((14 + rand() * 16) * s),
    ry: r1((9 + rand() * 9) * s),
    c: ["#7d8f5a", "#6c7f4c", "#93a36c", "#5e7044"][Math.floor(rand() * 4)],
  })).sort((a, b) => a.dy - b.dy);
  return (
    <>
      <ellipse cx={x + 10 * s} cy={y + 2} rx={70 * s} ry={6 * s} fill="#2a2418" opacity="0.2" />
      <path
        d={`M${x - 6 * s} ${y}C${x - 4 * s} ${y - 30 * s} ${x - 14 * s} ${y - 50 * s} ${x - 30 * s} ${y - 80 * s}L${x - 25 * s} ${y - 82 * s}C${x - 8 * s} ${y - 60 * s} ${x} ${y - 50 * s} ${x + 4 * s} ${y - 70 * s}C${x + 10 * s} ${y - 86 * s} ${x + 22 * s} ${y - 92 * s} ${x + 34 * s} ${y - 96 * s}L${x + 36 * s} ${y - 92 * s}C${x + 18 * s} ${y - 82 * s} ${x + 10 * s} ${y - 60 * s} ${x + 7 * s} ${y}Z`}
        fill="#6e5640"
      />
      {puffs.map((p, i) => (
        <ellipse key={i} cx={x + p.dx} cy={y + p.dy} rx={p.rx} ry={p.ry} fill={p.c} opacity="0.95" />
      ))}
      {puffs.slice(0, 8).map((p, i) => (
        <ellipse key={i} cx={x + p.dx + 4 * s} cy={y + p.dy - 3 * s} rx={p.rx * 0.5} ry={p.ry * 0.45} fill="#b2bd8c" opacity="0.6" />
      ))}
    </>
  );
}

/** Terracotta pot with geraniums. */
export function Pot({ x, y, s = 1, flower = "#e0445a", seed = 1 }: { x: number; y: number; s?: number; flower?: string; seed?: number }) {
  const rand = rng(seed + 55);
  return (
    <>
      <ellipse cx={x} cy={y} rx={14 * s} ry={2.5 * s} fill="#2a2418" opacity="0.22" />
      <path d={`M${x - 11 * s} ${y - 20 * s}L${x + 11 * s} ${y - 20 * s}L${x + 8 * s} ${y}L${x - 8 * s} ${y}Z`} fill={C.terracotta} />
      <path d={`M${x - 11 * s} ${y - 20 * s}L${x - 3 * s} ${y - 20 * s}L${x - 2 * s} ${y}L${x - 8 * s} ${y}Z`} fill="#a4512f" opacity="0.7" />
      <rect x={x - 12.5 * s} y={y - 23 * s} width={25 * s} height={4 * s} rx={1 * s} fill="#d47a50" />
      <ellipse cx={x} cy={y - 28 * s} rx={14 * s} ry={8 * s} fill={C.leaf} />
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={r1(x + (rand() - 0.5) * 24 * s)} cy={r1(y - (28 + rand() * 10) * s)} r={r1((2 + rand() * 2) * s)} fill={i % 3 ? flower : "#f27a8a"} />
      ))}
    </>
  );
}

/** Agave: blue-green fleshy spikes. */
export function Agave({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  const leaves = [-70, -48, -28, -10, 8, 26, 46, 68];
  return (
    <>
      <ellipse cx={x} cy={y} rx={30 * s} ry={4 * s} fill="#2a2418" opacity="0.2" />
      {leaves.map((a, i) => (
        <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d={`M${-5 * s} 0Q${-6 * s} ${-26 * s} 0 ${-(40 + (i % 3) * 8) * s}Q${6 * s} ${-26 * s} ${5 * s} 0Z`} fill={i % 2 ? "#6f9a8c" : "#5d8778"} />
          <path d={`M0 0Q${1 * s} ${-24 * s} 0 ${-(40 + (i % 3) * 8) * s}Q${5 * s} ${-26 * s} ${5 * s} 0Z`} fill="#8fb7a8" opacity="0.5" />
        </g>
      ))}
    </>
  );
}

/** Wooden bench with iron legs. (x, y) = left foot. */
export function Bench({ x, y, w = 70 }: { x: number; y: number; w?: number }) {
  return (
    <>
      <ellipse cx={x + w / 2} cy={y} rx={w * 0.6} ry="3" fill="#2a2418" opacity="0.22" />
      <rect x={x + 4} y={y - 16} width="3" height="16" fill={C.slate} />
      <rect x={x + w - 7} y={y - 16} width="3" height="16" fill={C.slate} />
      <rect x={x} y={y - 18} width={w} height="4" rx="1" fill={C.wood} />
      <rect x={x} y={y - 15} width={w} height="1.5" fill={C.woodDark} opacity="0.6" />
      <rect x={x + 2} y={y - 34} width={w - 4} height="4" rx="1" fill={C.wood} />
      <rect x={x + 2} y={y - 27} width={w - 4} height="4" rx="1" fill="#9a7452" />
      <rect x={x + 5} y={y - 34} width="2.5" height="18" fill={C.slate} />
      <rect x={x + w - 8} y={y - 34} width="2.5" height="18" fill={C.slate} />
    </>
  );
}

/** Lamp post. Returns the post; glow is drawn separately with LampGlow. */
export function LampPost({ x, y, h = 120, style = "island" }: { x: number; y: number; h?: number; style?: "island" | "port" }) {
  const top = y - h;
  if (style === "port") {
    return (
      <g>
        <ellipse cx={x} cy={y} rx="12" ry="2.5" fill="#2a2418" opacity="0.25" />
        <path d={`M${x - 7} ${y}L${x - 5} ${y - 14}L${x + 5} ${y - 14}L${x + 7} ${y}Z`} fill="#34404c" />
        <rect x={x - 2.2} y={top + 8} width="4.4" height={h - 20} fill="#3d4a57" />
        <rect x={x - 0.6} y={top + 8} width="1.4" height={h - 20} fill="#6b7988" opacity="0.6" />
        <rect x={x - 4} y={y - 40} width="8" height="4" rx="1" fill="#34404c" />
        <path d={`M${x - 9} ${top + 8}L${x + 9} ${top + 8}L${x + 6} ${top - 14}L${x - 6} ${top - 14}Z`} fill="#e9dcc0" opacity="0.9" />
        <path d={`M${x - 11} ${top - 14}L${x + 11} ${top - 14}L${x} ${top - 24}Z`} fill="#34404c" />
        <rect x={x - 10} y={top + 7} width="20" height="3" fill="#34404c" />
      </g>
    );
  }
  return (
    <>
      <ellipse cx={x} cy={y} rx="10" ry="2" fill="#2a2418" opacity="0.25" />
      <rect x={x - 2} y={top + 6} width="4" height={h - 6} fill="#3a4350" />
      <path d={`M${x} ${top + 14}q14 -2 18 -14`} stroke="#3a4350" strokeWidth="2.5" fill="none" />
      <path d={`M${x + 12} ${top + 8}L${x + 24} ${top + 8}L${x + 22} ${top - 8}L${x + 14} ${top - 8}Z`} fill="#efe3c4" opacity="0.9" />
      <path d={`M${x + 11} ${top - 8}L${x + 25} ${top - 8}L${x + 18} ${top - 15}Z`} fill="#3a4350" />
    </>
  );
}

/** Washingtonia fan palm. (x, y) = trunk base. */
export function Palm({ x, y, h = 190, seed = 1 }: { x: number; y: number; h?: number; seed?: number }) {
  const rand = rng(seed + 404);
  const lean = (rand() - 0.5) * 18;
  const tx = x + lean;
  const ty = y - h;
  const fronds = Array.from({ length: 19 }, (_, i) => {
    const a = -215 + i * (250 / 18) + (rand() - 0.5) * 8;
    return { a: r1(a), l: r1(40 + rand() * 16 + (Math.abs(a + 90) > 90 ? -6 : 0)) };
  }).sort((p, q) => Math.abs(q.a + 90) - Math.abs(p.a + 90));
  return (
    <>
      <ellipse cx={x + 10} cy={y} rx="34" ry="4" fill="#2a2418" opacity="0.22" />
      <path d={`M${x - 7} ${y}Q${x - 4} ${y - h * 0.5} ${tx - 4} ${ty}L${tx + 4} ${ty}Q${x + 6} ${y - h * 0.5} ${x + 7} ${y}Z`} fill="#8a7458" />
      <path d={`M${x + 1} ${y}Q${x + 2} ${y - h * 0.5} ${tx + 1} ${ty}L${tx + 4} ${ty}Q${x + 6} ${y - h * 0.5} ${x + 7} ${y}Z`} fill="#6c5843" />
      {/* trunk rings: one path (they never overlap) */}
      <path
        d={Array.from({ length: Math.floor(h / 9) }, (_, i) => {
          const k = i / (h / 9);
          const cx = x + (tx - x) * k * k;
          return rectPath(r1(cx - 6), r1(y - 6 - i * 9), 12, 1.4);
        }).join("")}
        fill="#5a4936"
        opacity="0.5"
      />
      {/* skirt of dry fronds */}
      <path d={`M${tx - 12} ${ty + 4}Q${tx} ${ty + 30} ${tx + 12} ${ty + 4}Z`} fill="#a58a5e" />
      {fronds.map((f, i) => (
        <g key={i} transform={`translate(${r1(tx)} ${r1(ty)}) rotate(${f.a})`}>
          <path d={`M0 -1 Q${f.l * 0.45} -9 ${f.l} -6 L${f.l + 6} 0 L${f.l} 7 Q${f.l * 0.45} 10 0 1Z`} fill={i % 3 === 0 ? "#4a6837" : i % 2 ? "#5f7f45" : "#56763f"} />
          <path d={`M${f.l * 0.55} -5 L${f.l + 6} 0 L${f.l * 0.55} 6`} stroke="#3e5a2e" strokeWidth="0.8" fill="none" opacity="0.5" />
          <path d={`M3 0 Q${f.l * 0.5} -2 ${f.l + 4} 0`} stroke="#8fae6a" strokeWidth="1.1" fill="none" opacity="0.75" />
        </g>
      ))}
      <circle cx={tx} cy={ty} r="6" fill="#4b6634" />
    </>
  );
}

/** Cast-iron mooring bollard. (x, y) = centre of the base. */
export function Bollard({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <>
      <ellipse cx={x + 3 * s} cy={y} rx={14 * s} ry={3 * s} fill="#2a2418" opacity="0.28" />
      <path d={`M${x - 8 * s} ${y}L${x - 6 * s} ${y - 16 * s}Q${x - 11 * s} ${y - 20 * s} ${x - 9 * s} ${y - 24 * s}L${x + 9 * s} ${y - 24 * s}Q${x + 11 * s} ${y - 20 * s} ${x + 6 * s} ${y - 16 * s}L${x + 8 * s} ${y}Z`} fill="#36404c" />
      <path d={`M${x - 6 * s} ${y}L${x - 4 * s} ${y - 16 * s}L${x - 1 * s} ${y - 16 * s}L${x - 2 * s} ${y}Z`} fill="#6a7888" opacity="0.6" />
      <rect x={x - 9.5 * s} y={y - 26 * s} width={19 * s} height={3 * s} rx={1.5 * s} fill="#4a5664" />
    </>
  );
}
