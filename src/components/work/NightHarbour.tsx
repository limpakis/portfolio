import { hill, profile, rng, r1, useUid } from "../world/art";
import { Glow } from "../world/defs";

const W = 1600;
const H = 200;
const SHORE = 120;

const STARS = (() => {
  const rand = rng(12);
  return Array.from({ length: 60 }, () => ({ x: r1(rand() * W), y: r1(rand() * 90), r: r1(0.6 + rand() * 1.1), o: r1(0.3 + rand() * 0.6) }));
})();

const LIGHTS = (() => {
  const rand = rng(5);
  const f = hill(4, 1180, 520, 70);
  return Array.from({ length: 46 }, () => {
    const x = 760 + rand() * 860;
    const top = SHORE - f(x);
    return { x: r1(x), y: r1(top + 6 + rand() * Math.max(2, SHORE - top - 8)), r: r1(1 + rand() * 1.2) };
  });
})();

/**
 * The bottom of the contact band: a quiet night harbour (hills with lit windows, a
 * breakwater lamp, lights on the water). Decorative, static.
 */
export default function NightHarbour() {
  const u = useUid();
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMaxYMax slice"
      className="pointer-events-none absolute inset-x-0 bottom-0 block h-[150px] w-full sm:h-[200px]"
      aria-hidden="true"
    >
      <defs>
        <Glow id={u("lamp")} color="#ffcf80" />
        <linearGradient id={u("water")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2c52" />
          <stop offset="1" stopColor="#0b1530" />
        </linearGradient>
      </defs>
      <g fill="#fdfbf0">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
        ))}
      </g>
      <path d={profile((x) => SHORE - hill(9, 300, 420, 40)(x), -120, 720, 24, SHORE)} fill="#1a2747" />
      <path d={profile((x) => SHORE - hill(4, 1180, 520, 70)(x), 660, 1700, 20, SHORE)} fill="#16223f" />
      {LIGHTS.map((l, i) => (
        <g key={i}>
          <circle cx={l.x} cy={l.y} r={l.r * 4} fill={`url(#${u("lamp")})`} opacity="0.5" />
          <circle cx={l.x} cy={l.y} r={l.r * 0.7} fill="#ffe2a8" />
        </g>
      ))}
      <rect x="0" y={SHORE} width={W} height={H - SHORE} fill={`url(#${u("water")})`} />
      {/* breakwater and its lamp */}
      <path d={`M520 ${SHORE + 6} L900 ${SHORE + 6} L896 ${SHORE + 12} L524 ${SHORE + 12}Z`} fill="#0f1a35" />
      <rect x="884" y={SHORE - 22} width="8" height="28" fill="#e6e5e3" />
      <rect x="884" y={SHORE - 16} width="8" height="4" fill="#c4683f" />
      <circle cx="888" cy={SHORE - 26} r="22" fill={`url(#${u("lamp")})`} />
      <circle cx="888" cy={SHORE - 26} r="3" fill="#ffe2a8" />
      {/* reflections */}
      <g fill="#ffd58a">
        {LIGHTS.filter((_, i) => i % 3 === 0).map((l, i) => (
          <rect key={i} x={r1(l.x - 6)} y={r1(SHORE + 8 + (i % 5) * 9)} width="12" height="1.6" rx="0.8" opacity="0.35" />
        ))}
        <rect x="878" y={SHORE + 20} width="20" height="2" rx="1" opacity="0.6" />
        <rect x="882" y={SHORE + 34} width="12" height="1.6" rx="0.8" opacity="0.45" />
        <rect x="876" y={SHORE + 50} width="24" height="1.6" rx="0.8" opacity="0.3" />
      </g>
    </svg>
  );
}
