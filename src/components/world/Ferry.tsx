import type { CSSProperties } from "react";
import "./world.css";
import { clamp01, rng, rrectPath, r1, useUid } from "./art";
import { Glow, VGrad } from "./defs";

export const FERRY_W = 1300;
export const FERRY_H = 300;
/** Ship origin inside the Ferry svg, and the open aft deck where the hero can stand. */
const SHIP_X = 420;
export const FERRY_WATERLINE = 246;
export const FERRY_DECK = { x: SHIP_X + 70, y: 170 } as const;

const WL = FERRY_WATERLINE;

const WINDOWS = (() => {
  const rand = rng(88);
  const rows = [
    { y: 138, x0: 92, x1: 690, step: 17, w: 11, h: 9 },
    { y: 106, x0: 150, x1: 630, step: 17, w: 11, h: 8 },
  ];
  return rows.flatMap((r) => {
    const out: { x: number; y: number; w: number; h: number; lit: boolean }[] = [];
    for (let x = r.x0; x < r.x1; x += r.step) out.push({ x, y: r.y, w: r.w, h: r.h, lit: rand() > 0.28 });
    return out;
  });
})();

const WINDOW_ROWS = [...new Set(WINDOWS.map((w) => w.y))];
const LIT_WINDOWS = WINDOWS.filter((w) => w.lit).map((w) => rrectPath(w.x, w.y, w.w, w.h, 1.5)).join("");
const PORTHOLES = Array.from({ length: 30 }, (_, i) => rrectPath(60 + i * 22, 182, 12, 5, 1)).join("");

/**
 * Side view of a modern Aegean passenger/car ferry, bow to the right.
 * Origin is the stern at the main deck line; waterline at y = 246. Reused by PortMid.
 */
export function FerryBody({
  u,
  k = "f",
  band = "#1d4f86",
  stripe = "#2f79c0",
}: {
  u: (n: string) => string;
  k?: string;
  band?: string;
  stripe?: string;
}) {
  const id = (n: string) => u(`${k}-${n}`);
  const hull = `M0 172 L780 166 Q836 160 872 146 Q858 202 812 ${WL} L14 ${WL} Q6 210 0 172Z`;
  return (
    <g>
      <defs>
        <VGrad id={id("hull")} stops={[[0, "#ffffff"], [0.6, "#f1f3f5"], [1, "#d9dee4"]]} />
        <VGrad id={id("sup")} stops={[[0, "#ffffff"], [1, "#e7eaee"]]} />
        <VGrad id={id("band")} stops={[[0, band], [1, "#0f2c4d"]]} />
        <VGrad id={id("funnel")} stops={[[0, stripe], [1, band]]} />
        <VGrad id={id("glass")} stops={[[0, "#3b5f82"], [1, "#1f3954"]]} />
        <clipPath id={id("clip")}>
          <path d={hull} />
        </clipPath>
      </defs>

      {/* mast & radar */}
      <rect x="598" y="22" width="3" height="50" fill="#c6ccd4" />
      <rect x="584" y="34" width="32" height="2.5" rx="1" fill="#aab2bc" />
      <rect x="572" y="46" width="22" height="4" rx="2" fill="#f2f4f6" />
      <circle cx="599.5" cy="20" r="2.5" fill="#f4f6f8" />

      {/* funnel */}
      <path d="M318 100 L310 52 Q312 40 324 40 L376 40 Q384 40 386 50 L396 100Z" fill={`url(#${id("funnel")})`} />
      <path d="M310 52 Q312 40 324 40 L376 40 Q384 40 386 50Z" fill="#1d2733" opacity="0.85" />
      <path d="M332 74 q12 -9 24 0 t24 0" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M332 86 q12 -9 24 0 t24 0" stroke="#ffffff" strokeWidth="4" fill="none" strokeLinecap="round" opacity="0.8" />
      <path d="M318 100 L310 52 Q312 44 318 42 L326 100Z" fill="#000000" opacity="0.12" />

      {/* superstructure */}
      <path d="M460 98 L460 72 L655 70 Q688 76 704 98Z" fill={`url(#${id("sup")})`} />
      <path d="M560 76 L652 75 Q676 80 688 92 L560 92Z" fill={`url(#${id("glass")})`} />
      <rect x="440" y="94" width="280" height="4" fill="#ffffff" />
      <path d="M140 130 L140 100 L664 96 Q706 104 726 130Z" fill={`url(#${id("sup")})`} />
      <path d="M86 168 L86 132 L732 128 Q776 134 800 166Z" fill={`url(#${id("sup")})`} />
      <rect x="130" y="128" width="610" height="4" fill="#ffffff" />
      <rect x="140" y="98" width="530" height="2" fill="#ffffff" />
      {/* overhang shadows */}
      <rect x="140" y="100" width="520" height="4" fill="#9aa6b4" opacity="0.35" />
      <rect x="86" y="132" width="650" height="4" fill="#9aa6b4" opacity="0.35" />
      <rect x="460" y="72" width="190" height="3" fill="#9aa6b4" opacity="0.3" />
      {/* one path per window row: same height, so the vertical glass gradient matches per window */}
      {WINDOW_ROWS.map((y) => (
        <path key={y} d={WINDOWS.filter((w) => w.y === y).map((w) => rrectPath(w.x, w.y, w.w, w.h, 1.5)).join("")} fill={`url(#${id("glass")})`} />
      ))}
      {/* front windows of the lounge */}
      <path d="M700 136 L736 135 Q760 140 772 154 L700 154Z" fill={`url(#${id("glass")})`} opacity="0.9" />
      <path d="M640 104 L672 103 Q692 108 702 120 L640 120Z" fill={`url(#${id("glass")})`} opacity="0.9" />

      {/* lifeboats */}
      {[190, 262, 334, 406].map((x) => (
        <g key={x}>
          <rect x={x + 26} y="112" width="2" height="16" fill="#b8c0ca" />
          <path d={`M${x} 120 Q${x} 112 ${x + 10} 112 L${x + 46} 112 Q${x + 56} 112 ${x + 56} 120 Q${x + 50} 128 ${x + 28} 128 Q${x + 6} 128 ${x} 120Z`} fill="#ee7d35" />
          <path d={`M${x} 120 Q${x} 112 ${x + 10} 112 L${x + 46} 112 Q${x + 56} 112 ${x + 56} 120Z`} fill="#f6f3ee" />
        </g>
      ))}

      {/* open aft deck railing */}
      <rect x="4" y="152" width="84" height="1.6" fill="#c5ccd5" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={6 + i * 11} y="152" width="1.2" height="18" fill="#c5ccd5" />
      ))}

      {/* hull */}
      <path d={hull} fill={`url(#${id("hull")})`} />
      <g clipPath={`url(#${id("clip")})`}>
        <rect x="0" y="206" width="900" height="60" fill={`url(#${id("band")})`} />
        <rect x="0" y="194" width="900" height="5" fill={stripe} />
        <rect x="0" y="172" width="900" height="6" fill="#8a96a5" opacity="0.18" />
        <path d={PORTHOLES} fill="#55606e" opacity="0.55" />
        <path d="M0 172 L40 172 L44 206 L0 206Z" fill="#c9d0d8" opacity="0.5" />
        <rect x="22" y="176" width="2" height="30" fill="#aab3be" opacity="0.6" />
      </g>
      <path d="M780 166 Q836 160 872 146 L874 150 Q838 166 782 170Z" fill="#ffffff" />
      {/* anchor */}
      <circle cx="822" cy="176" r="4" fill="#4f5a67" opacity="0.7" />

    </g>
  );
}

