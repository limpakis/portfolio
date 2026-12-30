import type { CSSProperties, ReactNode } from "react";
import "./world.css";
import { clamp01, r1, useUid } from "./art";
import { VGrad } from "./defs";

export const DOLPHINS_W = 640;
export const DOLPHINS_H = 240;
/** Water surface inside the Dolphins box (align with the sea). */
export const DOLPHINS_WATERLINE = 200;
const WL = DOLPHINS_WATERLINE;

const POD = [
  { x: 220, peak: 110, s: 1, t: 7, d: 0 },
  { x: 380, peak: 130, s: 0.8, t: 7, d: -0.6 },
  { x: 500, peak: 150, s: 0.6, t: 7, d: -3.2 },
];

/** Dolphin drawing box, in dolphin units around its centre (the leap's rotation point). */
const DB = { x: -80, y: -40, w: 150, h: 64 } as const;
/** The clip box above the waterline, as the clip path had it. */
const CLIP = { x: -200, y: -200, w: DOLPHINS_W + 400, h: WL + 200 } as const;

function Dolphin({ u, v }: { u: (n: string) => string; v: CSSProperties }) {
  return (
    <svg
      style={{ position: "absolute", left: DB.x, top: DB.y, overflow: "visible", transformOrigin: `${-DB.x}px ${-DB.y}px`, ...v }}
      className="w-leap"
      width={DB.w}
      height={DB.h}
      viewBox={`${DB.x} ${DB.y} ${DB.w} ${DB.h}`}
    >
      <defs>
        <VGrad id={u("body")} stops={[[0, "#5f7d97"], [0.6, "#7f9bb3"], [1, "#a9bfd0"]]} />
      </defs>
      <path
        d="M-58 2 Q-40 -18 -4 -18 Q26 -18 46 -6 Q56 -2 62 0 Q56 3 46 3 Q22 12 -10 10 Q-36 8 -52 6 L-66 14 L-62 4 L-72 -6 Z"
        fill={`url(#${u("body")})`}
      />
      <path d="M-50 5 Q-30 8 -10 9 Q20 10 44 3 Q30 9 0 11 Q-30 10 -50 5Z" fill="#e7eef3" />
      <path d="M-6 -17 Q2 -34 14 -36 Q8 -26 10 -16Z" fill="#4f6a82" />
      <path d="M8 6 Q2 18 -8 20 Q-2 12 -2 7Z" fill="#4f6a82" />
      <circle cx="40" cy="-5" r="1.2" fill="#1d2833" />
      <path d="M-40 -9 Q-10 -16 30 -10" stroke="#9fb6c9" strokeWidth="2" fill="none" opacity="0.45" />
    </svg>
  );
}

/** A small svg whose box is the splash's fill box, so `transform-origin: center` matches the old fill-box origin. */
function Splash({ cx, cy, box, cls, v, children }: { cx: number; cy: number; box: [number, number, number, number]; cls: string; v: CSSProperties; children: ReactNode }) {
  const [x, y, w, h] = box;
  return (
    <svg className={cls} style={{ position: "absolute", left: cx + x, top: cy + y, overflow: "visible", ...v }} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`}>
      {children}
    </svg>
  );
}

/**
 * A pod of dolphins leaping out of the sea. The box's bottom 40px are below the waterline.
 * Each dolphin and splash is its own small svg animated with transform/opacity, so the leap runs
 * on the compositor; a clipping box (the old clip path) hides the dolphin under the water.
 */
export default function Dolphins({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: "relative", width: DOLPHINS_W, height: DOLPHINS_H, pointerEvents: "none", opacity: r1((1 - n * 0.7) * 100) / 100, ...style }}
    >
      {POD.map((d, i) => {
        const v = { ["--w-t" as string]: `${d.t}s`, animationDelay: `${d.d}s` } as CSSProperties;
        const s = d.s;
        return (
          <div key={i} data-amb="">
            <div style={{ position: "absolute", left: CLIP.x, top: CLIP.y, width: CLIP.w, height: CLIP.h, overflow: "hidden" }}>
              <div style={{ position: "absolute", left: d.x - CLIP.x, top: d.peak - CLIP.y, transform: `scale(${s})`, transformOrigin: "0 0" }}>
                <Dolphin u={(k) => u(`${i}-${k}`)} v={v} />
              </div>
            </div>
            {/* splashes where it leaves and re-enters the water */}
            <Splash cx={d.x - 115 * s} cy={WL} box={[-26 * s, -5 * s, 52 * s, 10 * s]} cls="w-splash-in-el" v={v}>
              <ellipse cx="0" cy="0" rx={26 * s} ry={5 * s} fill="none" stroke="#ffffff" strokeWidth="2" />
            </Splash>
            <Splash cx={d.x + 115 * s} cy={WL} box={[-28 * s, -20 * s, 56 * s, 26 * s]} cls="w-splash-out-el" v={v}>
              <ellipse cx="0" cy="0" rx={28 * s} ry={6 * s} fill="none" stroke="#ffffff" strokeWidth="2" />
              <path d={`M${-10 * s} -2 L${-14 * s} ${-16 * s} M0 -3 L0 ${-20 * s} M${10 * s} -2 L${14 * s} ${-14 * s}`} stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
            </Splash>
          </div>
        );
      })}
    </div>
  );
}
