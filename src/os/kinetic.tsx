import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FIRE, FONT, GROW, P } from "./base";

export type Paint = "fire" | "arc" | "grow" | string;

const paint = (p: Paint | undefined, fallback: string): React.CSSProperties =>
  p === "fire" || p === "arc" || p === "grow"
    ? {
        backgroundImage: p === "fire" ? FIRE : p === "grow" ? GROW : `linear-gradient(90deg, ${P.lavender} 0%, #A77BE8 50%, #7C3AED 100%)`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
      }
    : { color: p ?? fallback };

/**
 * A word that slams in on its frame: it arrives oversized and motion-blurred, snaps to
 * size with a tight spring, then keeps creeping forward so the frame never sits still.
 */
export const SlamWord: React.FC<{
  text: string;
  at: number;
  size: number;
  paint?: Paint;
  color?: string;
  weight?: number;
  from?: number;
  creep?: number;
  /** Which edge stays put while the word shrinks into place (keeps paired words apart). */
  origin?: "left" | "center" | "right";
  style?: React.CSSProperties;
}> = ({ text, at, size, paint: p, color = P.white, weight = 800, from = 1.5, creep = 0.0016, origin = "center", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - at;
  if (local < 0) return null;
  const s = spring({ frame: local, fps, config: { damping: 17, stiffness: 300, mass: 0.55 } });
  const scale = interpolate(s, [0, 1], [from, 1]) * (1 + local * creep);
  const blur = interpolate(local, [0, 5], [16, 0], { extrapolateRight: "clamp" });
  return (
    <span
      style={{
        display: "inline-block",
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: -size * 0.035,
        lineHeight: 1,
        whiteSpace: "nowrap",
        transform: `scale(${scale})`,
        transformOrigin: `${origin} 60%`,
        filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
        opacity: interpolate(local, [0, 2], [0.4, 1], { extrapolateRight: "clamp" }),
        ...paint(p, color),
        ...style,
      }}
    >
      {text}
    </span>
  );
};

/**
 * A line whose words rise from a mask exactly when they are spoken (`at` per word, in
 * frames). Unspoken words are absent, not greyed, so the line builds with the voice.
 */
export const SpokenLine: React.FC<{
  words: Array<{ text: string; at: number; paint?: Paint }>;
  size: number;
  color?: string;
  weight?: number;
  gap?: number;
  justify?: "center" | "flex-start";
  style?: React.CSSProperties;
}> = ({ words, size, color = P.white, weight = 700, gap = 0.26, justify = "center", style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div style={{ display: "flex", justifyContent: justify, columnGap: size * gap, fontFamily: FONT, fontSize: size, fontWeight: weight, letterSpacing: -size * 0.03, lineHeight: 1.08, ...style }}>
      {words.map((w, i) => {
        const local = frame - w.at;
        const s = spring({ frame: local, fps, config: { damping: 20, stiffness: 220, mass: 0.6 } });
        const blur = interpolate(local, [0, 6], [10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", padding: `0 0 ${size * 0.14}px`, margin: `0 -${size * 0.04}px` }}>
            <span
              style={{
                display: "inline-block",
                padding: `0 ${size * 0.04}px`,
                transform: `translateY(${(1 - s) * 110}%)`,
                opacity: local < 0 ? 0 : 1,
                filter: blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : undefined,
                ...paint(w.paint, color),
              }}
            >
              {w.text}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** A number that rolls up to `to` between two frames, with tabular digits. */
export const Counter: React.FC<{
  from: number;
  to: number;
  start: number;
  end: number;
  prefix?: string;
  suffix?: string;
  size: number;
  paint?: Paint;
  color?: string;
  weight?: number;
}> = ({ from: a, to, start, end, prefix = "", suffix = "", size, paint: p, color = P.white, weight = 800 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [start, end], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const eased = 1 - Math.pow(1 - t, 3);
  const value = Math.round(a + (to - a) * eased);
  return (
    <span
      style={{
        fontFamily: FONT,
        fontSize: size,
        fontWeight: weight,
        letterSpacing: -size * 0.03,
        fontVariantNumeric: "tabular-nums",
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...paint(p, color),
      }}
    >
      {prefix}
      {value.toLocaleString("en-US")}
      {suffix}
    </span>
  );
};
