import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_FONT } from "../brand/fonts";
import { ARC, C, FIRE_X } from "../brand/tokens";
import { Logo } from "../components/Logo";

export type BackdropTheme = "obsidian" | "paper" | "fire" | "royal";

/**
 * High-contrast SaaS promo backdrop with blueprint grid, intersection crosshairs
 * (inspired by MBoxjX_-hp8), and drifting volumetric aurora orbs (NeuraFlow / Supahub).
 */
export const PromoBackdrop: React.FC<{
  theme?: BackdropTheme;
  children?: React.ReactNode;
  markOpacity?: number;
}> = ({ theme = "obsidian", children, markOpacity }) => {
  const frame = useCurrentFrame();
  const driftX = interpolate(frame, [0, 360], [0, 70]);
  const driftY = interpolate(frame, [0, 360], [0, -50]);

  const isLight = theme === "paper";
  const bg =
    theme === "paper"
      ? C.paper
      : theme === "fire"
        ? `linear-gradient(135deg, #16071F 0%, ${C.maroon} 48%, ${C.orange} 100%)`
        : theme === "royal"
          ? `linear-gradient(135deg, #090714 0%, #1F0847 55%, #3B0764 100%)`
          : "#090811";

  const dotColor = isLight ? "rgba(64,0,149,0.13)" : "rgba(255,255,255,0.085)";
  const lineColor = isLight ? "rgba(64,0,149,0.045)" : "rgba(255,255,255,0.035)";
  const mOpacity = markOpacity ?? (isLight ? 0.05 : 0.09);

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {/* Volumetric aurora lights */}
      {!isLight && (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(950px 640px at ${76 - driftX * 0.12}% ${26 + driftY * 0.1}%, ${C.violet}66 0%, transparent 65%), radial-gradient(850px 580px at ${18 + driftX * 0.1}% ${82 + driftY * 0.08}%, ${C.orange}3B 0%, transparent 62%), radial-gradient(620px 520px at 50% 50%, ${C.red}22 0%, transparent 65%)`,
          }}
        />
      )}
      {isLight && (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(950px 620px at ${80 - driftX * 0.1}% 18%, ${C.lavender}55 0%, transparent 62%), radial-gradient(820px 520px at 14% 88%, ${C.orange}1F 0%, transparent 60%)`,
          }}
        />
      )}

      {/* Blueprint technical grid + dot intersections */}
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`,
          backgroundSize: "96px 96px",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${dotColor} 1.6px, transparent 1.6px)`,
          backgroundSize: "48px 48px",
        }}
      />

      {/* Giant cropped Autommerce mark drifting in background */}
      <div
        style={{
          position: "absolute",
          right: -540,
          top: -420 + driftY,
          opacity: mOpacity,
          pointerEvents: "none",
        }}
      >
        <Logo size={2100} frame={999} showWordmark={false} showTagline={false} />
      </div>

      {children}
    </AbsoluteFill>
  );
};

/**
 * Concentric expanding rounded-rectangle ripples (inspired by MuLP19z_3Z8 z-maw-frames).
 */
export const ConcentricRipples: React.FC<{
  triggerFrame: number;
  width?: number;
  height?: number;
  color?: string;
  count?: number;
}> = ({ triggerFrame, width = 820, height = 300, color = C.orange, count = 5 }) => {
  const frame = useCurrentFrame();
  const local = frame - triggerFrame;
  if (local < 0 || local > 65) return null;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const t = local - i * 4;
        if (t < 0) return null;
        const p = interpolate(t, [0, 36], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });
        const scale = 0.85 + p * (0.35 + i * 0.22);
        const opacity = interpolate(t, [0, 6, 36], [0, 0.55 - i * 0.08, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              width,
              height,
              borderRadius: 36,
              border: `2.5px solid ${color}`,
              opacity,
              transform: `scale(${scale})`,
              boxShadow: `0 0 36px ${color}44`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * 4-point AI star burst & flare wipe (inspired by Supahub z-supa-sparkwipe & NeuraFlow z-neura-flare).
 */
export const FourPointStar: React.FC<{
  size: number;
  color?: string;
  glowColor?: string;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ size, color = "#FFFFFF", glowColor = C.orange, rotate = 0, style }) => (
  <div
    style={{
      position: "relative",
      width: size,
      height: size,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transform: `rotate(${rotate}deg)`,
      ...style,
    }}
  >
    <div
      style={{
        position: "absolute",
        inset: "-25%",
        borderRadius: "50%",
        background: `radial-gradient(circle, ${glowColor}88 0%, ${C.violet}44 42%, transparent 70%)`,
      }}
    />
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "relative" }}>
      <path
        d="M50 0 C53 36 64 47 100 50 C64 53 53 64 50 100 C47 64 36 53 0 50 C36 47 47 36 50 0 Z"
        fill={color}
      />
    </svg>
  </div>
);