/** The ferry that carries the hero across the Aegean. `moving` shows the wake and a gentle roll.
 *  The moving parts (foam, wash, bow wave, the roll) are separate elements animated with
 *  transform/opacity, so they run on the compositor instead of repainting the ship. */
export default function Ferry({
  moving,
  night = 0,
  className,
  style,
}: {
  moving: boolean;
  night?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const n = clamp01(night);
  const u = useUid();
  const rand = rng(31);
  const foam = Array.from({ length: 26 }, () => ({
    x: r1(rand() * 600),
    y: r1(WL + 2 + rand() * 22),
    w: r1(20 + rand() * 70),
    h: r1(1.5 + rand() * 2.5),
  }));
  const box: CSSProperties = { position: "absolute", left: 0, top: 0, display: "block", overflow: "visible" };
  const full = { width: FERRY_W, height: FERRY_H, viewBox: `0 0 ${FERRY_W} ${FERRY_H}` };
  return (
    <div
      data-testid="ferry"
      data-moving={moving ? "true" : "false"}
      role="img"
      aria-label="Ferry"
      className={className}
      style={{ position: "relative", width: FERRY_W, height: FERRY_H, pointerEvents: "none", ...style }}
    >
      <svg aria-hidden="true" style={box} {...full}>
        <defs>
          <linearGradient id={u("wake")} x1="1" y1="0" x2="0" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#e8f4fb" stopOpacity="0.6" />
            <stop offset="1" stopColor="#e8f4fb" stopOpacity="0" />
          </linearGradient>
          <VGrad id={u("reflect")} stops={[[0, "#0b3558", 0.45], [1, "#0b3558", 0]]} />
        </defs>

        {/* reflection / shadow on the water */}
        <path d={`M${SHIP_X + 14} ${WL} L${SHIP_X + 812} ${WL} L${SHIP_X + 760} ${WL + 34} L${SHIP_X + 40} ${WL + 34}Z`} fill={`url(#${u("reflect")})`} />

        {moving ? (
          <g data-testid="ferry-wake">
            <path d={`M${SHIP_X + 24} ${WL - 2} C${SHIP_X - 100} ${WL} ${SHIP_X - 300} ${WL + 4} 0 ${WL + 8} L0 ${WL + 30} C${SHIP_X - 300} ${WL + 22} ${SHIP_X - 100} ${WL + 14} ${SHIP_X + 24} ${WL + 10}Z`} fill={`url(#${u("wake")})`} opacity="0.55" />
            <path d={`M${SHIP_X + 10} ${WL + 1} Q${SHIP_X - 200} ${WL - 1} 20 ${WL - 4}`} stroke={`url(#${u("wake")})`} strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d={`M${SHIP_X + 10} ${WL + 9} Q${SHIP_X - 200} ${WL + 26} 20 ${WL + 46}`} stroke={`url(#${u("wake")})`} strokeWidth="3" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g opacity="0.7">
            <rect x={SHIP_X - 10} y={WL + 2} width="840" height="2" rx="1" fill="#ffffff" opacity="0.6" />
            <rect x={SHIP_X + 40} y={WL + 9} width="700" height="1.5" rx="1" fill="#ffffff" opacity="0.35" />
          </g>
        )}
      </svg>

      {moving && (
        <>
          {/* foam: two pattern tiles wide, sliding left one tile per cycle */}
          <svg
            aria-hidden="true"
            className="w-drift"
            style={{ ...box, top: WL, opacity: 0.6, ["--w-d" as string]: "-600px", ["--w-t" as string]: "5s" }}
            width="1200"
            height="40"
            viewBox="0 0 1200 40"
          >
            <defs>
              <pattern id={u("foam")} width="600" height="40" patternUnits="userSpaceOnUse">
                {foam.map((f, i) => (
                  <rect key={i} x={f.x} y={f.y - WL} width={f.w} height={f.h} rx={f.h / 2} fill="#ffffff" opacity="0.8" />
                ))}
              </pattern>
            </defs>
            <rect x="0" y="0" width="1200" height="40" fill={`url(#${u("foam")})`} />
          </svg>
          {/* wash at the stern and the bow wave: one pulsing svg from stern to bow */}
          <svg
            aria-hidden="true"
            className="w-shimmer"
            style={{ ...box, left: SHIP_X - 20, top: WL - 9, ["--w-t" as string]: "1.6s", ["--w-o1" as string]: "0.58", ["--w-o2" as string]: "0.98" }}
            width="900"
            height="20"
            viewBox={`${SHIP_X - 20} ${WL - 9} 900 20`}
          >
            <ellipse cx={SHIP_X + 18} cy={WL + 2} rx="38" ry="9" fill="#ffffff" />
            <path d={`M${SHIP_X + 700} ${WL + 2} Q${SHIP_X + 770} ${WL - 14} ${SHIP_X + 820} ${WL - 2} Q${SHIP_X + 850} ${WL + 4} ${SHIP_X + 880} ${WL + 6} Q${SHIP_X + 790} ${WL + 10} ${SHIP_X + 700} ${WL + 2}Z`} fill="#ffffff" />
          </svg>
        </>
      )}

      {/* the ship (and its night lights) roll together while sailing */}
      <div
        className={moving ? "w-bob" : undefined}
        style={{ position: "absolute", left: 0, top: 0, width: FERRY_W, height: FERRY_H, ["--w-t" as string]: "4.5s", ["--w-b" as string]: "2px" }}
      >
        <svg aria-hidden="true" style={box} {...full}>
          <defs>
            <mask id={u("mask")} style={{ maskType: "alpha" }}>
              <use href={`#${u("ship")}`} />
            </mask>
          </defs>
          <g id={u("ship")} transform={`translate(${SHIP_X} 0)`}>
            <FerryBody u={u} />
          </g>
          {n > 0 && <rect x={SHIP_X - 10} y="0" width="900" height={WL} fill="#16244a" mask={`url(#${u("mask")})`} opacity={r1(n * 0.6 * 100) / 100} />}
        </svg>
        {n > 0 && (
          <svg aria-hidden="true" style={{ ...box, opacity: r1(n * 100) / 100 }} {...full}>
            <g transform={`translate(${SHIP_X} 0)`}>
              <FerryLights u={u} />
            </g>
          </svg>
        )}
      </div>
    </div>
  );
}

/** Night lights for FerryBody (same origin). Fade them with `night` (as CSS opacity on their own svg). */
export function FerryLights({ u, k = "f" }: { u: (n: string) => string; k?: string }) {
  const nav = u(`${k}-nav`);
  return (
    <g>
      <defs>
        <Glow id={nav} color="#ffffff" />
      </defs>
      <path d={LIT_WINDOWS} fill="#ffd486" />
      <path d="M700 136 L736 135 Q760 140 772 154 L700 154Z" fill="#ffcf7a" opacity="0.8" />
      <circle cx="599.5" cy="20" r="14" fill={`url(#${nav})`} />
      <circle cx="704" cy="90" r="10" fill="#5dff9a" opacity="0.35" />
      <circle cx="704" cy="90" r="2.5" fill="#8dffb8" />
      <circle cx="4" cy="150" r="9" fill={`url(#${nav})`} />
      <circle cx="40" cy="160" r="22" fill="#ffd486" opacity="0.18" />
    </g>
  );
}

