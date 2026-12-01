import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C } from "../brand/tokens";
import { Logo } from "./Logo";

/**
 * The brand cover look: off-white paper with one huge, faint lavender ring
 * (brand guide page 1) that turns very slowly, plus a fine dot grid.
 */
export const PaperBackdrop: React.FC<{ ringOpacity?: number; children?: React.ReactNode }> = ({
  ringOpacity = 1,
  children,
}) => {
  const frame = useCurrentFrame();
  const turn = interpolate(frame, [0, 900], [0, 24]);
  return (
    <AbsoluteFill style={{ background: C.paper, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${C.lavender}55 1.2px, transparent 1.2px)`,
          backgroundSize: "34px 34px",
          opacity: 0.55,
          maskImage: "radial-gradient(ellipse at 50% 50%, black 30%, transparent 80%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 1700,
          height: 1700,
          right: -620,
          top: -560,
          borderRadius: "50%",
          border: `150px solid ${C.mist}`,
          opacity: ringOpacity,
          transform: `rotate(${turn}deg)`,
        }}
      />
      {children}
    </AbsoluteFill>
  );
};

/**
 * The premium dark look (business card, wall sign): charcoal with a soft
 * violet glow and a mega-crop of the mark bleeding off the edge.
 */
export const CharcoalBackdrop: React.FC<{ children?: React.ReactNode; markOpacity?: number }> = ({
  children,
  markOpacity = 0.12,
}) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 600], [0, -60]);
  return (
    <AbsoluteFill style={{ background: C.charcoal, overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 700px at 78% 30%, ${C.violet}66 0%, transparent 60%), radial-gradient(900px 600px at 10% 90%, ${C.maroon}55 0%, transparent 60%)`,
        }}
      />
      {/* Mega-crop of the mark bleeding off the right edge, as on the brand cover. */}
      <div style={{ position: "absolute", left: 980, top: -520 + drift, opacity: markOpacity, filter: "saturate(1.1)" }}>
        <Logo size={2300} frame={999} showWordmark={false} showTagline={false} />
      </div>
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1.2px, transparent 1.2px)",
          backgroundSize: "34px 34px",
        }}
      />
      {children}
    </AbsoluteFill>
  );
};
