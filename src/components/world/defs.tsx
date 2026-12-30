import { rng, r1 } from "./art";

/** Fine speckle texture, used as a second fill over shapes. */
export function Grain({
  id,
  seed = 7,
  size = 96,
  count = 70,
  color = "#3b2a17",
  opacity = 0.07,
}: {
  id: string;
  seed?: number;
  size?: number;
  count?: number;
  color?: string;
  opacity?: number;
}) {
  const rand = rng(seed);
  const dots = Array.from({ length: count }, () => ({
    x: r1(rand() * size),
    y: r1(rand() * size),
    r: r1(0.5 + rand() * 1.3),
    o: r1(0.4 + rand() * 0.6),
  }));
  return (
    <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={color} opacity={r1(d.o * opacity * 10) / 10} />
      ))}
    </pattern>
  );
}

/** Radial glow, opaque centre fading to transparent. */
export function Glow({ id, color, core = 1 }: { id: string; color: string; core?: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity={core} />
      <stop offset="0.35" stopColor={color} stopOpacity={core * 0.4} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

/** Soft contact shadow (use on an ellipse). */
export function Shade({ id, color = "#2a2418", opacity = 0.35 }: { id: string; color?: string; opacity?: number }) {
  return (
    <radialGradient id={id}>
      <stop offset="0" stopColor={color} stopOpacity={opacity} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </radialGradient>
  );
}

/** Vertical two/three-stop gradient. */
export function VGrad({ id, stops }: { id: string; stops: [number, string, number?][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([o, c, a], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </linearGradient>
  );
}

export function HGrad({ id, stops }: { id: string; stops: [number, string, number?][] }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
      {stops.map(([o, c, a], i) => (
        <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
      ))}
    </linearGradient>
  );
}

/**
 * Keyboard focus ring for an svg role="button" group (whose own outline is turned off):
 * a dark halo under a white line, so it reads on sky, sand and sea. Shown only on
 * :focus-visible (see .w-focus-ring in world.css). Stroke widths are in svg units, so
 * they shrink with the art; the defaults suit the ~0.4–0.55 scale used in the journey.
 */
export function FocusRing({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return (
    <g className="w-focus-ring" aria-hidden="true">
      <rect x={x} y={y} width={width} height={height} rx="18" fill="none" stroke="#0f2c4d" strokeWidth="11" opacity="0.7" />
      <rect x={x} y={y} width={width} height={height} rx="18" fill="none" stroke="#ffffff" strokeWidth="5" />
    </g>
  );
}
