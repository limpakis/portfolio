import type { CSSProperties } from "react";
import { clamp01, hill, nightLayer, profile, r1, rng, useUid } from "./art";
import { Glow, HGrad, VGrad } from "./defs";

export const ISLAND_FAR_W = 6000;
export const ISLAND_FAR_H = 180;
const H = ISLAND_FAR_H;

type Islet = { seed: number; c: number; w: number; h: number; village?: number };

const BACK: Islet[] = [
  { seed: 3, c: 520, w: 420, h: 70 },
  { seed: 8, c: 2350, w: 620, h: 96 },
  { seed: 15, c: 3900, w: 380, h: 58 },
  { seed: 21, c: 5300, w: 560, h: 84 },
];
const FRONT: Islet[] = [
  { seed: 5, c: 1180, w: 330, h: 88, village: 14 },
  { seed: 11, c: 1700, w: 140, h: 34 },
  { seed: 13, c: 3100, w: 420, h: 120, village: 20 },
  { seed: 17, c: 4550, w: 260, h: 72, village: 9 },
  { seed: 19, c: 5850, w: 200, h: 46 },
];

function village(it: Islet) {
  const f = hill(it.seed, it.c, it.w, it.h);
  const rand = rng(it.seed * 7 + 1);
  const base = it.c + it.w * (0.15 + rand() * 0.25);
  return Array.from({ length: it.village ?? 0 }, () => {
    const x = base + (rand() - 0.5) * it.w * 0.45;
    const gy = H - f(x);
    const lift = rand() * Math.min(26, H - gy);
    return { x: r1(x), y: r1(Math.min(H - 3, gy + 4 + lift)), w: r1(3 + rand() * 4), h: r1(2.5 + rand() * 2.5), lit: rand() > 0.35 };
  });
}

/** Distant Aegean islets on the horizon (hazy, atmospheric). Bottom edge sits on the horizon. */
export default function IslandFar({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  return (
    <div aria-hidden="true" className={className} style={{ position: "relative", width: ISLAND_FAR_W, height: H, pointerEvents: "none", ...style }}>
      <svg
        style={{ display: "block" }}
        width={ISLAND_FAR_W}
        height={H}
        viewBox={`0 0 ${ISLAND_FAR_W} ${H}`}
        preserveAspectRatio="xMinYMax meet"
      >
        <defs>
          <VGrad id={u("back")} stops={[[0, "#b4c6d4"], [1, "#cbd8e2"]]} />
          <VGrad id={u("front")} stops={[[0, "#93acc0"], [1, "#b3c5d3"]]} />
          <HGrad id={u("shadow")} stops={[[0, "#5f7b94", 0.4], [0.55, "#5f7b94", 0.08], [1, "#5f7b94", 0]]} />
          <VGrad id={u("nightTint")} stops={[[0, "#1c2a4a"], [1, "#24345a"]]} />
          <Glow id={u("lamp")} color="#ffcf80" />
        </defs>
        {BACK.map((it) => (
          <path key={it.seed} d={profile((x) => H - hill(it.seed, it.c, it.w, it.h)(x), it.c - it.w, it.c + it.w, 24, H)} fill={`url(#${u("back")})`} />
        ))}
        {FRONT.map((it) => {
          const d = profile((x) => H - hill(it.seed, it.c, it.w, it.h)(x), it.c - it.w, it.c + it.w, 16, H);
          return (
            <g key={it.seed}>
              <path d={d} fill={`url(#${u("front")})`} />
              <path d={d} fill={`url(#${u("shadow")})`} />
              {village(it).map((b, i) => (
                <rect key={i} x={b.x} y={b.y - b.h} width={b.w} height={b.h} fill="#eef2f4" opacity="0.85" />
              ))}
            </g>
          );
        })}
        <rect x="0" y={H - 1.5} width={ISLAND_FAR_W} height="1.5" fill="#e4edf3" opacity="0.6" />
      </svg>
      {/* dusk: islands go to deep blue silhouettes, villages light up */}
      {n > 0 && (
        <svg
          style={nightLayer(r1(n * 0.85 * 100) / 100)}
          width={ISLAND_FAR_W}
          height={H}
          viewBox={`0 0 ${ISLAND_FAR_W} ${H}`}
          preserveAspectRatio="xMinYMax meet"
        >
          {[...BACK, ...FRONT].map((it) => (
            <path key={it.seed} d={profile((x) => H - hill(it.seed, it.c, it.w, it.h)(x), it.c - it.w, it.c + it.w, 24, H)} fill={`url(#${u("nightTint")})`} />
          ))}
        </svg>
      )}
      {n > 0 && (
        <svg
          style={nightLayer(r1(n * 100) / 100)}
          width={ISLAND_FAR_W}
          height={H}
          viewBox={`0 0 ${ISLAND_FAR_W} ${H}`}
          preserveAspectRatio="xMinYMax meet"
        >
          {FRONT.flatMap((it) =>
            village(it)
              .filter((b) => b.lit)
              .map((b, i) => (
                <g key={`${it.seed}-${i}`}>
                  <circle cx={b.x + b.w / 2} cy={b.y - b.h / 2} r="7" fill={`url(#${u("lamp")})`} opacity="0.6" />
                  <circle cx={b.x + b.w / 2} cy={b.y - b.h / 2} r="1.2" fill="#ffe2a8" />
                </g>
              )),
          )}
        </svg>
      )}
    </div>
  );
}
