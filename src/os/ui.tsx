import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Check } from "lucide-react";
import { FIRE, FONT, P } from "./base";

export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const EASE_IN = Easing.bezier(0.64, 0, 0.78, 0);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

/** 0 → 1 across [a, b] on the global frame, eased. */
export const ramp = (frame: number, a: number, b: number, ease: (t: number) => number = EASE) =>
  interpolate(frame, [a, b], [0, 1], { ...clamp, easing: ease });

/** A spring that starts at `at` (global frame); 0 before it. */
export const useSpring = (at: number, config = { damping: 16, stiffness: 190, mass: 0.7 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame < at ? 0 : spring({ frame: frame - at, fps, config });
};

/** Mounts children only while the global frame is inside [from, to). */
export const Window: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const frame = useCurrentFrame();
  return frame >= from && frame < to ? <>{children}</> : null;
};

/** Full-frame flash that peaks at `at` and fades over `dur`. */
export const Flash: React.FC<{ at: number; dur?: number; color?: string; peak?: number }> = ({ at, dur = 9, color = "white", peak = 0.9 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at - 2, at, at + dur], [0, peak, 0], clamp);
  return o > 0.005 ? <AbsoluteFill style={{ background: color, opacity: o, pointerEvents: "none", zIndex: 999 }} /> : null;
};

/** The four-point AI sparkle, with its glow drawn as a gradient (no filters). */
export const Star: React.FC<{ size: number; color?: string; glow?: string; rotate?: number; style?: React.CSSProperties }> = ({
  size,
  color = "white",
  glow = "rgba(247,109,1,0.55)",
  rotate = 0,
  style,
}) => (
  <div style={{ position: "relative", width: size, height: size, transform: `rotate(${rotate}deg)`, ...style }}>
    <div style={{ position: "absolute", inset: -size * 0.6, borderRadius: "50%", background: `radial-gradient(circle, ${glow} 0%, rgba(124,58,237,0.25) 35%, transparent 68%)` }} />
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "relative", display: "block" }}>
      <path d="M50 0 C53 36 64 47 100 50 C64 53 53 64 50 100 C47 64 36 53 0 50 C36 47 47 36 50 0 Z" fill={color} />
    </svg>
  </div>
);

/**
 * A title revealed by a sparkle that travels along it (the Supahub transition): the text
 * exists only behind the star's path.
 */
