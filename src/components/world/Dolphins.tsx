import type { CSSProperties } from "react";
import "./world.css";
import { clamp01, r1, useUid } from "./art";
import { VGrad } from "./defs";

export const DOLPHINS_W = 640;
export const DOLPHINS_H = 240;
/** Water surface inside the Dolphins svg (align with the sea). */
export const DOLPHINS_WATERLINE = 200;
const WL = DOLPHINS_WATERLINE;

const POD = [
  { x: 220, peak: 110, s: 1, t: 7, d: 0 },
  { x: 380, peak: 130, s: 0.8, t: 7, d: -0.6 },
  { x: 500, peak: 150, s: 0.6, t: 7, d: -3.2 },
];

function Dolphin({ u }: { u: (n: string) => string }) {
  return (
    <g>
      <path
        d="M-58 2 Q-40 -18 -4 -18 Q26 -18 46 -6 Q56 -2 62 0 Q56 3 46 3 Q22 12 -10 10 Q-36 8 -52 6 L-66 14 L-62 4 L-72 -6 Z"
        fill={`url(#${u("body")})`}
      />
      <path d="M-50 5 Q-30 8 -10 9 Q20 10 44 3 Q30 9 0 11 Q-30 10 -50 5Z" fill="#e7eef3" />
      <path d="M-6 -17 Q2 -34 14 -36 Q8 -26 10 -16Z" fill="#4f6a82" />
      <path d="M8 6 Q2 18 -8 20 Q-2 12 -2 7Z" fill="#4f6a82" />
      <circle cx="40" cy="-5" r="1.2" fill="#1d2833" />
      <path d="M-40 -9 Q-10 -16 30 -10" stroke="#9fb6c9" strokeWidth="2" fill="none" opacity="0.45" />
    </g>
  );
}

/** A pod of dolphins leaping out of the sea. The svg's bottom 40px are below the waterline. */
export default function Dolphins({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  return (
    <svg
      aria-hidden="true"
      className={className}
      style={{ display: "block", overflow: "visible", pointerEvents: "none", opacity: r1((1 - n * 0.7) * 100) / 100, ...style }}
      width={DOLPHINS_W}
      height={DOLPHINS_H}
      viewBox={`0 0 ${DOLPHINS_W} ${DOLPHINS_H}`}
    >
      <defs>
        <VGrad id={u("body")} stops={[[0, "#5f7d97"], [0.6, "#7f9bb3"], [1, "#a9bfd0"]]} />
        <clipPath id={u("above")}>
          <rect x="-200" y="-200" width={DOLPHINS_W + 400} height={WL + 200} />
        </clipPath>
      </defs>
      {POD.map((d, i) => {
        const v = { ["--w-t" as string]: `${d.t}s`, animationDelay: `${d.d}s` } as CSSProperties;
        return (
          <g key={i}>
            <g clipPath={`url(#${u("above")})`}>
              <g transform={`translate(${d.x} ${d.peak}) scale(${d.s})`}>
                <g className="w-leap" style={v}>
                  <Dolphin u={u} />
                </g>
              </g>
            </g>
            {/* splashes where it leaves and re-enters the water */}
            <g transform={`translate(${d.x - 115 * d.s} ${WL})`}>
              <ellipse className="w-splash-in" style={v} cx="0" cy="0" rx={26 * d.s} ry={5 * d.s} fill="none" stroke="#ffffff" strokeWidth="2" />
            </g>
            <g transform={`translate(${d.x + 115 * d.s} ${WL})`}>
              <g className="w-splash-out" style={v}>
                <ellipse cx="0" cy="0" rx={28 * d.s} ry={6 * d.s} fill="none" stroke="#ffffff" strokeWidth="2" />
                <path d={`M${-10 * d.s} -2 L${-14 * d.s} ${-16 * d.s} M0 -3 L0 ${-20 * d.s} M${10 * d.s} -2 L${14 * d.s} ${-14 * d.s}`} stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
