import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { PaperBackdrop } from "../components/Backdrop";
import { Logo } from "../components/Logo";
import { Kicker } from "../components/Type";
import { C } from "../brand/tokens";

/** 0–4s: the logo builds from its real pieces on the brand paper. */
export const LogoOpen: React.FC<{ lesson?: string }> = ({ lesson = "01" }) => {
  const frame = useCurrentFrame();
  const settle = interpolate(frame, [70, 130], [1, 0.94], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const glow = interpolate(frame, [20, 70], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <PaperBackdrop>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            position: "absolute",
            width: 900,
            height: 900,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${C.lavender}55 0%, transparent 62%)`,
            opacity: glow,
          }}
        />
        <div style={{ transform: `scale(${settle}) translateY(-30px)` }}>
          <Logo size={600} frame={frame} />
        </div>
        <div style={{ position: "absolute", bottom: 118 }}>
          <Kicker text={`AI Commerce Operations  ·  Lesson ${lesson}`} frame={frame - 74} />
        </div>
      </AbsoluteFill>
    </PaperBackdrop>
  );
};
