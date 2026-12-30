import { memo } from "react";
import "./journey.css";

/** Native size of the hero drawing; feet touch the bottom edge. */
export const HERO_W = 44;
export const HERO_H = 80;

const SKIN = "#e7b58f";
const SKIN_SHADE = "#cf9a74";
const HAIR = "#1d1915";
const TOP = "#262a33";
const TOP_FAR = "#1b1e25";
const JEANS = "#34425b";
const JEANS_FAR = "#28344a";
const SHOE = "#f5f4f0";
const SHOE_FAR = "#d9d8d2";
const SOLE = "#9aa0a8";

function Leg({ far }: { far?: boolean }) {
  return (
    <g className={far ? "h-leg h-leg-far" : "h-leg h-leg-near"}>
      <path d="M17.5 46 L24.5 46 L24 62 L23.2 74 L18.4 74 L17.6 62Z" fill={far ? JEANS_FAR : JEANS} />
      <path d="M17.8 73 L23.8 73 Q28.6 73.6 29.6 77 L29.6 78.6 L17.6 78.6Z" fill={far ? SHOE_FAR : SHOE} />
      <rect x="17.6" y="78.2" width="12.2" height="1.8" rx="0.9" fill={SOLE} />
    </g>
  );
}

function Arm({ far }: { far?: boolean }) {
  return (
    <g className={far ? "h-arm h-arm-far" : "h-arm h-arm-near"}>
      <path d="M18.4 23 Q21 21.6 23.6 23 L23.2 41 Q21 42.2 18.8 41Z" fill={far ? TOP_FAR : TOP} />
      {!far && <rect x="18.8" y="39.6" width="4.4" height="1.4" rx="0.7" fill="#ffffff" opacity="0.85" />}
      <ellipse cx="21" cy="43.4" rx="2.4" ry="2.7" fill={far ? SKIN_SHADE : SKIN} />
    </g>
  );
}

/**
 * The traveller: short dark hair and a dark zip top with white details, side view facing right.
 * The walk cycle (legs, arms, bob) runs only while `walking`. On the ferry he stands and sways.
 */
function Hero({ walking, onFerry }: { walking: boolean; onFerry: boolean }) {
  const stepping = walking && !onFerry;
  return (
    <svg
      data-testid="hero"
      aria-hidden="true"
      className={`hero${stepping ? " hero-walking" : ""}${onFerry ? " hero-ferry" : ""}`}
      width={HERO_W}
      height={HERO_H}
      viewBox={`0 0 ${HERO_W} ${HERO_H}`}
      style={{ display: "block", overflow: "visible" }}
    >
      <ellipse cx="22" cy="79.4" rx="11" ry="1.8" fill="#1d1a14" opacity="0.22" />
      <g className="h-body">
        <Arm far />
        <Leg far />
        <Leg />
        {/* torso: dark zip top */}
        <path d="M14.6 22.6 Q16 20.4 21 20.2 Q26.4 20.4 27.8 23 L28.4 44.6 Q28.4 47.6 25.6 47.8 L16.6 47.8 Q14 47.6 14 44.8Z" fill={TOP} />
        {/* ribbed hem and cuff shadow */}
        <rect x="14" y="44.8" width="14.4" height="3" rx="1.4" fill="#1e2129" />
        {/* high zip collar with white trim */}
        <path d="M17.4 21.2 Q21.6 18.6 26.2 21.4 L26.6 24.2 Q21.8 22.4 17.6 24Z" fill="#1e2129" />
        <path d="M17.6 24 Q21.8 22.4 26.6 24.2" stroke="#ffffff" strokeWidth="0.9" fill="none" />
        {/* front zip line + pull (the white detail) */}
        <path d="M27.4 24.4 L27.9 45" stroke="#ffffff" strokeWidth="0.9" />
        <rect x="26.5" y="27" width="1.8" height="3" rx="0.6" fill="#ffffff" />
        {/* small chest logo */}
        <path d="M22.4 29.4 l1.8 0 l-0.9 1.6z" fill="#ffffff" opacity="0.9" />
        <Arm />
        {/* neck + head */}
        <rect x="19.4" y="16.6" width="4.4" height="4.4" rx="1.2" fill={SKIN_SHADE} />
        <ellipse cx="22.2" cy="11.4" rx="6.6" ry="7.2" fill={SKIN} />
        <path d="M27.6 12.6 Q29.4 13.6 28.4 15.2 Q27.6 15.6 27.2 15" fill={SKIN} />
        <ellipse cx="20" cy="12.2" rx="1.5" ry="2" fill={SKIN_SHADE} />
        {/* short dark hair */}
        <path d="M15.4 11.8 Q14.6 5 19.6 3.4 Q24.6 2 27.8 5 Q29.6 7 29 9.2 Q26.6 7.8 24 8.4 Q22.4 9 21.8 10.4 L21.4 13.2 Q19.6 12 18.6 13.6 L17.4 15.4 Q15.8 14.6 15.4 11.8Z" fill={HAIR} />
        <path d="M19.8 4 Q24 2.6 27 4.6" stroke="#3a322b" strokeWidth="0.8" fill="none" opacity="0.7" />
        {/* eye + brow */}
        <ellipse cx="26" cy="11.4" rx="0.75" ry="0.95" fill="#1d1915" />
        <path d="M24.8 9.6 L27.2 9.4" stroke={HAIR} strokeWidth="0.8" strokeLinecap="round" />
        <path d="M26.6 15 Q27.4 15.4 27.9 15" stroke="#b77b5c" strokeWidth="0.6" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default memo(Hero);
