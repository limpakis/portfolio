import type { CSSProperties } from "react";
import "./world.css";
import { circlePath, clamp01, rng, rrectPath, r1, useUid } from "./art";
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

/** Reflections twinkle in two interleaved groups, half a period apart; each group is one composited svg. */
const REFLECT_GROUPS = [
  { t: 3, delay: 0 },
  { t: 3, delay: -1.5 },
].map((g, k) => {
  const mine = REFLECTIONS.filter((_, i) => i % 2 === k);
  const path = (c: string) => mine.filter((r) => r.c === c).map((r) => rrectPath(r.x, r.y - H, r.w, 1.6, 0.8)).join("");
  return { ...g, warm: path("#ffcf86"), white: path("#fff2d6") };
});
const HILL_WARM = HILL_LIGHTS.filter((l) => l.warm).map((l) => circlePath(l.x, l.y, l.r)).join("");
const HILL_COOL = HILL_LIGHTS.filter((l) => !l.warm).map((l) => circlePath(l.x, l.y, l.r)).join("");
/** Crane beacons share one box: from the first to the last crane, around the beacon line. */
const BEACON_X0 = CRANES[0].x + 19 - 10;
const BEACON_X1 = CRANES[CRANES.length - 1].x + 19 + 10;
const BEACON_Y0 = Math.min(...CRANES.map((c) => H - c.h)) - 10;
const BEACON_Y1 = Math.max(...CRANES.map((c) => H - c.h)) + 10;

/**
 * Night glow over the port city: skyline haze, lights climbing the hills, crane beacons and
 * reflections on the water. Overlay on PortFar with the same left edge and its horizon
 * (y = PORT_FAR_H) aligned; the bottom CITY_LIGHTS_REFLECT px hang below the horizon.
 * The twinkling parts are separate small svgs animated with opacity (compositor only).
 */
export default function CityLights({ night = 0, className, style }: { night?: number; className?: string; style?: CSSProperties }) {
  const n = clamp01(night);
  const u = useUid();
  const abs: CSSProperties = { position: "absolute", left: 0, top: 0, display: "block", overflow: "visible" };
  // the whole overlay fades with `night`: the twinkle range is scaled by it instead of a group opacity
  const twinkle = (t: number, delay: number, o1: number, o2: number): CSSProperties => ({
    ["--w-t" as string]: `${t}s`,
    animationDelay: `${delay}s`,
    ["--w-o1" as string]: String(r1(o1 * n * 100) / 100),
    ["--w-o2" as string]: String(r1(o2 * n * 100) / 100),
  });
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{ position: "relative", width: CITY_LIGHTS_W, height: CITY_LIGHTS_H, pointerEvents: "none", ...style }}
    >
      <svg
        className="w-fade"
        style={{ ...abs, opacity: n }}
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
          <Glow id={u("warm")} color="#ffc070" />
        </defs>
        <rect x="0" y={H - 120} width={CITY_LIGHTS_W} height="120" fill={`url(#${u("band")})`} />
        {[600, 1500, 2400, 3300, 4400, 5400].map((x, i) => (
          <ellipse key={x} cx={x} cy={H - 12} rx={420 + (i % 2) * 160} ry="60" fill={`url(#${u("warm")})`} opacity="0.35" />
        ))}
        <path d={HILL_WARM} fill="#ffd590" opacity="0.9" />
        <path d={HILL_COOL} fill="#f4f1ff" opacity="0.9" />
        {CRANES.map((c) => (
          <g key={c.x}>
            <circle cx={c.x + 19} cy={H - c.h} r="1.6" fill="#ff6a5a" />
            <circle cx={c.x + 19} cy={H - 60} r="26" fill={`url(#${u("warm")})`} opacity="0.5" />
          </g>
        ))}
      </svg>
      {n > 0 && (
        <>
          <svg
            className="w-shimmer"
            style={{ ...abs, left: BEACON_X0, top: BEACON_Y0, ...twinkle(2.4, 0, 0.2, 1) }}
            width={BEACON_X1 - BEACON_X0}
            height={BEACON_Y1 - BEACON_Y0}
            viewBox={`${BEACON_X0} ${BEACON_Y0} ${BEACON_X1 - BEACON_X0} ${BEACON_Y1 - BEACON_Y0}`}
          >
            <defs>
              <Glow id={u("red")} color="#ff4a3a" />
            </defs>
            {CRANES.map((c) => (
              <circle key={c.x} cx={c.x + 19} cy={H - c.h} r="9" fill={`url(#${u("red")})`} />
            ))}
          </svg>
          {REFLECT_GROUPS.map((g, k) => (
            <svg
              key={k}
              className="w-shimmer"
              style={{ ...abs, top: H, ...twinkle(g.t, g.delay, 0.2, 0.8) }}
              width={CITY_LIGHTS_W}
              height={CITY_LIGHTS_REFLECT}
              viewBox={`0 0 ${CITY_LIGHTS_W} ${CITY_LIGHTS_REFLECT}`}
            >
              <path d={g.warm} fill="#ffcf86" />
              <path d={g.white} fill="#fff2d6" />
            </svg>
          ))}
        </>
      )}
    </div>
  );
}
