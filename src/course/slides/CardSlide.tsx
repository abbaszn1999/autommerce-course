import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { LucideIcon } from "lucide-react";
import { BRAND_FONT } from "../../brand/fonts";
import { C, FIRE, FIRE_X } from "../../brand/tokens";
import { PaperBackdrop } from "../../components/Backdrop";
import { Kicker, RiseWords } from "../../components/Type";

export type SlideCard = { icon: LucideIcon; title: string; line?: string; tag?: string };

/**
 * The course's explainer slide: kicker, a title with fire words, and cards that
 * land one by one on the narration (`appear` = frame per card). An optional
 * frame (`group`) draws the cards inside one container, e.g. "one workspace".
 */
export const CardSlide: React.FC<{
  kicker: string;
  title: string;
  fire?: string[];
  cards: SlideCard[];
  appear: number[];
  group?: { icon: LucideIcon; title: string; sub?: string; at: number };
  columns?: number;
  footer?: { text: string; at: number };
}> = ({ kicker, title, fire = [], cards, appear, group, columns, footer }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols = columns ?? Math.min(cards.length, 4);
  const compact = cards.length > 4 && cols > 3;
  const groupIn = group ? spring({ frame: frame - group.at, fps, config: { damping: 20, stiffness: 110 } }) : 1;
  const GroupIcon = group?.icon;
  const grid = (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: compact ? 22 : 28 }}>
      {cards.map((card, i) => {
        const p = spring({ frame: frame - (appear[i] ?? 0), fps, config: { damping: 17, stiffness: 130 } });
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            style={{
              background: C.white,
              borderRadius: 28,
              padding: compact ? "28px 28px 30px" : "36px 34px 38px",
              boxShadow: "0 24px 60px rgba(40,10,80,0.12), 0 0 0 1px rgba(64,0,149,0.07)",
              opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
              transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + p * 0.06})`,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div
                style={{
                  width: compact ? 64 : 76,
                  height: compact ? 64 : 76,
                  borderRadius: 22,
                  backgroundImage: FIRE,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: `0 14px 34px ${C.red}44`,
                }}
              >
                <Icon size={compact ? 32 : 38} color="#fff" strokeWidth={2} />
              </div>
              {card.tag && <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: C.purple }}>{card.tag}</div>}
            </div>
            <div style={{ marginTop: compact ? 22 : 28, fontSize: compact ? 30 : 36, fontWeight: 800, letterSpacing: -0.8, color: C.ink, lineHeight: 1.08 }}>{card.title}</div>
            {card.line && <div style={{ marginTop: 12, fontSize: compact ? 21 : 24, fontWeight: 400, color: C.gray, lineHeight: 1.32 }}>{card.line}</div>}
          </div>
        );
      })}
    </div>
  );
  const footerIn = footer ? interpolate(frame - footer.at, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <PaperBackdrop ringOpacity={0.5}>
      <AbsoluteFill style={{ padding: `110px 130px ${footer ? 150 : 110}px`, fontFamily: BRAND_FONT, display: "flex", flexDirection: "column" }}>
        <Kicker text={kicker} frame={frame - 2} />
        <div style={{ marginTop: 26, maxWidth: 1500 }}>
          <RiseWords text={title} frame={frame - 6} size={76} weight={800} fire={fire} letterSpacing={-2.4} />
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 30 }}>
          {group && GroupIcon ? (
            <div
              style={{
                borderRadius: 36,
                padding: "28px 34px 34px",
                border: `2.5px dashed ${C.lavender}`,
                background: "rgba(255,255,255,0.45)",
                opacity: groupIn,
                transform: `scale(${0.97 + groupIn * 0.03})`,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 26 }}>
                <div style={{ width: 52, height: 52, borderRadius: 16, background: C.violet, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <GroupIcon size={28} color="#fff" strokeWidth={2} />
                </div>
                <div style={{ fontSize: 32, fontWeight: 800, color: C.violet, letterSpacing: -0.6 }}>{group.title}</div>
                {group.sub && <div style={{ fontSize: 24, fontWeight: 400, color: C.gray }}>{group.sub}</div>}
              </div>
              {grid}
            </div>
          ) : (
            grid
          )}
        </div>
        {footer && (
          <div style={{ position: "absolute", left: 130, bottom: 82, display: "flex", alignItems: "center", gap: 14, opacity: footerIn }}>
            <div style={{ width: 36 * footerIn, height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
            <span style={{ fontSize: 28, fontWeight: 500, fontStyle: "italic", color: C.purple }}>{footer.text}</span>
          </div>
        )}
      </AbsoluteFill>
    </PaperBackdrop>
  );
};
