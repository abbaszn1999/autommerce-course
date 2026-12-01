import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useVideoConfig } from "remotion";
import { useSceneFrame } from "./sceneTime";
import { FileSpreadsheet, FolderTree, Package, PackageCheck, PackagePlus, Tags } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE, FIRE_X } from "../brand/tokens";
import { PaperBackdrop } from "../components/Backdrop";
import { LogoMark } from "../components/Logo";
import { Kicker, RiseWords } from "../components/Type";

export const FEED_DURATION = 330;

const Card: React.FC<{ icon: LucideIcon; title: string; line: string; at: number; x: number; y: number; tone?: "fire" | "violet" | "light" }> = ({
  icon: Icon,
  title,
  line,
  at,
  x,
  y,
  tone = "light",
}) => {
  const frame = useSceneFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - at, fps, config: { damping: 17, stiffness: 140 } });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 400,
        display: "flex",
        alignItems: "center",
        gap: 20,
        padding: "22px 26px",
        borderRadius: 26,
        background: C.white,
        border: `1px solid ${C.mist}`,
        boxShadow: "0 24px 60px rgba(64,0,149,0.12)",
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + p * 0.06})`,
        fontFamily: BRAND_FONT,
      }}
    >
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 20,
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: tone === "fire" ? FIRE : tone === "violet" ? `linear-gradient(135deg, ${C.purple}, ${C.violet})` : `${C.purple}14`,
        }}
      >
        <Icon size={32} color={tone === "light" ? C.violet : "#fff"} strokeWidth={2.1} />
      </div>
      <div>
        <div style={{ fontSize: 30, fontWeight: 800, color: C.ink, letterSpacing: -0.6 }}>{title}</div>
        <div style={{ fontSize: 21, fontWeight: 300, fontStyle: "italic", color: C.gray, marginTop: 2 }}>{line}</div>
      </div>
    </div>
  );
};

/** An SVG connector that draws itself from start to end. */
const Wire: React.FC<{ d: string; at: number; len?: number }> = ({ d, at, len = 40 }) => {
  const frame = useSceneFrame();
  const p = interpolate(frame, [at, at + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <path d={d} fill="none" stroke="url(#wire)" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
  );
};

/**
 * Why Products and Categories come first: they are what a new supplier sheet is
 * matched and classified against.
 */
export const FeedTheSystem: React.FC = () => {
  const frame = useSceneFrame();
  const { fps } = useVideoConfig();
  const core = spring({ frame: frame - 70, fps, config: { damping: 16, stiffness: 120 } });
  const sheet = spring({ frame: frame - 150, fps, config: { damping: 18, stiffness: 120 } });
  const sheetY = interpolate(sheet, [0, 1], [-140, 0]);
  const glow = 0.5 + 0.5 * Math.sin(frame / 9);
  return (
    <PaperBackdrop ringOpacity={0.5}>
      <AbsoluteFill style={{ padding: "84px 110px", fontFamily: BRAND_FONT }}>
        <Kicker text="Before you start" frame={frame} />
        <div style={{ marginTop: 18 }}>
          <RiseWords text="Feed the system first." frame={frame - 4} size={78} weight={800} fire={["first."]} />
        </div>

        <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            {/* User-space units: a gradient in bounding-box units disappears on a perfectly vertical line. */}
            <linearGradient id="wire" gradientUnits="userSpaceOnUse" x1="500" y1="0" x2="1400" y2="0">
              <stop offset="0%" stopColor={C.lavender} />
              <stop offset="100%" stopColor={C.violet} />
            </linearGradient>
          </defs>
          <Wire d="M 520 470 C 640 470, 660 610, 790 610" at={60} />
          <Wire d="M 520 770 C 640 770, 660 640, 790 640" at={66} />
          <Wire d="M 960 340 L 960 520" at={170} len={24} />
          <Wire d="M 1130 600 C 1250 600, 1260 470, 1390 470" at={210} />
          <Wire d="M 1130 640 C 1250 640, 1260 770, 1390 770" at={218} />
        </svg>

        <Card icon={Package} title="Products" line="Your catalog · 997 items" at={24} x={110} y={420} tone="light" />
        <Card icon={FolderTree} title="Categories" line="Your store's own collections" at={34} x={110} y={720} tone="light" />

        <div
          style={{
            position: "absolute",
            left: 790,
            top: 520,
            width: 340,
            height: 210,
            borderRadius: 30,
            background: C.ink,
            boxShadow: `0 30px 80px rgba(28,27,34,0.35), 0 0 ${50 * glow}px ${C.violet}55`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 14,
            opacity: core,
            transform: `scale(${0.85 + core * 0.15})`,
          }}
        >
          <LogoMark height={70} />
          <div style={{ fontSize: 30, fontWeight: 800, color: C.white, letterSpacing: -0.6 }}>Catalog Intelligence</div>
        </div>

        <div
          style={{
            position: "absolute",
            left: 860,
            top: 250 + sheetY,
            width: 200,
            padding: "16px 18px",
            borderRadius: 20,
            background: C.white,
            border: `1.5px dashed ${C.purple}55`,
            display: "flex",
            alignItems: "center",
            gap: 12,
            opacity: sheet,
            boxShadow: "0 16px 40px rgba(64,0,149,0.12)",
          }}
        >
          <FileSpreadsheet size={34} color="#16A34A" />
          <div style={{ fontSize: 19, fontWeight: 600, color: C.ink, lineHeight: 1.15 }}>
            Supplier sheet
            <div style={{ fontSize: 15, fontWeight: 300, color: C.gray }}>10 rows</div>
          </div>
        </div>

        <Card icon={PackagePlus} title="8 new" line="To import, enrich and categorize" at={222} x={1390} y={420} tone="fire" />
        <Card icon={PackageCheck} title="2 existing" line="To update what you already sell" at={232} x={1390} y={720} tone="violet" />

        <div
          style={{
            position: "absolute",
            left: 110,
            bottom: 70,
            display: "flex",
            alignItems: "center",
            gap: 14,
            opacity: interpolate(frame, [262, 280], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          <Tags size={26} color={C.purple} />
          <span style={{ fontSize: 26, fontWeight: 300, fontStyle: "italic", color: C.gray }}>
            Matching splits every sheet for you, and Categorize files products into{" "}
            <span style={{ fontWeight: 600, fontStyle: "normal", backgroundImage: FIRE_X, WebkitBackgroundClip: "text", color: "transparent" }}>your</span> collections.
          </span>
        </div>
      </AbsoluteFill>
    </PaperBackdrop>
  );
};