export const SparkleTitle: React.FC<{
  text: string;
  at: number;
  size: number;
  dur?: number;
  paint?: "fire" | "white" | "ink";
  weight?: number;
}> = ({ text, at, size, dur = 16, paint = "white", weight = 800 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = ramp(frame, at, at + dur, EASE_IO);
  const starOut = interpolate(frame, [at + dur - 2, at + dur + 8], [1, 0], clamp);
  const fill: React.CSSProperties =
    paint === "fire"
      ? { backgroundImage: FIRE, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
      : { color: paint === "ink" ? P.ink : P.white };
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div
        style={{
          fontFamily: FONT,
          fontSize: size,
          fontWeight: weight,
          letterSpacing: -size * 0.035,
          lineHeight: 1.05,
          whiteSpace: "nowrap",
          clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)`,
          ...fill,
        }}
      >
        {text}
      </div>
      <div style={{ position: "absolute", left: `${p * 100}%`, top: "50%", transform: "translate(-50%, -50%)", opacity: starOut }}>
        <Star size={size * 0.62} rotate={p * 90} />
      </div>
    </div>
  );
};

/** Text that types itself out from `start`, `cpf` characters per frame, with a caret. */
export const Typed: React.FC<{ text: string; start: number; cpf?: number; caret?: boolean; style?: React.CSSProperties }> = ({
  text,
  start,
  cpf = 1.2,
  caret = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.min(text.length, Math.floor((frame - start) * cpf)));
  const typing = frame >= start && n < text.length;
  const blink = Math.floor(frame / 8) % 2 === 0;
  return (
    <span style={style}>
      {text.slice(0, n)}
      {caret && (typing || (frame >= start && blink)) && frame < start + text.length / cpf + 40 && (
        <span style={{ display: "inline-block", width: "0.08em", height: "1em", marginLeft: "0.04em", background: "currentColor", verticalAlign: "-0.12em", opacity: 0.8 }} />
      )}
    </span>
  );
};

/** Rings that expand out from a point and fade. */
export const Ripples: React.FC<{ at: number; size: number; color?: string; count?: number; spread?: number }> = ({ at, size, color = "rgba(200,168,210,0.8)", count = 3, spread = 1.6 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }, (_, r) => {
        const t = frame - at - r * 5;
        if (t < 0 || t > 34) return null;
        const p = interpolate(t, [0, 32], [0, 1], { ...clamp, easing: EASE });
        return (
          <div
            key={r}
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: size,
              height: size,
              marginLeft: -size / 2,
              marginTop: -size / 2,
              borderRadius: "50%",
              border: `2px solid ${color}`,
              transform: `scale(${1 + p * spread})`,
              opacity: (1 - p) * 0.8,
            }}
          />
        );
      })}
    </>
  );
};

/** A clean light browser window for a web page (no real chrome text beyond the URL). */
export const Browser: React.FC<{
  url: string;
  width: number;
  height: number;
  children?: React.ReactNode;
  badge?: React.ReactNode;
  style?: React.CSSProperties;
  dark?: boolean;
}> = ({ url, width, height, children, badge, style, dark }) => (
  <div
    style={{
      width,
      height,
      borderRadius: 18,
      overflow: "hidden",
      background: dark ? "#14101F" : "white",
      boxShadow: "0 30px 70px rgba(0,0,0,0.35), 0 0 0 1px rgba(18,15,26,0.06)",
      display: "flex",
      flexDirection: "column",
      fontFamily: FONT,
      ...style,
    }}
  >
    <div style={{ height: 40, flexShrink: 0, display: "flex", alignItems: "center", gap: 7, padding: "0 14px", background: dark ? "#1C1729" : "#F3F1F7", borderBottom: `1px solid ${dark ? "rgba(255,255,255,0.06)" : "#E7E3EE"}` }}>
      {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
        <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />
      ))}
      <div style={{ marginLeft: 10, flex: 1, height: 24, borderRadius: 7, background: dark ? "rgba(255,255,255,0.06)" : "white", display: "flex", alignItems: "center", padding: "0 10px", fontSize: 14, fontWeight: 500, color: dark ? "rgba(255,255,255,0.7)" : "#55516A" }}>
        {url}
      </div>
      {badge}
    </div>
    <div style={{ position: "relative", flex: 1, overflow: "hidden" }}>{children}</div>
  </div>
);

/** Green check in a circle. */
export const Tick: React.FC<{ size?: number; s?: number }> = ({ size = 26, s = 1 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "#16A34A", display: "inline-flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, flexShrink: 0, boxShadow: "0 4px 12px rgba(22,163,74,0.4)" }}>
    <Check size={size * 0.62} color="white" strokeWidth={3.4} />
  </div>
);

/** A product photo on its own white tile. */
export const Photo: React.FC<{ src: string; w: number; h: number; fit?: "contain" | "cover"; radius?: number; style?: React.CSSProperties; pad?: number }> = ({
  src,
  w,
  h,
  fit = "contain",
  radius = 16,
  style,
  pad = 0,
}) => (
  <div style={{ width: w, height: h, borderRadius: radius, overflow: "hidden", background: "white", flexShrink: 0, ...style }}>
    <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: fit, padding: pad, boxSizing: "border-box", display: "block" }} />
  </div>
);

/** Small uppercase label used to name what's on screen. */
export const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = P.orange, style }) => (
  <div style={{ fontFamily: FONT, fontSize: 20, fontWeight: 700, letterSpacing: 5, textTransform: "uppercase", color, ...style }}>{children}</div>
);
