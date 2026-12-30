import "./work.css";
import { C, useUid } from "../world/art";

/** Small hobby illustrations for the /work "Off the clock" cards. 160×96, decorative. */
const box = { viewBox: "0 0 160 96", className: "block h-24 w-40", "aria-hidden": true } as const;

/** A padel racket and a ball that bounces when the card is hovered. */
export function PadelArt() {
  const u = useUid();
  const holes: [number, number][] = [];
  for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) if (r * r + c * c <= 5) holes.push([c * 6, r * 7]);
  return (
    <svg {...box}>
      <defs>
        <radialGradient id={u("ball")} cx="0.35" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fbffc8" />
          <stop offset="1" stopColor="#d8e84a" />
        </radialGradient>
      </defs>
      {/* court floor */}
      <rect x="6" y="80" width="148" height="10" rx="5" fill="#3a80c2" opacity="0.18" />
      <rect x="20" y="84" width="120" height="1.4" fill="#ffffff" opacity="0.9" />
      {/* racket */}
      <g transform="translate(62 46) rotate(-28)">
        <rect x="-3.2" y="18" width="6.4" height="26" rx="3" fill="#1f2630" />
        <rect x="-3.2" y="34" width="6.4" height="10" rx="3" fill={C.slate} />
        <path d="M-6 16 L6 16 L3 22 L-3 22Z" fill="#c94430" />
        <ellipse cx="0" cy="-4" rx="20" ry="24" fill="#e2563f" />
        <ellipse cx="0" cy="-4" rx="16" ry="20" fill="#c94430" />
        <g fill="#f3e7cf" opacity="0.8">
          {holes.map(([x, y]) => (
            <circle key={`${x},${y}`} cx={x} cy={y - 4} r="1.4" />
          ))}
        </g>
      </g>
      {/* ball shadow and ball */}
      <ellipse cx="112" cy="82" rx="9" ry="2.2" fill="#0f2c4d" opacity="0.18" />
      <g className="wk-bounce">
        <circle cx="112" cy="70" r="8" fill={`url(#${u("ball")})`} />
        <path d="M105 67 Q112 71 119 67 M105 73 Q112 69 119 73" stroke="#ffffff" strokeWidth="1.1" fill="none" opacity="0.85" />
      </g>
    </svg>
  );
}

/** A small ferry crossing between islands under a high sun. */
export function TravelArt() {
  return (
    <svg {...box}>
      <circle cx="128" cy="22" r="10" fill="#ffd58a" />
      <circle cx="128" cy="22" r="16" fill="#ffd58a" opacity="0.25" />
      {/* islands */}
      <path d="M0 62 Q18 44 38 48 Q52 50 64 62Z" fill="#b3c5d3" />
      <path d="M92 62 Q112 40 136 46 Q150 50 160 58 L160 62Z" fill="#93acc0" />
      <g fill={C.white}>
        <rect x="114" y="49" width="5" height="4" />
        <rect x="121" y="47" width="6" height="5" />
        <rect x="129" y="50" width="4" height="3" />
      </g>
      {/* sea */}
      <rect x="0" y="62" width="160" height="34" fill="#3a80c2" />
      <rect x="0" y="62" width="160" height="6" fill="#7fbde0" />
      <g stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity="0.6">
        <path d="M12 80 L28 80 M118 86 L138 86 M70 90 L82 90" />
      </g>
      {/* ferry */}
      <g className="wk-bob">
        <path d="M46 66 L108 66 L102 76 L52 76Z" fill={C.white} />
        <rect x="48" y="68" width="58" height="3" fill={C.blue} />
        <rect x="58" y="56" width="38" height="10" rx="1.5" fill={C.white} />
        <g fill={C.glass}>
          <rect x="62" y="59" width="5" height="3.5" />
          <rect x="70" y="59" width="5" height="3.5" />
          <rect x="78" y="59" width="5" height="3.5" />
          <rect x="86" y="59" width="5" height="3.5" />
        </g>
        <rect x="74" y="48" width="8" height="8" fill={C.blue} />
        <rect x="74" y="48" width="8" height="2" fill="#2a3340" />
        <path d="M40 76 Q46 73 52 76" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.8" />
      </g>
    </svg>
  );
}

/** A small plane in the sky and a striped canopy: the next adventure, not a past one. */
export function AdrenalineArt() {
  const u = useUid();
  const cells = [C.bougain, "#f3ece0", C.blue, "#f3ece0", C.bougain];
  return (
    <svg {...box}>
      <defs>
        <clipPath id={u("canopy")}>
          <path d="M-22 0 Q-22 -12 0 -13 Q22 -12 22 0 Q16 -3 11 -2 Q5 -3 0 -2.5 Q-5 -3 -11 -2 Q-16 -3 -22 0Z" />
        </clipPath>
      </defs>
      {/* thin clouds */}
      <ellipse cx="34" cy="78" rx="30" ry="5" fill="#ffffff" opacity="0.9" />
      <ellipse cx="128" cy="84" rx="26" ry="4" fill="#ffffff" opacity="0.8" />
      {/* plane */}
      <g transform="translate(108 24)">
        <path d="M-26 0 Q-24 -5 -14 -5 L18 -4 Q26 -3 28 0 Q26 4 18 4 L-14 4 Q-24 4 -26 0Z" fill={C.white} />
        <rect x="-8" y="-9" width="22" height="3" rx="1.5" fill={C.blue} />
        <path d="M-22 -2 L-30 -12 L-24 -12 L-14 -3Z" fill={C.blue} />
        <rect x="8" y="-2.5" width="4" height="3" fill={C.glass} />
        <rect x="14" y="-2.5" width="4" height="3" fill={C.glass} />
        <rect x="-14" y="-1" width="30" height="1.6" fill={C.blue} opacity="0.7" />
        <rect x="28" y="-6" width="1.6" height="12" rx="0.8" fill={C.slate} opacity="0.6" />
      </g>
      {/* parachute */}
      <g transform="translate(46 26)">
        <g className="wk-float">
          <g clipPath={`url(#${u("canopy")})`}>
            {cells.map((c, i) => (
              <rect key={i} x={-22 + i * 8.8} y="-14" width="9.3" height="16" fill={c} />
            ))}
          </g>
          <g stroke="#55606e" strokeWidth="0.6" opacity="0.8">
            <path d="M-21 -1 L-2 26 M-10 -2 L-1 26 M0 -2.5 L0 26 M10 -2 L1 26 M21 -1 L2 26" />
          </g>
          <g transform="translate(0 26)">
            <circle cx="0" cy="1.5" r="2.6" fill="#1f2a36" />
            <path d="M-2.6 4 L2.6 4 L3.2 13 L-3.2 13Z" fill="#e8743b" />
            <path d="M-2.5 13 L-3.8 19 M2.5 13 L3.8 19" stroke="#c95d2d" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>
      </g>
    </svg>
  );
}
