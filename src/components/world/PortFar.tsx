import type { CSSProperties } from "react";
import { clamp01, nightLayer, profile, rectPath, r1, useUid } from "./art";
import { Grain, VGrad } from "./defs";
import { BUILDINGS, CRANES, PORT_FAR_H, PORT_FAR_W, farRange, nearRange } from "./port-data";

export { PORT_FAR_H, PORT_FAR_W };
const W = PORT_FAR_W;
const H = PORT_FAR_H;

const TONES = ["#e2cdbd", "#d8c0b1", "#eadacb", "#cdb8b4", "#e6d3bf"];

/**
 * The city as a few paths instead of thousands of rects. Buildings in one row never overlap
 * (each starts after the previous one ends), so within a row every building's face, side shade
 * and roof line can share one path per colour; rows still paint back to front.
 */
const CITY_ROWS = [0, 1, 2].map((row) => {
  const list = BUILDINGS.filter((b) => b.row === row);
  const faces = TONES.map((tone, t) =>
    list
      .filter((b) => Math.floor(b.tone * TONES.length) === t)
      .map((b) => rectPath(b.x, b.y - b.h, b.w, b.h) + (b.roof > 0.7 ? rectPath(b.x + b.w * 0.2, b.y - b.h - 3, b.w * 0.3, 3) : ""))
      .join(""),
  );
  const shade = list.map((b) => { const side = Math.max(3, b.w * 0.18); return rectPath(b.x + b.w - side, b.y - b.h, side, b.h); }).join("");
  const top = list.map((b) => rectPath(b.x, b.y - b.h, b.w, 1.6)).join("");
  return { faces, shade, top };
});
const LIT = BUILDINGS.flatMap((b) => b.win.filter((w) => w.lit).map((w, j) => ({ ...w, warm: j % 4 !== 0 })));
const WINDOWS_WARM = LIT.filter((w) => w.warm).map((w) => rectPath(w.x, w.y, 2.6, 3)).join("");
const WINDOWS_WHITE = LIT.filter((w) => !w.warm).map((w) => rectPath(w.x, w.y, 2.6, 3)).join("");
const CONTAINER_COLORS = ["#b8645a", "#5f7f9e", "#c79a55", "#6f8f7a", "#9a6a8a"];
const CONTAINERS = CONTAINER_COLORS.map((c, k) =>
  Array.from({ length: 70 }, (_, i) => i)
    .filter((i) => (i * 7) % 5 === k)
    .map((i) => rectPath(3760 + (i % 35) * 40, H - 8 - Math.floor(i / 35) * 7 - 7, 36, 7))
    .join(""),
);

function Crane({ x, h, boomLeft }: { x: number; h: number; boomLeft: boolean }) {
  const y = H;
  const legW = 38;
  const top = y - h;
  const dir = boomLeft ? -1 : 1;
  const steel = "#6d6f8c";
  const accent = "#b8645a";
  return (
    <g>
      {/* gantry legs */}
      <path d={`M${x} ${y}L${x + 4} ${top + 50}L${x + 8} ${top + 50}L${x + 6} ${y}Z`} fill={steel} />
      <path d={`M${x + legW} ${y}L${x + legW - 4} ${top + 50}L${x + legW - 8} ${top + 50}L${x + legW - 6} ${y}Z`} fill={steel} />
      <rect x={x} y={y - 56} width={legW} height="4" fill={steel} />
      <path d={`M${x + 4} ${y - 52}L${x + legW - 4} ${top + 56}`} stroke={steel} strokeWidth="2" />
      <rect x={x - 2} y={top + 46} width={legW + 4} height="8" fill={accent} />
      {/* A-frame */}
      <path d={`M${x + 6} ${top + 46}L${x + legW / 2} ${top}L${x + legW - 6} ${top + 46}`} stroke={steel} strokeWidth="3" fill="none" />
      {/* boom */}
      <rect x={dir < 0 ? x - 120 : x - 20} y={top + 34} width={legW + 140} height="6" fill={steel} />
      <path d={`M${x + legW / 2} ${top}L${x + legW / 2 + dir * 120} ${top + 34}`} stroke={steel} strokeWidth="1.6" />
      <path d={`M${x + legW / 2} ${top}L${x + legW / 2 - dir * 40} ${top + 34}`} stroke={steel} strokeWidth="1.6" />
      <rect x={x + 6} y={top + 26} width="16" height="12" fill="#e9e1d8" />
      <rect x={x + legW / 2 + dir * 70 - 6} y={top + 40} width="12" height="7" fill={accent} />
      <rect x={x + legW / 2 + dir * 70 - 0.5} y={top + 47} width="1" height="40" fill={steel} opacity="0.7" />
    </g>
  );
}

/** Background of the city port: hazy mountains, a dense unnamed city, container cranes. Bottom edge sits on the horizon. */
export default function PortFar({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  const far = profile(farRange, 0, W, 30, H);
  const near = profile(nearRange, 0, W, 24, H);
  return (
    <div aria-hidden="true" className={className} style={{ position: "relative", width: W, height: H, pointerEvents: "none", ...style }}>
      <svg style={{ display: "block" }} width={W} height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax meet">
        <defs>
          <VGrad id={u("far")} stops={[[0, "#a09cbc"], [1, "#d2bfc6"]]} />
          <VGrad id={u("near")} stops={[[0, "#8c88aa"], [1, "#bba8b6"]]} />
          <VGrad id={u("haze")} stops={[[0, "#f3d6c4", 0], [1, "#f3d6c4", 0.55]]} />
          <linearGradient id={u("rim")} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffd3a8" stopOpacity="0.25" />
            <stop offset="1" stopColor="#ffd3a8" stopOpacity="0" />
          </linearGradient>
          <Grain id={u("grain")} seed={44} color="#3a3350" opacity={0.08} />
          <mask id={u("mask")} style={{ maskType: "alpha" }}>
            <use href={`#${u("scene")}`} />
          </mask>
        </defs>
        <g id={u("scene")}>
          <path d={far} fill={`url(#${u("far")})`} />
          <path d={near} fill={`url(#${u("near")})`} />
          <path d={near} fill={`url(#${u("grain")})`} />
          <rect x="0" y={H - 110} width={W} height="110" fill={`url(#${u("haze")})`} />
          {CITY_ROWS.map((r, i) => (
            <g key={i}>
              {r.faces.map((d, t) => d && <path key={t} d={d} fill={TONES[t]} />)}
              <path d={r.shade} fill="#a596ab" opacity="0.55" />
              <path d={r.top} fill="#f6eadf" />
            </g>
          ))}
          <rect x="0" y={H - 60} width={W} height="60" fill={`url(#${u("haze")})`} opacity="0.6" />
          {CONTAINERS.map((d, k) => (
            <path key={k} d={d} fill={CONTAINER_COLORS[k]} opacity="0.85" />
          ))}
          {CRANES.map((c) => (
            <Crane key={c.x} {...c} />
          ))}
        </g>
        {n > 0 && <rect width={W} height={H} fill="#1a2348" mask={`url(#${u("mask")})`} opacity={r1(n * 0.78 * 100) / 100} />}
      </svg>
      {n > 0 && (
        <svg style={nightLayer(r1(n * 100) / 100)} width={W} height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMinYMax meet">
          <path d={WINDOWS_WARM} fill="#ffd58c" />
          <path d={WINDOWS_WHITE} fill="#fff1cf" />
        </svg>
      )}
    </div>
  );
}
