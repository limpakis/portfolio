import type { CSSProperties } from "react";
import "./world.css";
import { clamp01, rng, r1, useUid } from "./art";
import { Glow } from "./defs";
import { CRANES, HILL_LIGHTS, PORT_FAR_H, PORT_FAR_W } from "./port-data";

/** CityLights is PortFar's size plus a strip below the horizon for reflections. */
export const CITY_LIGHTS_W = PORT_FAR_W;
export const CITY_LIGHTS_REFLECT = 90;
export const CITY_LIGHTS_H = PORT_FAR_H + CITY_LIGHTS_REFLECT;
const H = PORT_FAR_H;

const REFLECTIONS = (() => {
  const rand = rng(808);
  return Array.from({ length: 220 }, () => ({
    x: r1(rand() * PORT_FAR_W),
    y: r1(H + 3 + Math.pow(rand(), 1.3) * (CITY_LIGHTS_REFLECT - 8)),
    w: r1(4 + rand() * 14),
    t: r1(2 + rand() * 3),
    c: rand() > 0.25 ? "#ffcf86" : "#fff2d6",
  }));
})();

/**
 * Night glow over the port city: skyline haze, lights climbing the hills, crane beacons and
 * reflections on the water. Overlay on PortFar with the same left edge and its horizon
 * (y = PORT_FAR_H) aligned; the bottom CITY_LIGHTS_REFLECT px hang below the horizon.
 */
export default function CityLights({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  return (
    <svg
      aria-hidden="true"
      className={`w-fade ${className ?? ""}`}
      style={{ display: "block", opacity: n, pointerEvents: "none", ...style }}
      width={CITY_LIGHTS_W}
      height={CITY_LIGHTS_H}
      viewBox={`0 0 ${CITY_LIGHTS_W} ${CITY_LIGHTS_H}`}
      preserveAspectRatio="xMinYMax meet"
    >
      <defs>
        <linearGradient id={u("band")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb870" stopOpacity="0" />
          <stop offset="0.75" stopColor="#ffb870" stopOpacity="0.28" />
          <stop offset="1" stopColor="#ffcf96" stopOpacity="0.4" />
        </linearGradient>
        <Glow id={u("red")} color="#ff4a3a" />
        <Glow id={u("warm")} color="#ffc070" />
      </defs>
      <rect x="0" y={H - 120} width={CITY_LIGHTS_W} height="120" fill={`url(#${u("band")})`} />
      {[600, 1500, 2400, 3300, 4400, 5400].map((x, i) => (
        <ellipse key={x} cx={x} cy={H - 12} rx={420 + (i % 2) * 160} ry="60" fill={`url(#${u("warm")})`} opacity="0.35" />
      ))}
      {HILL_LIGHTS.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={l.warm ? "#ffd590" : "#f4f1ff"} opacity="0.9" />
      ))}
      {CRANES.map((c, i) => (
        <g key={c.x}>
          <circle cx={c.x + 19} cy={H - c.h} r="9" fill={`url(#${u("red")})`} className="w-shimmer" style={{ ["--w-t" as string]: `${2 + (i % 3) * 0.4}s`, ["--w-o1" as string]: "0.2", ["--w-o2" as string]: "1" }} />
          <circle cx={c.x + 19} cy={H - c.h} r="1.6" fill="#ff6a5a" />
          <circle cx={c.x + 19} cy={H - 60} r="26" fill={`url(#${u("warm")})`} opacity="0.5" />
        </g>
      ))}
      {REFLECTIONS.map((r, i) => (
        <rect
          key={i}
          className="w-shimmer"
          style={{ ["--w-t" as string]: `${r.t}s`, ["--w-o1" as string]: "0.2", ["--w-o2" as string]: "0.8" }}
          x={r.x}
          y={r.y}
          width={r.w}
          height="1.6"
          rx="0.8"
          fill={r.c}
        />
      ))}
    </svg>
  );
}
