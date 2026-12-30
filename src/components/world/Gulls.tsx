import type { CSSProperties } from "react";
import "./world.css";
import { clamp01, r1 } from "./art";

export const GULLS_W = 640;
export const GULLS_H = 220;

const FLOCK = [
  { x: 120, y: 70, s: 1, t: 0.9, g: 9, gx: -40, gy: -10, d: 0 },
  { x: 260, y: 110, s: 0.75, t: 1.05, g: 11, gx: -30, gy: 8, d: -2 },
  { x: 420, y: 52, s: 0.6, t: 0.8, g: 8, gx: -26, gy: -6, d: -4 },
  { x: 540, y: 140, s: 0.45, t: 1.15, g: 12, gx: -20, gy: 6, d: -1 },
];

/** One gull, body centred at the origin, facing left. */
function Gull({ t }: { t: number }) {
  const v = { ["--w-t" as string]: `${t}s` } as CSSProperties;
  return (
    <g>
      {/* far wing (behind body) */}
      <path className="w-flap" style={v} d="M-2 -1 Q8 -18 30 -16 Q18 -10 8 0Z" fill="#b9c3cd" />
      {/* body */}
      <path d="M-24 0 Q-18 -6 -8 -5 L14 -3 Q24 -2 30 2 Q20 4 10 4 L-12 4 Q-20 4 -24 0Z" fill="#fbfcfd" />
      <path d="M-12 3 L10 3 Q20 3 30 2 Q20 5 10 5 L-12 5Z" fill="#d8dfe6" />
      <path d="M-24 0 L-30 1 L-24 2Z" fill="#e7b04a" />
      <circle cx="-19" cy="-1.5" r="0.9" fill="#2a3340" />
      <path d="M26 0 L34 -2 L33 3Z" fill="#e9eef2" />
      {/* near wing with dark tip */}
      <g className="w-flap" style={v}>
        <path d="M-6 -2 Q-2 -26 -22 -38 Q4 -30 12 -4Z" fill="#dfe5eb" />
        <path d="M-22 -38 Q-14 -34 -10 -28 L-13 -26 Q-16 -32 -22 -38Z" fill="#3b4656" />
        <path d="M-6 -2 Q-4 -12 -8 -20 L4 -6Z" fill="#c4ccd5" opacity="0.7" />
      </g>
    </g>
  );
}

/** A loose flock of gulls flapping and gliding. Fades out at night. */
export default function Gulls({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  return (
    <svg
      aria-hidden="true"
      className={className}
      style={{ display: "block", overflow: "visible", pointerEvents: "none", opacity: r1((1 - n * 0.85) * 100) / 100, ...style }}
      width={GULLS_W}
      height={GULLS_H}
      viewBox={`0 0 ${GULLS_W} ${GULLS_H}`}
    >
      {FLOCK.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
          <g
            className="w-glide"
            style={{ ["--w-t" as string]: `${b.g}s`, ["--w-gx" as string]: `${b.gx}px`, ["--w-gy" as string]: `${b.gy}px`, animationDelay: `${b.d}s` }}
          >
            <Gull t={b.t} />
          </g>
        </g>
      ))}
    </svg>
  );
}
