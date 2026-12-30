import type { CSSProperties, ReactNode } from "react";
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

/** Gull parts in gull units (body centred at the origin, facing left). Each part is its own small
 *  svg so the wing beat and the glide run on the compositor, never repainting the art around them.
 *  `box` is the part's fill box: a wing svg is exactly that box, so `transform-origin: 50% 100%`
 *  is the wing root, as `transform-box: fill-box` was when the wings were svg children. */
type Part = { box: [number, number, number, number]; flap?: boolean; body: ReactNode };

const FAR_WING: Part = {
  box: [-2, -16.211, 32, 16.211],
  flap: true,
  body: <path d="M-2 -1 Q8 -18 30 -16 Q18 -10 8 0Z" fill="#b9c3cd" />,
};
const BODY: Part = {
  box: [-30, -6, 64, 12],
  body: (
    <>
      <path d="M-24 0 Q-18 -6 -8 -5 L14 -3 Q24 -2 30 2 Q20 4 10 4 L-12 4 Q-20 4 -24 0Z" fill="#fbfcfd" />
      <path d="M-12 3 L10 3 Q20 3 30 2 Q20 5 10 5 L-12 5Z" fill="#d8dfe6" />
      <path d="M-24 0 L-30 1 L-24 2Z" fill="#e7b04a" />
      <circle cx="-19" cy="-1.5" r="0.9" fill="#2a3340" />
      <path d="M26 0 L34 -2 L33 3Z" fill="#e9eef2" />
    </>
  ),
};
const NEAR_WING: Part = {
  box: [-22, -38, 34, 36],
  flap: true,
  body: (
    <>
      <path d="M-6 -2 Q-2 -26 -22 -38 Q4 -30 12 -4Z" fill="#dfe5eb" />
      <path d="M-22 -38 Q-14 -34 -10 -28 L-13 -26 Q-16 -32 -22 -38Z" fill="#3b4656" />
      <path d="M-6 -2 Q-4 -12 -8 -20 L4 -6Z" fill="#c4ccd5" opacity="0.7" />
    </>
  ),
};

function PartSvg({ part, t }: { part: Part; t: number }) {
  const [x, y, w, h] = part.box;
  return (
    <svg
      className={part.flap ? "w-flap-el" : undefined}
      style={{ position: "absolute", left: x, top: y, overflow: "visible", ...(part.flap ? { ["--w-t" as string]: `${t}s` } : null) }}
      width={w}
      height={h}
      viewBox={`${x} ${y} ${w} ${h}`}
    >
      {part.body}
    </svg>
  );
}

/** A loose flock of gulls flapping and gliding. Fades out at night. */
export default function Gulls({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: "relative", width: GULLS_W, height: GULLS_H, pointerEvents: "none", opacity: r1((1 - n * 0.85) * 100) / 100, ...style }}
    >
      {FLOCK.map((b, i) => (
        <div key={i} data-amb="" style={{ position: "absolute", left: b.x, top: b.y, transform: `scale(${b.s})`, transformOrigin: "0 0" }}>
          <div
            className="w-glide"
            style={{ position: "absolute", left: 0, top: 0, ["--w-t" as string]: `${b.g}s`, ["--w-gx" as string]: `${b.gx}px`, ["--w-gy" as string]: `${b.gy}px`, animationDelay: `${b.d}s` }}
          >
            <PartSvg part={FAR_WING} t={b.t} />
            <PartSvg part={BODY} t={b.t} />
            <PartSvg part={NEAR_WING} t={b.t} />
          </div>
        </div>
      ))}
    </div>
  );
}
