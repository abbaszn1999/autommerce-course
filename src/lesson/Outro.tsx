import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Columns3, FolderTree, Globe, Image as ImageIcon, PenLine, ScanSearch, Wrench, PackageCheck } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE } from "../brand/tokens";
import { CharcoalBackdrop, PaperBackdrop } from "../components/Backdrop";
import { Logo } from "../components/Logo";
import { FireText, Kicker } from "../components/Type";

export const OUTRO_DURATION = 420;

const RECAP = [
  { icon: Columns3, text: "Ask for any column" },
  { icon: PenLine, text: "Instruct every column" },
  { icon: PackageCheck, text: "New vs existing, matched" },
  { icon: FolderTree, text: "Your own categories" },
  { icon: Globe, text: "Exact item, from the web" },
  { icon: ImageIcon, text: "Real product images" },
  { icon: ScanSearch, text: "Search by image" },
  { icon: Wrench, text: "Bulk edits & AI functions" },
];

export type OutroCopy = {
  kicker: string;
  headline: string;
  fire: string;
  recap: Array<{ icon: React.ComponentType<{ size?: number; color?: string }>; text: string }>;
  line: string;
  complete: string;
};

const LESSON01_COPY: OutroCopy = {
  kicker: "Catalog Intelligence",
  headline: "One workspace.",
  fire: "Every product, ready.",
  recap: RECAP,
  line: "Replaces manual data entry, SEO copywriting, AEO & GEO content and catalog operations.",
  complete: "Lesson 01 complete  ·  Catalog Intelligence",
};

/** Recap of everything shown, then the brand sign-off (timed to the narration). */
export const Outro: React.FC<{ logoAt?: number; cardsAt?: number; cardEvery?: number; lineAt?: number; copy?: OutroCopy }> = ({
  logoAt = 250,
  cardsAt = 26,
  cardEvery = 7,
  lineAt = 120,
  copy = LESSON01_COPY,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const LOGO_AT = logoAt;
  const toLogo = interpolate(frame, [LOGO_AT - 14, LOGO_AT + 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

  if (frame >= LOGO_AT) {
    const local = frame - LOGO_AT;
    return (
      <PaperBackdrop>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: BRAND_FONT }}>
          <div style={{ transform: "translateY(-40px)" }}>
            <Logo size={520} frame={local} />
          </div>
          <div style={{ position: "absolute", bottom: 120, opacity: interpolate(local, [60, 80], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
            <Kicker text={copy.complete} frame={local - 60} />
          </div>
        </AbsoluteFill>
      </PaperBackdrop>
    );
  }

  return (
    <CharcoalBackdrop markOpacity={0.08}>
      <AbsoluteFill style={{ padding: "100px 120px", fontFamily: BRAND_FONT, opacity: 1 - toLogo }}>
        <Kicker text={copy.kicker} frame={frame} color="rgba(255,255,255,0.75)" />
        <div style={{ marginTop: 22, fontSize: 92, fontWeight: 800, color: C.white, letterSpacing: -3, lineHeight: 1.02 }}>
          {copy.headline}
          <br />
          <FireText>{copy.fire}</FireText>
        </div>
        <div style={{ marginTop: 56, display: "grid", gridTemplateColumns: "repeat(4, 400px)", gap: 22 }}>
          {copy.recap.map(({ icon: Icon, text }, i) => {
            const p = spring({ frame: frame - cardsAt - i * cardEvery, fps, config: { damping: 17, stiffness: 160 } });
            return (
              <div
                key={text}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "20px 22px",
                  borderRadius: 22,
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.13)",
                  opacity: p,
                  transform: `translateY(${(1 - p) * 30}px)`,
                }}
              >
                <div style={{ width: 50, height: 50, borderRadius: 15, backgroundImage: FIRE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <Icon size={26} color="#fff" />
                </div>
                <span style={{ fontSize: 26, fontWeight: 600, color: C.white }}>{text}</span>
              </div>
            );
          })}
        </div>
        <div
          style={{
            marginTop: 60,
            fontSize: 34,
            fontWeight: 300,
            fontStyle: "italic",
            color: "rgba(255,255,255,0.8)",
            opacity: interpolate(frame, [lineAt, lineAt + 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {copy.line}
        </div>
      </AbsoluteFill>
    </CharcoalBackdrop>
  );
};
