"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import "./world.css";
import { clamp01, nightLayer, r1, useUid } from "./art";
import { FocusRing, Glow, VGrad } from "./defs";

export const PADEL_W = 760;
export const PADEL_H = 300;
const G = 272; // ground line
const BALL = { x: 380, y: 226 };

/**
 * Side view of an outdoor padel court with glass end walls and mesh.
 * Clicking (or Enter/Space on) the rally zone hits the ball: calls `onHit`.
 */
export default function PadelCourt({
  onHit,
  hits,
  night = 0,
  className,
  style,
}: {
  onHit: () => void;
  hits: number;
  night?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const n = clamp01(night);
  const u = useUid();
  const posts = Array.from({ length: 15 }, (_, i) => 30 + i * 50);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onHit();
    }
  };
  return (
    <div className={className} style={{ position: "relative", width: PADEL_W, height: PADEL_H, ...style }}>
      <svg
        style={{ display: "block", overflow: "visible" }}
        width={PADEL_W}
        height={PADEL_H}
        viewBox={`0 0 ${PADEL_W} ${PADEL_H}`}
        preserveAspectRatio="xMidYMax meet"
        role="group"
        aria-label={`Padel court. Rally: ${hits}`}
      >
        <defs>
          <VGrad id={u("court")} stops={[[0, "#3b7cc4"], [1, "#225c99"]]} />
          <VGrad id={u("glass")} stops={[[0, "#d8ecf6", 0.55], [1, "#b9d9ea", 0.35]]} />
          <VGrad id={u("board")} stops={[[0, "#26313f"], [1, "#1b2430"]]} />
          <radialGradient id={u("ball")} cx="0.35" cy="0.35" r="0.7">
            <stop offset="0" stopColor="#f6ff9c" />
            <stop offset="1" stopColor="#b9d21f" />
          </radialGradient>
          <pattern id={u("mesh")} width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M0 8 L8 0 M-2 2 L2 -2 M6 10 L10 6" stroke="#3a4656" strokeWidth="0.7" opacity="0.5" />
            <path d="M0 0 L8 8" stroke="#3a4656" strokeWidth="0.7" opacity="0.35" />
          </pattern>
          <Glow id={u("flood")} color="#fff2cf" />
          <radialGradient id={u("shadow")}>
            <stop offset="0" stopColor="#1d2a1a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#1d2a1a" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* ground and court */}
        <ellipse cx="380" cy={G + 4} rx="400" ry="14" fill={`url(#${u("shadow")})`} />
        <rect x="0" y={G - 30} width={PADEL_W} height="34" rx="3" fill="#d9cdb3" />
        <path d={`M40 ${G - 30}L720 ${G - 30}L740 ${G}L20 ${G}Z`} fill={`url(#${u("court")})`} />
        <g fill="#f4f7fb" opacity="0.9">
          <rect x="30" y={G - 15.5} width="700" height="1.6" />
          <path d={`M178 ${G - 30}L180 ${G - 30}L176 ${G}L174 ${G}Z`} />
          <path d={`M580 ${G - 30}L582 ${G - 30}L586 ${G}L584 ${G}Z`} />
          <path d={`M40 ${G - 30}L720 ${G - 30}L721 ${G - 28.6}L39 ${G - 28.6}Z`} />
        </g>

        {/* back fence: mesh in the middle, glass at both ends */}
        <rect x="30" y="60" width="700" height={G - 90} fill={`url(#${u("mesh")})`} />
        <rect x="30" y="118" width="130" height={G - 148} fill={`url(#${u("glass")})`} />
        <rect x="600" y="118" width="130" height={G - 148} fill={`url(#${u("glass")})`} />
        <path d={`M60 ${G - 32}L110 118L124 118L74 ${G - 32}Z`} fill="#ffffff" opacity="0.35" />
        <path d={`M630 ${G - 32}L680 118L690 118L640 ${G - 32}Z`} fill="#ffffff" opacity="0.35" />
        {posts.map((x) => (
          <rect key={x} x={x - 1.5} y="58" width="3" height={G - 88} fill="#2f3a48" />
        ))}
        <rect x="28" y="58" width="704" height="3" fill="#2f3a48" />
        <rect x="28" y="116" width="134" height="3" fill="#2f3a48" />
        <rect x="598" y="116" width="134" height="3" fill="#2f3a48" />
        {/* floodlights */}
        {[30, 730].map((x) => (
          <g key={x}>
            <rect x={x - 2} y="20" width="4" height="40" fill="#2f3a48" />
            <rect x={x - 10} y="16" width="20" height="7" rx="2" fill="#3b4757" />
          </g>
        ))}

        {/* net */}
        <rect x="377" y={G - 66} width="4" height="52" fill="#2f3a48" />
        <rect x="380" y={G - 64} width="3" height="32" fill={`url(#${u("mesh")})`} />
        <rect x="371" y={G - 64} width="20" height="3" fill="#f4f7fb" />
        <rect x="371" y={G - 64} width="20" height="34" fill={`url(#${u("mesh")})`} />
        <rect x="389" y={G - 66} width="3" height="40" fill="#2f3a48" />

        {/* rackets resting on the glass */}
        <g transform={`translate(690 ${G - 32}) rotate(-12)`}>
          <rect x="-1.6" y="-30" width="3.2" height="22" rx="1.5" fill="#1f2630" />
          <ellipse cx="0" cy="-44" rx="13" ry="16" fill="#e2563f" />
          <ellipse cx="0" cy="-44" rx="9" ry="12" fill="#c94430" />
        </g>
        <g transform={`translate(708 ${G - 32}) rotate(8)`}>
          <rect x="-1.6" y="-30" width="3.2" height="22" rx="1.5" fill="#1f2630" />
          <ellipse cx="0" cy="-44" rx="13" ry="16" fill="#2a6fb5" />
          <ellipse cx="0" cy="-44" rx="9" ry="12" fill="#22599a" />
        </g>

        {/* scoreboard: the court's aria-label already reads the rally count */}
        <g transform="translate(58 24)" aria-hidden="true">
          <rect x="0" y="0" width="150" height="50" rx="8" fill={`url(#${u("board")})`} />
          <rect x="0" y="0" width="150" height="50" rx="8" fill="none" stroke="#3d4b5e" strokeWidth="1.5" />
          <text x="14" y="18" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="10" fontWeight="600" letterSpacing="1.6" fill="#9fb4c9">
            PADEL
          </text>
          <text data-testid="padel-rally" x="14" y="40" fontFamily="ui-sans-serif, system-ui, sans-serif" fontSize="19" fontWeight="700" fill="#f6f8fb">
            {`Rally: ${hits}`}
          </text>
        </g>


        {/* the ball: static hit zone (stable box for clicks), animated ball inside */}
        <g
          data-testid="padel-ball"
          role="button"
          tabIndex={0}
          aria-label={`Hit the padel ball. Rally: ${hits}`}
          onClick={onHit}
          onKeyDown={onKey}
          style={{ cursor: "pointer", outline: "none", pointerEvents: "auto" }}
        >
          <rect x={BALL.x - 200} y={BALL.y - 115} width="400" height="135" fill="transparent" />
          <FocusRing x={BALL.x - 204} y={BALL.y - 119} width={408} height={143} />
          <ellipse cx={BALL.x} cy={G - 12} rx="150" ry="3" fill="#0f2c4d" opacity="0.15" />
          <g transform={`translate(${BALL.x} ${BALL.y})`}>
            <g className="w-rally">
              <circle r="16" fill="#f6ff9c" opacity="0.18" />
              <circle r="7.5" fill={`url(#${u("ball")})`} />
              <path d="M-6 -3 Q0 1 6 -3 M-6 3 Q0 -1 6 3" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.8" />
              {hits > 0 && <circle key={hits} className="w-pop" r="10" fill="none" stroke="#f6ff9c" strokeWidth="2" />}
            </g>
          </g>
        </g>
      </svg>
      {/* night: floodlights (their own svg, faded with CSS opacity) */}
      {n > 0 && (
        <svg
          aria-hidden="true"
          style={{ ...nightLayer(r1(n * 100) / 100), overflow: "visible", pointerEvents: "none" }}
          width={PADEL_W}
          height={PADEL_H}
          viewBox={`0 0 ${PADEL_W} ${PADEL_H}`}
          preserveAspectRatio="xMidYMax meet"
        >
          <circle cx="30" cy="22" r="70" fill={`url(#${u("flood")})`} />
          <circle cx="730" cy="22" r="70" fill={`url(#${u("flood")})`} />
          <path d={`M20 22 L-20 ${G} L300 ${G}Z`} fill="#fff2cf" opacity="0.12" />
          <path d={`M740 22 L460 ${G} L780 ${G}Z`} fill="#fff2cf" opacity="0.12" />
        </svg>
      )}
    </div>
  );
}
