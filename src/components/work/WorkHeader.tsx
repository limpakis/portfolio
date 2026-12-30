import type { ReactNode } from "react";
import "../world/world.css";
import Gulls from "../world/Gulls";
import { hill, profile, rng, r1, useUid } from "../world/art";
import { Glow } from "../world/defs";

/** Bottom strip of the header band: viewBox units. The sky above is a CSS gradient. */
const W = 1600;
const H = 220;
const HORIZON = 120;
const SUN = { x: 1330, y: HORIZON - 6 };

type Islet = { seed: number; c: number; w: number; h: number };
const BACK: Islet[] = [
  { seed: 3, c: 260, w: 300, h: 44 },
  { seed: 8, c: 900, w: 380, h: 58 },
  { seed: 21, c: 1520, w: 260, h: 40 },
];
const FRONT: Islet[] = [
  { seed: 5, c: 560, w: 240, h: 54 },
  { seed: 13, c: 1130, w: 200, h: 36 },
  { seed: 19, c: 1450, w: 120, h: 24 },
];

const isle = (it: Islet, step: number) =>
  profile((x) => HORIZON - hill(it.seed, it.c, it.w, it.h)(x), it.c - it.w, it.c + it.w, step, HORIZON);

/** Short glints on the water; warm ones gather under the sun. */
const GLINTS = (() => {
  const rand = rng(31);
  return Array.from({ length: 34 }, () => {
    const k = rand();
    const y = HORIZON + 6 + Math.pow(k, 1.3) * (H - HORIZON - 10);
    return { x: r1(rand() * W), y: r1(y), l: r1(8 + k * 46), o: r1(0.15 + rand() * 0.25), t: r1(2.5 + rand() * 3) };
  });
})();
const SUN_PATH = (() => {
  const rand = rng(77);
  return Array.from({ length: 22 }, () => {
    const k = Math.pow(rand(), 0.8);
    return {
      x: r1(SUN.x + (rand() - 0.5) * (14 + k * 120)),
      y: r1(HORIZON + 3 + k * (H - HORIZON - 8)),
      l: r1(6 + k * 40),
      t: r1(1.8 + rand() * 2.4),
    };
  });
})();

function SeaStrip() {
  const u = useUid();
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMaxYMax slice"
      className="absolute inset-x-0 bottom-0 block h-[170px] w-full sm:h-[220px]"
      aria-hidden="true"
    >
      <defs>
        <Glow id={u("halo")} color="#ffc98a" core={0.8} />
        <radialGradient id={u("disc")} cx="0.45" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="0.6" stopColor="#ffd08f" />
          <stop offset="1" stopColor="#f6a462" />
        </radialGradient>
        <linearGradient id={u("water")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9b6bd" />
          <stop offset="0.25" stopColor="#8fa8c4" />
          <stop offset="1" stopColor="#3a6e9f" />
        </linearGradient>
        <linearGradient id={u("back")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b7aec4" />
          <stop offset="1" stopColor="#cbbfcc" />
        </linearGradient>
        <linearGradient id={u("front")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8e8aa8" />
          <stop offset="1" stopColor="#a9a0b6" />
        </linearGradient>
      </defs>

      {/* low sun, half behind the horizon */}
      <circle cx={SUN.x} cy={SUN.y} r="150" fill={`url(#${u("halo")})`} opacity="0.7" />
      <circle cx={SUN.x} cy={SUN.y} r="30" fill={`url(#${u("disc")})`} />

      {BACK.map((it) => (
        <path key={it.seed} d={isle(it, 24)} fill={`url(#${u("back")})`} />
      ))}
      {FRONT.map((it) => (
        <path key={it.seed} d={isle(it, 16)} fill={`url(#${u("front")})`} />
      ))}

      <rect x="0" y={HORIZON} width={W} height={H - HORIZON} fill={`url(#${u("water")})`} />
      <rect x="0" y={HORIZON - 0.5} width={W} height="1.5" fill="#fbe9d6" opacity="0.8" />

      <g fill="#ffffff">
        {GLINTS.map((g, i) => (
          <rect
            key={i}
            className="w-shimmer"
            x={g.x}
            y={g.y}
            width={g.l}
            height="1.6"
            rx="0.8"
            opacity={g.o}
            style={{ ["--w-t" as string]: `${g.t}s`, ["--w-o1" as string]: `${g.o * 0.4}`, ["--w-o2" as string]: `${g.o}` }}
          />
        ))}
      </g>
      <g fill="#ffe1ae">
        {SUN_PATH.map((g, i) => (
          <rect
            key={i}
            className="w-shimmer"
            x={r1(g.x - g.l / 2)}
            y={g.y}
            width={g.l}
            height="2"
            rx="1"
            opacity="0.7"
            style={{ ["--w-t" as string]: `${g.t}s`, ["--w-o1" as string]: "0.25", ["--w-o2" as string]: "0.85" }}
          />
        ))}
      </g>
    </svg>
  );
}

/**
 * The top band of /work: a soft sunset over the Aegean with far islands, and the
 * page's intro (passed as children) over the sky. Static; the glints and gulls move
 * only for visitors who allow motion.
 */
export default function WorkHeader({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative overflow-hidden"
      style={{ background: "linear-gradient(to bottom, #a8cbe8 0%, #d3dfec 42%, #f1dccb 74%, #f5c9a4 100%)" }}
    >
      <div data-testid="work-header-art" aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Gulls className="absolute right-[4%] top-24 hidden origin-top-right scale-[0.55] md:block" />
        <SeaStrip />
      </div>
      <div className="relative mx-auto w-full max-w-6xl px-6 pb-[200px] pt-28 sm:pb-[250px] sm:pt-36">{children}</div>
    </div>
  );
}
