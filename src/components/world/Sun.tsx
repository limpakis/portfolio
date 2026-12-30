import type { CSSProperties } from "react";
import { clamp01, mixHex, useUid } from "./art";

/**
 * The sun, positioned in viewport units. Warms from pale gold (high) to deep
 * orange (near the horizon). Fades out with `night` or when not `visible`.
 */
export default function Sun({
  night = 0,
  xVw = 78,
  yVh = 14,
  visible = true,
  className,
  style,
}: {
  night?: number;
  xVw?: number;
  yVh?: number;
  visible?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const u = useUid();
  const warm = clamp01((yVh - 12) / 58);
  const core = mixHex("#fffbea", "#ffc27a", warm);
  const rim = mixHex("#fff0b8", "#ff9550", warm);
  const glow = mixHex("#fff3c4", "#ff8a4c", warm);
  const opacity = visible ? 1 - clamp01(night) : 0;
  return (
    <div
      aria-hidden="true"
      className={`w-fade ${className ?? ""}`}
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 360,
        height: 360,
        transform: `translate(${xVw}vw, ${yVh}vh) translate(-50%, -50%)`,
        opacity,
        pointerEvents: "none",
        ...style,
      }}
    >
      <svg width="360" height="360" viewBox="-180 -180 360 360" style={{ display: "block", overflow: "visible" }}>
        <defs>
          <radialGradient id={u("halo")}>
            <stop offset="0" stopColor={glow} stopOpacity="0.75" />
            <stop offset="0.25" stopColor={glow} stopOpacity="0.35" />
            <stop offset="0.6" stopColor={glow} stopOpacity="0.1" />
            <stop offset="1" stopColor={glow} stopOpacity="0" />
          </radialGradient>
          <radialGradient id={u("disc")} cx="0.45" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor={core} />
            <stop offset="1" stopColor={rim} />
          </radialGradient>
        </defs>
        <circle r="180" fill={`url(#${u("halo")})`} />
        <circle r="46" fill={glow} opacity="0.25" />
        <circle r="36" fill={`url(#${u("disc")})`} />
      </svg>
    </div>
  );
}
