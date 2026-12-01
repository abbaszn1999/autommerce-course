import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BadgeCheck, Globe, Image as ImageIcon, ScanSearch, Sparkles } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE, FIRE_X } from "../brand/tokens";
import { CharcoalBackdrop } from "../components/Backdrop";
import { Kicker, RiseWords } from "../components/Type";

export const PROTIP_DURATION = 270;

const CHIPS = [
  { icon: Globe, label: "Source URLs", from: "Source / Image Finder" },
  { icon: ImageIcon, label: "Image URLs", from: "Source / Image Finder" },
  { icon: ScanSearch, label: "Lens founds", from: "Lens Source Checker" },
];
const OUTCOMES = ["The exact model, not a look-alike", "Real specs from the maker's page", "Images that match the item"];

const CHIP_Y = [400, 530, 660];
const ENGINE = { x: 770, y: 470, w: 420, h: 200 };

const Wire: React.FC<{ d: string; at: number; len?: number }> = ({ d, at, len = 26 }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <path d={d} fill="none" stroke="url(#protipWire)" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />;
};

/**
 * The key tip: what the finders bring back becomes new columns, those columns
 * are ticked as source columns, and enrichment writes from that evidence.
 */
export type ProTipTiming = { chips: number[]; engine: number; outcomes: number[]; bottom: number };
const DEFAULT_TIMING: ProTipTiming = { chips: [24, 36, 48], engine: 84, outcomes: [150, 162, 174], bottom: 205 };

export const ProTip: React.FC<{ timing?: ProTipTiming }> = ({ timing = DEFAULT_TIMING }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const engine = spring({ frame: frame - timing.engine, fps, config: { damping: 16, stiffness: 120 } });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);
  return (
    <CharcoalBackdrop markOpacity={0.08}>
      <AbsoluteFill style={{ padding: "90px 120px", fontFamily: BRAND_FONT }}>
        <Kicker text="Pro tip" frame={frame} color="rgba(255,255,255,0.75)" />
        <div style={{ marginTop: 18, maxWidth: 1600 }}>
          <RiseWords text="What you find becomes what you write from." frame={frame - 4} size={70} weight={800} color={C.white} fire={["find", "write"]} />
        </div>

        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <linearGradient id="protipWire" x1="0" x2="1">
              <stop offset="0%" stopColor={C.lavender} />
              <stop offset="100%" stopColor={C.orange} />
            </linearGradient>
          </defs>
          {CHIP_Y.map((y, i) => (
            <Wire key={y} d={`M 590 ${y + 46} C 680 ${y + 46}, 690 ${ENGINE.y + 100}, ${ENGINE.x} ${ENGINE.y + 100}`} at={timing.engine - 22 + i * 6} />
          ))}
          {OUTCOMES.map((_, i) => (
            <Wire key={i} d={`M ${ENGINE.x + ENGINE.w} ${ENGINE.y + 100} C 1250 ${ENGINE.y + 100}, 1250 ${430 + i * 110}, 1300 ${430 + i * 110}`} at={timing.outcomes[i] - 20} />
          ))}
        </svg>

        {CHIPS.map(({ icon: Icon, label, from }, i) => {
          const p = spring({ frame: frame - timing.chips[i], fps, config: { damping: 16, stiffness: 150 } });
          return (
            <div
              key={label}
              style={{
                position: "absolute",
                left: 120,
                top: CHIP_Y[i],
                display: "flex",
                alignItems: "center",
                gap: 18,
                width: 470,
                padding: "16px 22px",
                borderRadius: 22,
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.14)",
                opacity: p,
                transform: `translateX(${(1 - p) * -40}px)`,
              }}
            >
              <div style={{ width: 54, height: 54, borderRadius: 16, background: `linear-gradient(135deg, ${C.purple}, ${C.violet})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={28} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 28, fontWeight: 700, color: C.white }}>{label}</div>
                <div style={{ fontSize: 18, fontWeight: 300, fontStyle: "italic", color: "rgba(255,255,255,0.6)" }}>new column · {from}</div>
              </div>
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: ENGINE.x,
            top: ENGINE.y,
            width: ENGINE.w,
            minHeight: ENGINE.h,
            padding: "30px 34px",
            borderRadius: 30,
            background: FIRE,
            boxShadow: `0 30px 80px ${C.red}55, 0 0 ${40 * pulse}px ${C.orange}55`,
            opacity: engine,
            transform: `scale(${0.85 + engine * 0.15})`,
            boxSizing: "border-box",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Sparkles size={34} color="#fff" />
            <div style={{ fontSize: 36, fontWeight: 800, color: C.white }}>Enrichment</div>
          </div>
          <div style={{ marginTop: 12, fontSize: 23, fontWeight: 300, fontStyle: "italic", color: "rgba(255,255,255,0.95)", lineHeight: 1.3 }}>
            Ticked as source columns, next to SKU, brand and model.
          </div>
        </div>

        {OUTCOMES.map((text, i) => {
          const p = spring({ frame: frame - timing.outcomes[i], fps, config: { damping: 18, stiffness: 150 } });
          return (
            <div
              key={text}
              style={{
                position: "absolute",
                left: 1310,
                top: 406 + i * 110,
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity: p,
                transform: `translateX(${(1 - p) * 40}px)`,
              }}
            >
              <BadgeCheck size={38} color={C.orange} />
              <span style={{ fontSize: 30, fontWeight: 600, color: C.white }}>{text}</span>
            </div>
          );
        })}

        <div
          style={{
            position: "absolute",
            left: 120,
            bottom: 96,
            fontSize: 34,
            fontWeight: 300,
            fontStyle: "italic",
            color: "rgba(255,255,255,0.82)",
            opacity: interpolate(frame, [timing.bottom, timing.bottom + 17], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          Run the finders first, then enrich:{" "}
          <span style={{ fontWeight: 700, fontStyle: "normal", backgroundImage: FIRE_X, WebkitBackgroundClip: "text", color: "transparent" }}>accuracy you can publish.</span>
        </div>
      </AbsoluteFill>
    </CharcoalBackdrop>
  );
};
