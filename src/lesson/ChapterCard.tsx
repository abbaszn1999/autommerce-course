import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { LucideIcon } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE } from "../brand/tokens";
import { CharcoalBackdrop } from "../components/Backdrop";
import { Kicker, RiseWords } from "../components/Type";

export const CHAPTER_DURATION = 84;

/** Dark title card between chapters: outlined number, fire icon tile, title, one promise line. */
export const ChapterCard: React.FC<{ number: string; title: string; line: string; icon: LucideIcon; kicker?: string }> = ({
  number,
  title,
  line,
  icon: Icon,
  kicker = "Catalog Intelligence",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tile = spring({ frame: frame - 4, fps, config: { damping: 14, stiffness: 150 } });
  const numberIn = spring({ frame, fps, config: { damping: 26, stiffness: 70 } });
  const drift = interpolate(frame, [0, CHAPTER_DURATION], [0, -40]);
  return (
    <CharcoalBackdrop markOpacity={0.09}>
      <AbsoluteFill style={{ fontFamily: BRAND_FONT }}>
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 70,
            fontSize: 560,
            fontWeight: 800,
            lineHeight: 1,
            letterSpacing: -20,
            color: "transparent",
            WebkitTextStroke: `3px ${C.red}`,
            opacity: 0.55 * numberIn,
            transform: `translateX(${(1 - numberIn) * -80 + drift}px)`,
          }}
        >
          {number}
        </div>
        <div style={{ position: "absolute", left: 640, top: 330, display: "flex", flexDirection: "column", gap: 26 }}>
          <Kicker text={`${kicker}  ·  Chapter ${number}`} frame={frame - 6} color="rgba(255,255,255,0.7)" />
          <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
            <div
              style={{
                width: 128,
                height: 128,
                borderRadius: 36,
                backgroundImage: FIRE,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: `0 24px 60px ${C.red}66`,
                transform: `scale(${tile}) rotate(${(1 - tile) * -14}deg)`,
              }}
            >
              <Icon size={66} color="#fff" strokeWidth={2} />
            </div>
            <div style={{ whiteSpace: "nowrap" }}>
              <RiseWords text={title} frame={frame - 8} size={title.length > 14 ? 92 : 120} weight={800} color={C.white} letterSpacing={-4} />
            </div>
          </div>
          <div style={{ maxWidth: 1100 }}>
            <RiseWords text={line} frame={frame - 18} size={42} weight={300} italic color="rgba(255,255,255,0.78)" stagger={2} letterSpacing={0} />
          </div>
        </div>
      </AbsoluteFill>
    </CharcoalBackdrop>
  );
};