/**
 * Word-level kinetic typography where each word either blurs-and-snaps in from large scale
 * or lights up on its exact spoken frame.
 */
export const BlurSnapTitle: React.FC<{
  words: Array<{ text: string; at: number; accent?: "fire" | "violet" | "white" | "ink" }>;
  size?: number;
  defaultColor?: string;
  align?: "center" | "left";
  maxWidth?: number;
}> = ({ words, size = 92, defaultColor = C.white, align = "center", maxWidth = 1640 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: align === "center" ? "center" : "flex-start",
        columnGap: size * 0.25,
        rowGap: size * 0.08,
        maxWidth,
        fontFamily: BRAND_FONT,
        fontSize: size,
        fontWeight: 800,
        letterSpacing: -2.2,
        lineHeight: 1.04,
      }}
    >
      {words.map((w, i) => {
        const local = frame - w.at;
        const s = spring({
          frame: local,
          fps,
          config: { damping: 15, stiffness: 210, mass: 0.7 },
        });
        const scale = interpolate(s, [0, 1], [2.15, 1]);
        const blur = interpolate(local, [0, 8], [18, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(local, [-2, 4], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        const isGrad = w.accent === "fire" || w.accent === "violet";
        const grad = w.accent === "fire" ? FIRE_X : ARC;
        const solidColor = w.accent === "ink" ? C.ink : w.accent === "white" ? C.white : defaultColor;

        return (
          <span
            key={`${w.text}-${i}`}
            style={{
              display: "inline-block",
              opacity,
              transform: `scale(${scale}) translateY(${(1 - s) * 18}px)`,
              filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
              ...(isGrad
                ? {
                    backgroundImage: grad,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }
                : { color: solidColor }),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Top bar showing the active OS Pillar, its number, and what old cost/tool it replaces.
 */
export const PillarHeader: React.FC<{
  number: string;
  title: string;
  replaces: string;
  accent?: string;
  dark?: boolean;
}> = ({ number, title, replaces, accent = C.orange, dark = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 18, stiffness: 150 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 42,
        left: 72,
        right: 72,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        opacity: enter,
        transform: `translateY(${(1 - enter) * -28}px)`,
        zIndex: 30,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "12px 24px 12px 16px",
          borderRadius: 999,
          background: dark ? "rgba(18,16,32,0.82)" : "rgba(255,255,255,0.92)",
          border: `1.5px solid ${dark ? "rgba(255,255,255,0.14)" : "rgba(64,0,149,0.14)"}`,
          boxShadow: "0 14px 36px rgba(0,0,0,0.22)",
        }}
      >
        <div
          style={{
            padding: "6px 14px",
            borderRadius: 999,
            backgroundImage: FIRE_X,
            fontFamily: BRAND_FONT,
            fontSize: 20,
            fontWeight: 800,
            color: C.white,
            letterSpacing: 1.5,
          }}
        >
          PILLAR {number}
        </div>
        <span
          style={{
            fontFamily: BRAND_FONT,
            fontSize: 26,
            fontWeight: 700,
            letterSpacing: 0.5,
            color: dark ? C.white : C.ink,
          }}
        >
          {title}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "11px 22px",
          borderRadius: 999,
          background: dark ? "rgba(247,109,1,0.14)" : "rgba(196,0,0,0.08)",
          border: `1.5px solid ${accent}66`,
        }}
      >
        <span
          style={{
            fontFamily: BRAND_FONT,
            fontSize: 19,
            fontWeight: 600,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: accent,
          }}
        >
          SAY GOODBYE TO
        </span>
        <span
          style={{
            fontFamily: BRAND_FONT,
            fontSize: 22,
            fontWeight: 700,
            color: dark ? "#FFD7B5" : C.ink,
            textDecoration: "line-through",
            textDecorationColor: C.red,
            textDecorationThickness: 2.5,
          }}
        >
          {replaces}
        </span>
      </div>
    </div>
  );
};

/**
 * 3D perspective browser frame that pans/zooms smoothly into a real screenshot
 * while tilting in 3D space like the Zelios & Hlib Trazanov SaaS promos.
 */
export const ShowcaseBrowser: React.FC<{
  file: string;
  width?: number;
  tiltX?: number;
  tiltY?: number;
  zoom?: number;
  panX?: number;
  panY?: number;
  label?: string;
  style?: React.CSSProperties;
}> = ({
  file,
  width = 1360,
  tiltX = 5,
  tiltY = -6,
  zoom = 1,
  panX = 0,
  panY = 0,
  label = "app.autommerce.ai",
  style,
}) => {
  const height = Math.round(width * (900 / 1600));
  return (
    <div
      style={{
        perspective: 2000,
        ...style,
      }}
    >
      <div
        style={{
          width,
          borderRadius: 24,
          overflow: "hidden",
          background: "#13111C",
          border: "1.5px solid rgba(255,255,255,0.18)",
          boxShadow:
            "0 55px 130px rgba(0,0,0,0.62), 0 18px 45px rgba(64,0,149,0.32), 0 0 0 1px rgba(247,109,1,0.18)",
          transform: `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {/* Sleek dark browser chrome */}
        <div
          style={{
            height: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 20px",
            background: "linear-gradient(90deg, #191625 0%, #231D35 100%)",
            borderBottom: "1px solid rgba(255,255,255,0.09)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <div key={c} style={{ width: 12, height: 12, borderRadius: "50%", background: c }} />
            ))}
          </div>
          <div
            style={{
              padding: "4px 20px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.07)",
              border: "1px solid rgba(255,255,255,0.1)",
              fontFamily: BRAND_FONT,
              fontSize: 15,
              fontWeight: 500,
              letterSpacing: 0.6,
              color: "rgba(255,255,255,0.75)",
            }}
          >
            {label}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22C55E", boxShadow: "0 0 10px #22C55E" }} />
            <span style={{ fontFamily: BRAND_FONT, fontSize: 13, fontWeight: 700, color: "#86EFAC", letterSpacing: 1 }}>
              AI LIVE
            </span>
          </div>
        </div>

        {/* Viewport */}
        <div style={{ position: "relative", width, height, overflow: "hidden", background: C.white }}>
          <Img
            src={staticFile(file)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transformOrigin: "50% 50%",
              transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * Floating glassmorphic callout card that pops out in front of the 3D browser
 * with bold readable copy, icon, and metric badge.
 */
export const FloatingCalloutCard: React.FC<{
  enterFrame: number;
  badge: string;
  title: string;
  subtitle?: string;
  accent?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({ enterFrame, badge, title, subtitle, accent = C.orange, style, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - enterFrame,
    fps,
    config: { damping: 15, stiffness: 170, mass: 0.75 },
  });
  if (frame < enterFrame - 2) return null;

  return (
    <div
      style={{
        padding: "22px 28px",
        borderRadius: 24,
        background: "linear-gradient(145deg, rgba(20,17,36,0.95) 0%, rgba(33,24,58,0.93) 100%)",
        border: `1.5px solid ${accent}88`,
        boxShadow: `0 32px 75px rgba(0,0,0,0.58), 0 0 38px ${accent}33`,
        opacity: interpolate(p, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
        transform: `scale(${0.78 + 0.22 * p}) translateY(${(1 - p) * 34}px)`,
        ...style,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "5px 14px",
          borderRadius: 999,
          background: `${accent}26`,
          border: `1px solid ${accent}77`,
          fontFamily: BRAND_FONT,
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 1.6,
          textTransform: "uppercase",
          color: accent === C.violet ? C.lavender : accent,
          marginBottom: 10,
        }}
      >
        <span style={{ width: 7, height: 7, borderRadius: "50%", background: accent }} />
        {badge}
      </div>
      <div
        style={{
          fontFamily: BRAND_FONT,
          fontSize: 32,
          fontWeight: 800,
          letterSpacing: -0.6,
          lineHeight: 1.12,
          color: C.white,
        }}
      >
        {title}
      </div>
      {subtitle && (
        <div
          style={{
            marginTop: 8,
            fontFamily: BRAND_FONT,
            fontSize: 21,
            fontWeight: 400,
            lineHeight: 1.32,
            color: "rgba(255,255,255,0.78)",
          }}
        >
          {subtitle}
        </div>
      )}
      {children}
    </div>
  );
};

/**
 * Diagonal metallic shine sweep for high-energy scene transitions (no clipPath artifacts).
 */
export const MetallicSwooshOverlay: React.FC<{ triggerFrame: number; duration?: number }> = ({
  triggerFrame,
  duration = 18,
}) => {
  const frame = useCurrentFrame();
  const local = frame - triggerFrame;
  if (local < 0 || local > duration) return null;
  const x = interpolate(local, [0, duration], [-120, 120]);
  const opacity = interpolate(local, [0, duration * 0.35, duration], [0, 0.85, 0]);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        zIndex: 90,
        opacity,
        backgroundImage: `linear-gradient(112deg, transparent ${x - 24}%, rgba(247,109,1,0.35) ${x - 8}%, rgba(255,255,255,0.78) ${x}%, rgba(107,53,141,0.38) ${x + 8}%, transparent ${x + 24}%)`,
      }}
    />
  );
};
