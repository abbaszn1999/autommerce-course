import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { P, rand } from "./base";

/** Moving film grain: the texture that stops flat gradients looking like a slide. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.075 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("promo/grain.png")})`,
        backgroundSize: "512px 512px",
        backgroundPosition: `${Math.floor(rand(frame) * 512)}px ${Math.floor(rand(frame + 99) * 512)}px`,
        mixBlendMode: "overlay",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

/** Soft light particles drifting upward with a slight sway: the air in the scene. */
export const Dust: React.FC<{ count?: number; color?: string; opacity?: number }> = ({ count = 34, color = "255,214,180", opacity = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity }}>
      {Array.from({ length: count }, (_, i) => {
        const size = 3 + rand(i * 3.1) * 7;
        const speed = 0.35 + rand(i * 5.3) * 0.9;
        const x = rand(i * 1.7) * 1920 + Math.sin(frame / (40 + rand(i) * 40) + i) * 18;
        const y = 1120 - ((rand(i * 2.9) * 1200 + frame * speed) % 1240);
        const a = 0.25 + rand(i * 7.7) * 0.55;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: size * 4,
              height: size * 4,
              marginLeft: -size * 2,
              marginTop: -size * 2,
              borderRadius: "50%",
              background: `radial-gradient(circle, rgba(${color},${a}) 0%, rgba(${color},${a * 0.35}) 25%, transparent 60%)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Deep space: near-black violet, a soft light beam from above and the brand's smile
 * arc as a glowing horizon (the NeuraFlow look, in Autommerce colours).
 * `horizon` is the y of the arc's crest; `glow` scales the light.
 */
export const DarkSpace: React.FC<{
  children?: React.ReactNode;
  horizon?: number;
  glow?: number;
  beam?: number;
  dust?: number;
}> = ({ children, horizon = 980, glow = 1, beam = 1, dust = 1 }) => {
  const frame = useCurrentFrame();
  const breathe = 0.88 + 0.12 * Math.sin(frame / 22);
  const R = 2000;
  const cy = horizon + R;
  return (
    <AbsoluteFill style={{ background: P.void, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 110% 85% at 50% 38%, ${P.night} 0%, ${P.deep} 45%, ${P.void} 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: beam * breathe,
          background: `radial-gradient(ellipse 360px 900px at 50% -8%, rgba(200,168,210,0.34) 0%, rgba(124,58,237,0.16) 38%, transparent 72%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: glow,
          background: [
            `radial-gradient(circle ${R}px at 50% ${cy}px, #06040C ${R - 2}px, rgba(232,214,240,0.95) ${R}px, rgba(155,107,214,0.55) ${R + 10}px, rgba(107,43,217,0.22) ${R + 70}px, rgba(247,109,1,0.10) ${R + 190}px, transparent ${R + 420}px)`,
            `radial-gradient(ellipse 900px 260px at 50% ${horizon}px, rgba(247,109,1,${0.22 * breathe}) 0%, transparent 70%)`,
          ].join(", "),
        }}
      />
      <Dust opacity={(glow > 0.3 ? 1 : glow * 3) * dust} />
      {children}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 70% at 50% 50%, transparent 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
      <Grain />
    </AbsoluteFill>
  );
};

/** Bright studio paper with soft lavender and peach light (the Supahub/You.com look). */
export const LightSpace: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: P.paper, overflow: "hidden" }}>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 55% at 82% 12%, rgba(200,168,210,0.55) 0%, transparent 70%), radial-gradient(ellipse 55% 50% at 10% 92%, rgba(247,109,1,0.14) 0%, transparent 70%)`,
      }}
    />
    <Dust count={26} color="124,58,237" opacity={0.55} />
    {children}
    <Grain opacity={0.05} />
  </AbsoluteFill>
);

/** Brand fire: orange to red to maroon with a hot core. */
export const FireSpace: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, 30], [38, 46]);
  return (
    <AbsoluteFill style={{ background: P.maroon, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 80% 90% at ${x}% 40%, #FF8A1F 0%, ${P.orange} 25%, ${P.red} 62%, ${P.maroon} 100%)`,
        }}
      />
      {children}
      <Grain opacity={0.09} />
    </AbsoluteFill>
  );
};
