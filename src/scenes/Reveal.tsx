import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Columns3, FolderTree, Globe, Image as ImageIcon, PenLine, ScanSearch } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE, FIRE_X } from "../brand/tokens";
import { CharcoalBackdrop } from "../components/Backdrop";
import { LogoMark } from "../components/Logo";
import { FireText } from "../components/Type";

export type PromiseCard = { icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>; text: string };

const PROMISES: PromiseCard[] = [
  { icon: Columns3, text: "Ask for any column" },
  { icon: PenLine, text: "Instruct every column" },
  { icon: Globe, text: "Find the exact item on the web" },
  { icon: ImageIcon, text: "Bring back its images" },
  { icon: ScanSearch, text: "Search by image" },
  { icon: FolderTree, text: "Categorize to your store" },
];
const REPLACES = ["Manual data entry", "SEO copywriting", "AEO & GEO content", "Catalog operations"];

/** The product name lands, then what it does, then what it replaces (timed to the narration). */
export const Reveal: React.FC<{
  replacesAt?: number;
  cardEvery?: number;
  /** First word of the product name; the second word (`suffix`) is painted in fire. */
  name?: string;
  suffix?: string;
  promises?: PromiseCard[];
  replaces?: string[];
  replacesLabel?: string;
  cardsAt?: number;
}> = ({
  replacesAt = 140,
  cardEvery = 11,
  cardsAt = 46,
  name = "Catalog",
  suffix = "Intelligence",
  promises = PROMISES,
  replaces = REPLACES,
  replacesLabel = "One workspace that replaces",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const REPLACES_AT = replacesAt;
  const CARD_EVERY = cardEvery;
  const CARDS_AT = cardsAt;

  const meet = interpolate(frame, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const title = spring({ frame: frame - 6, fps, config: { damping: 18, stiffness: 110 } });
  const titleBlur = interpolate(title, [0, 1], [16, 0]);
  const lift = interpolate(frame, [CARDS_AT - 8, CARDS_AT + 14], [0, -205], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const titleScale = interpolate(frame, [CARDS_AT - 8, CARDS_AT + 14], [1, 0.68], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <CharcoalBackdrop>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: BRAND_FONT }}>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `translateY(${lift}px) scale(${titleScale})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: meet, marginBottom: 18 }}>
            <LogoMark height={64} />
            <span style={{ fontSize: 40, fontWeight: 300, fontStyle: "italic", color: "rgba(255,255,255,0.75)" }}>Meet</span>
          </div>
          <div
            style={{
              fontSize: 168,
              fontWeight: 800,
              letterSpacing: -5,
              color: C.white,
              lineHeight: 1,
              opacity: title,
              filter: `blur(${titleBlur}px)`,
              transform: `translateY(${(1 - title) * 50}px)`,
              whiteSpace: "nowrap",
            }}
          >
            {name} <FireText>{suffix}</FireText>
          </div>
        </div>

        <div style={{ position: "absolute", top: 480, display: "grid", gridTemplateColumns: "repeat(3, 560px)", gap: 26 }}>
          {promises.map(({ icon: Icon, text }, i) => {
            const p = spring({ frame: frame - CARDS_AT - i * CARD_EVERY, fps, config: { damping: 17, stiffness: 150 } });
            const fade = interpolate(frame, [REPLACES_AT - 6, REPLACES_AT + 10], [1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div
                key={text}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 20,
                  padding: "24px 28px",
                  borderRadius: 26,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
                  opacity: p * fade,
                  transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + p * 0.08})`,
                }}
              >
                <div
                  style={{
                    width: 58,
                    height: 58,
                    borderRadius: 18,
                    backgroundImage: FIRE,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxShadow: `0 10px 26px ${C.red}55`,
                  }}
                >
                  <Icon size={30} color="#fff" strokeWidth={2.2} />
                </div>
                <span style={{ fontSize: 30, fontWeight: 600, color: C.white, lineHeight: 1.15 }}>{text}</span>
              </div>
            );
          })}
        </div>

        <div style={{ position: "absolute", bottom: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
          <div
            style={{
              fontSize: 30,
              fontWeight: 300,
              fontStyle: "italic",
              color: "rgba(255,255,255,0.7)",
              opacity: interpolate(frame, [REPLACES_AT, REPLACES_AT + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            {replacesLabel}
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            {replaces.map((label, i) => {
              const start = REPLACES_AT + 8 + i * 9;
              const p = spring({ frame: frame - start, fps, config: { damping: 18, stiffness: 160 } });
              const strike = interpolate(frame, [start + 14, start + 26], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: Easing.inOut(Easing.cubic),
              });
              return (
                <div
                  key={label}
                  style={{
                    position: "relative",
                    padding: "14px 26px",
                    borderRadius: 999,
                    border: "1.5px solid rgba(255,255,255,0.22)",
                    color: `rgba(255,255,255,${0.95 - strike * 0.45})`,
                    fontSize: 28,
                    fontWeight: 500,
                    opacity: p,
                    transform: `translateY(${(1 - p) * 24}px)`,
                  }}
                >
                  {label}
                  <div
                    style={{
                      position: "absolute",
                      left: 18,
                      top: "50%",
                      height: 4,
                      marginTop: -2,
                      borderRadius: 2,
                      width: `calc((100% - 36px) * ${strike})`,
                      backgroundImage: FIRE_X,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </CharcoalBackdrop>
  );
};
