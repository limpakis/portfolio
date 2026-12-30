"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import "./world.css";
import { clamp01, r1, useUid } from "./art";
import { FocusRing, VGrad } from "./defs";

export const SKYDIVE_W = 900;
export const SKYDIVE_H = 560;
const PX = 640; // plane anchor
const PY = 84;

function Parachute({ u }: { u: (n: string) => string }) {
  const cells = ["#d23a7f", "#f3ece0", "#1f5f9e", "#f3ece0", "#d23a7f", "#f3ece0", "#1f5f9e"];
  const cw = 92 / cells.length;
  return (
    <g data-testid="parachute" transform={`translate(${PX + 10} ${PY + 40})`}>
      <g className="w-descend" style={{ ["--w-dx" as string]: "-150px", ["--w-dy" as string]: "330px" }}>
        <g className="w-sway">
          <g className="w-open">
            <clipPath id={u("canopy")}>
              <path d="M-46 0 Q-46 -22 0 -24 Q46 -22 46 0 Q36 -5 23 -4 Q12 -6 0 -5 Q-12 -6 -23 -4 Q-36 -5 -46 0Z" />
            </clipPath>
            <g clipPath={`url(#${u("canopy")})`}>
              {cells.map((c, i) => (
                <rect key={i} x={-46 + i * cw} y="-26" width={cw + 0.5} height="30" fill={c} />
              ))}
              <rect x="-46" y="-26" width="92" height="8" fill="#ffffff" opacity="0.18" />
              <rect x="-46" y="-8" width="92" height="8" fill="#0d2440" opacity="0.15" />
            </g>
            <g stroke="#55606e" strokeWidth="0.6" opacity="0.8">
              <path d="M-44 -1 L-3 52 M-23 -4 L-2 52 M0 -5 L0 52 M23 -4 L2 52 M44 -1 L3 52" />
            </g>
          </g>
          {/* jumper */}
          <g transform="translate(0 52)">
            <circle cx="0" cy="2" r="4" fill="#1f2a36" />
            <path d="M-4 6 L4 6 L5 20 L-5 20Z" fill="#e8743b" />
            <rect x="-3.4" y="6" width="6.8" height="9" rx="1.5" fill="#1f2a36" opacity="0.85" />
            <path d="M-4 20 L-6 30 L-3 30 L-1 21Z M4 20 L6 30 L3 30 L1 21Z" fill="#c95d2d" />
            <path d="M-4 8 L-9 1 M4 8 L9 1" stroke="#e8743b" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </g>
  );
}

/**
 * A small high-wing plane towing a banner. Clicking it calls `onClick`;
 * when `dropped` a skydiver opens a parachute and drifts down.
 */
export default function SkydivePlane({
  onClick,
  dropped,
  night = 0,
  className,
  style,
}: {
  onClick: () => void;
  dropped: boolean;
  night?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const u = useUid();
  const n = clamp01(night);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <svg
      className={className}
      style={{ display: "block", overflow: "visible", ...style }}
      width={SKYDIVE_W}
      height={SKYDIVE_H}
      viewBox={`0 0 ${SKYDIVE_W} ${SKYDIVE_H}`}
      preserveAspectRatio="xMidYMin meet"
    >
      <defs>
        <VGrad id={u("body")} stops={[[0, "#ffffff"], [1, "#dfe5ec"]]} />
        <VGrad id={u("cloth")} stops={[[0, "#fffdf7"], [1, "#efe8da"]]} />
        <VGrad id={u("wing")} stops={[[0, "#f7f9fb"], [1, "#d5dde6"]]} />
      </defs>
      <g
        data-testid="skydive-plane"
        role="button"
        tabIndex={0}
        aria-label="Plane towing a banner: Next adventure: skydiving. Click to jump."
        onClick={onClick}
        onKeyDown={onKey}
        style={{ cursor: "pointer", outline: "none", pointerEvents: "auto" }}
        opacity={r1((1 - n * 0.5) * 100) / 100}
      >
        <rect x="100" y="28" width="680" height="110" fill="transparent" />
        <FocusRing x={96} y={24} width={688} height={118} />
        {/* tow line */}
        <path d={`M${PX - 58} ${PY + 6} Q${PX - 90} ${PY + 12} 522 ${PY + 2}`} stroke="#8d97a3" strokeWidth="1.2" fill="none" />
        {/* banner */}
        <g className="w-wave">
          <path d="M140 60 L512 62 L512 108 L140 110 Q132 85 140 60Z" fill={`url(#${u("cloth")})`} />
          <path d="M140 60 Q148 85 140 110 Q132 85 140 60Z" fill="#d23a7f" />
          <rect x="512" y="62" width="5" height="46" fill="#cfc6b6" />
          <path d="M150 104 L512 102 L512 108 L140 110Z" fill="#c8bca7" opacity="0.4" />
          <text x="326" y="92" textAnchor="middle" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="21" fontWeight="700" letterSpacing="0.3" fill="#173f6b">
            Next adventure: skydiving
          </text>
        </g>
        {/* plane, nose to the right */}
        <g transform={`translate(${PX} ${PY})`}>
          <circle cx="-72" cy="-31" r="1.8" fill="#e04a3a" />
          {/* tail */}
          <path d="M-62 -2 L-74 -30 L-62 -30 L-44 -6Z" fill={`url(#${u("wing")})`} />
          <path d="M-74 -30 L-62 -30 L-58 -22 L-71 -22Z" fill="#1f5f9e" />
          <path d="M-66 0 L-48 -2 L-46 4 L-64 4Z" fill="#cfd8e2" />
          {/* fuselage */}
          <path d="M-64 -4 Q-30 -14 20 -14 Q44 -14 52 -4 Q54 4 46 8 Q10 12 -40 6 Q-60 3 -64 -4Z" fill={`url(#${u("body")})`} />
          <path d="M-62 0 Q-20 2 48 2 L47 5 Q0 8 -50 5Z" fill="#1f5f9e" />
          <path d="M-60 -2 Q-20 -3 50 -3 L50 -1.5 Q-20 -1 -60 -0.5Z" fill="#d23a7f" />
          {/* cabin windows */}
          <path d="M6 -12 L22 -12 Q30 -11 34 -5 L6 -5Z" fill="#35577a" />
          <path d="M-14 -12 L3 -12 L3 -5 L-14 -5Z" fill="#35577a" />
          <path d="M8 -11 L12 -11 L9 -6 L7 -6Z" fill="#ffffff" opacity="0.4" />
          {/* wing (high) + strut */}
          <path d="M-22 -16 L34 -16 Q38 -15 36 -12 L-22 -12Z" fill={`url(#${u("wing")})`} />
          <path d="M-4 -12 L10 6" stroke="#aab4bf" strokeWidth="1.6" />
          {/* gear */}
          <path d="M4 8 L-2 18 M28 6 L30 16" stroke="#56606c" strokeWidth="1.6" />
          <circle cx="-2" cy="19" r="3.4" fill="#2b333d" />
          <circle cx="30" cy="17" r="2.6" fill="#2b333d" />
          {/* nose + propeller */}
          <path d="M50 -8 Q58 -6 58 0 Q58 4 50 5Z" fill="#c8d2dc" />
          <g transform="translate(60 -1)">
            <ellipse className="w-prop" cx="0" cy="0" rx="1.6" ry="15" fill="#3b4552" opacity="0.55" />
            <ellipse cx="0" cy="0" rx="1.2" ry="15" fill="#c9d3de" opacity="0.25" />
            <circle r="2.2" fill="#d23a7f" />
          </g>
        </g>
      </g>
      {dropped && <Parachute u={u} />}
    </svg>
  );
}
