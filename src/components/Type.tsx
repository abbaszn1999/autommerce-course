import React from "react";
import { Easing, interpolate, spring, useVideoConfig } from "remotion";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE_X } from "../brand/tokens";

/** Gradient-filled text in the brand fire (orange → red). */
export const FireText: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <span
    style={{
      backgroundImage: FIRE_X,
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent",
      ...style,
    }}
  >
    {children}
  </span>
);

/**
 * A line of words that rise into place one after another behind a mask,
 * the way premium title cards do. `frame` is local to the line.
 */
export const RiseWords: React.FC<{
  text: string;
  frame: number;
  size: number;
  weight?: number;
  color?: string;
  stagger?: number;
  italic?: boolean;
  /** Words (exact match) to paint in the brand fire. */
  fire?: string[];
  align?: "left" | "center";
  letterSpacing?: number;
}> = ({ text, frame, size, weight = 700, color = C.ink, stagger = 3, italic, fire = [], align = "left", letterSpacing = -1.5 }) => {
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.26,
        fontFamily: BRAND_FONT,
        fontSize: size,
        fontWeight: weight,
        fontStyle: italic ? "italic" : "normal",
        letterSpacing,
        lineHeight: 1.04,
        color,
      }}
    >
      {words.map((word, i) => {
        const p = spring({ frame: frame - i * stagger, fps, config: { damping: 18, stiffness: 140 } });
        const clean = word.replace(/[.,!?]/g, "");
        const isFire = fire.includes(clean);
        return (
          <span key={`${word}-${i}`} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.12 }}>
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - p) * 105}%)`,
                opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              {isFire ? <FireText>{word}</FireText> : word}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Small uppercase kicker label with a fire dash, e.g. "LESSON 01". */
export const Kicker: React.FC<{ text: string; frame: number; color?: string }> = ({ text, frame, color = C.gray }) => {
  const p = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: p, transform: `translateX(${(1 - p) * -20}px)` }}>
      <div style={{ width: 44 * p, height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
      <span
        style={{
          fontFamily: BRAND_FONT,
          fontSize: 24,
          fontWeight: 600,
          letterSpacing: 6,
          textTransform: "uppercase",
          color,
        }}
      >
        {text}
      </span>
    </div>
  );
};
