import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AlertTriangle, ImageOff } from "lucide-react";
import { FONT, P, fr, onHit, rand } from "../base";
import { FireSpace, Grain, LightSpace } from "../look";
import { SlamWord } from "../kinetic";

/** Cuts land on the music: the first hit, then every other beat of the intro drum run. */
export const COLD = {
  cuts: [onHit(0.07), onHit(0.743), onHit(1.416), onHit(2.09), onHit(2.763), onHit(3.437)],
  sheetHits: [fr(3.668), fr(3.891), fr(4.115), fr(4.339), fr(4.563)],
  end: onHit(4.783),
};

const BlackSpace: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: "#07060B", overflow: "hidden" }}>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 60% at 50% 45%, #17121F 0%, #07060B 75%)" }} />
    {children}
    <Grain opacity={0.08} />
  </AbsoluteFill>
);

const Center: React.FC<{ children: React.ReactNode; y?: number }> = ({ children, y = 0 }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateY(${y}px)` }}>
    <div style={{ display: "flex", alignItems: "baseline", gap: 34 }}>{children}</div>
  </AbsoluteFill>
);

/** Product rows streaming upward behind "1,000 products." */
const RowStream: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ opacity: 0.55 }}>
    {Array.from({ length: 16 }, (_, i) => {
      const y = ((i * 84 - t * 26) % (16 * 84) + 16 * 84) % (16 * 84) - 84;
      return (
        <div key={i} style={{ position: "absolute", left: 140, right: 140, top: y, height: 58, display: "flex", gap: 24, alignItems: "center", borderBottom: "1px solid rgba(18,15,26,0.07)" }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: "rgba(18,15,26,0.06)" }} />
          <div style={{ width: 160 + rand(i) * 260, height: 14, borderRadius: 7, background: "rgba(18,15,26,0.09)" }} />
          <div style={{ width: 120, height: 14, borderRadius: 7, background: "rgba(18,15,26,0.06)" }} />
          <div style={{ flex: 1 }} />
          <div style={{ width: 90, height: 14, borderRadius: 7, background: "rgba(18,15,26,0.06)" }} />
        </div>
      );
    })}
  </AbsoluteFill>
);

/** A grid of empty cells whose red flags flick on one by one. */
const EmptyCells: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gridAutoRows: 118, gap: 14, padding: "40px 60px", opacity: 0.9, transform: `scale(${1.04 + t * 0.004})` }}>
    {Array.from({ length: 64 }, (_, i) => {
      const on = rand(i + 3) * 12 < t;
      return (
        <div key={i} style={{ borderRadius: 14, border: on ? "2px dashed rgba(255,77,77,0.75)" : "1px solid rgba(255,255,255,0.06)", background: on ? "rgba(196,0,0,0.12)" : "rgba(255,255,255,0.02)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontSize: 30, color: on ? "rgba(255,120,120,0.85)" : "rgba(255,255,255,0.12)" }}>
          —
        </div>
      );
    })}
  </AbsoluteFill>
);

/** Broken-image placeholders drifting across the fire. */
const NoImages: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ opacity: 0.22 }}>
    {Array.from({ length: 18 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: (i % 6) * 330 + 40 + (Math.floor(i / 6) % 2) * 160 - t * 3, top: Math.floor(i / 6) * 360 + 30, width: 220, height: 220, borderRadius: 28, border: "3px solid rgba(255,255,255,0.8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <ImageOff size={92} color="white" strokeWidth={1.5} />
      </div>
    ))}
  </AbsoluteFill>
);

/** A search result buried on page 9. */
const Buried: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
    <div style={{ position: "absolute", fontFamily: FONT, fontWeight: 900, fontSize: 760, letterSpacing: -40, color: "rgba(18,15,26,0.045)", transform: `translateY(${-t * 1.5}px)` }}>#87</div>
    <div style={{ position: "absolute", bottom: 150 + t * 1.2, left: 560, right: 560, padding: "22px 30px", borderRadius: 18, background: "white", boxShadow: "0 20px 50px rgba(18,15,26,0.08)", fontFamily: FONT }}>
      <div style={{ fontSize: 18, color: "#1a7f37" }}>yourstore.com › collections</div>
      <div style={{ fontSize: 26, color: "#1a0dab", fontWeight: 500, marginTop: 4 }}>Wireless headphones – Your Store</div>
      <div style={{ fontSize: 16, color: "#6B6A75", marginTop: 6 }}>Page 9 of results</div>
    </div>
  </AbsoluteFill>
);

/** An analytics line that drops and goes flat. */
const Flatline: React.FC<{ t: number }> = ({ t }) => {
  const draw = interpolate(t, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const path = "M 0 260 C 120 250, 200 120, 320 160 S 520 300, 640 330 L 1920 336";
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end" }}>
      <svg width={1920} height={520} viewBox="0 0 1920 520" style={{ position: "absolute", bottom: 40, opacity: 0.85 }}>
        <defs>
          <linearGradient id="flat" x1="0" x2="1">
            <stop offset="0" stopColor="#FF6B4A" stopOpacity="0.2" />
            <stop offset="0.35" stopColor="#FF4D4D" />
            <stop offset="1" stopColor="#C40000" />
          </linearGradient>
        </defs>
        <path d={path} fill="none" stroke="url(#flat)" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
      </svg>
    </AbsoluteFill>
  );
};

const SHEET_ROWS = [
  ["ACM-1001", "Sony WH-1000XM5", "", "", "349"],
  ["ACM-1002", "AirPods Pro 2 USB-C", "", "N/A", "249"],
  ["ACM-1003", "Galaxy Watch6 Classic", "??", "", ""],
  ["ACM-1004", "Canon EOS R50 kit", "", "", "679"],
  ["ACM-1005", "Anker 737 PowerCore", "", "N/A", "109"],
  ["ACM-1006", "MX Master 3S", "", "", "99"],
  ["ACM-1007", "DualSense controller", "??", "", ""],
  ["ACM-1008", "Nest Mini 2nd gen", "", "", "49"],
];
const SHEET_HEAD = ["SKU", "Product", "Specs", "Image", "Price"];
const FLAGS: Array<[number, number, string]> = [
  [0, 2, "Missing"],
  [2, 4, "Missing"],
  [4, 3, "No image"],
  [1, 2, "Missing"],
  [6, 4, "No price"],
];

/** The supplier sheet as it really arrives, with problems flagging on each hit. */
const MessySheet: React.FC<{ start: number; hits: number[] }> = ({ start, hits }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - start;
  const push = interpolate(frame, [start, COLD.end + 4], [1, 1.55], { extrapolateRight: "clamp" });
  const enter = spring({ frame: t, fps, config: { damping: 20, stiffness: 160 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 1800 }}>
      <div
        style={{
          width: 1380,
          borderRadius: 24,
          background: "#FBFAFD",
          boxShadow: "0 60px 140px rgba(0,0,0,0.6)",
          overflow: "hidden",
          fontFamily: FONT,
          transform: `scale(${push * (0.9 + 0.1 * enter)}) rotateX(${16 - t * 0.25}deg) rotateZ(${-5 + t * 0.06}deg) translateY(${(1 - enter) * 120}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 26px", background: "#F1EEF6", borderBottom: "1px solid #E4DFEC" }}>
          <div style={{ width: 22, height: 22, borderRadius: 6, background: "#1D6F42" }} />
          <span style={{ fontSize: 22, fontWeight: 600, color: P.ink }}>supplier_feed_FINAL_v7.xlsx</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "190px 380px 1fr 1fr 170px" }}>
          {SHEET_HEAD.map((h) => (
            <div key={h} style={{ padding: "14px 22px", fontSize: 18, fontWeight: 700, color: "#6B6A75", letterSpacing: 1, textTransform: "uppercase", borderBottom: "1px solid #E4DFEC" }}>
              {h}
            </div>
          ))}
          {SHEET_ROWS.map((row, r) =>
            row.map((cell, c) => {
              const flag = FLAGS.findIndex(([fr_, fc]) => fr_ === r && fc === c);
              const flagged = flag >= 0 && frame >= hits[flag];
              const pop = flagged ? spring({ frame: frame - hits[flag], fps, config: { damping: 12, stiffness: 320 } }) : 0;
              return (
                <div key={`${r}-${c}`} style={{ position: "relative", padding: "15px 22px", fontSize: 23, color: cell === "N/A" || cell === "??" ? "#C40000" : P.ink, borderBottom: "1px solid #EEEAF3", background: flagged ? "rgba(196,0,0,0.07)" : undefined, minHeight: 28 }}>
                  {cell || <span style={{ color: "#D5D0DD" }}>—</span>}
                  {flagged && (
                    <div style={{ position: "absolute", left: 14, top: 8, display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999, background: P.red, color: "white", fontSize: 19, fontWeight: 700, transform: `scale(${pop})`, boxShadow: "0 8px 22px rgba(196,0,0,0.45)" }}>
                      <AlertTriangle size={18} color="white" />
                      {FLAGS[flag][2]}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 0–4.8 s, music only: five pains slam in on the intro's drum hits, each on its own
 * background (white, black, fire), then the real supplier sheet flags itself red.
 */
export const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const [c1, c2, c3, c4, c5, c6] = COLD.cuts;
  const t = (from: number) => frame - from;
  if (frame < c2)
    return (
      <LightSpace>
        <RowStream t={t(0)} />
        <Center>
          <SlamWord text="1,000" at={c1} size={210} paint="fire" origin="right" />
          <SlamWord text="products." at={c1 + 3} size={210} color={P.ink} origin="left" />
        </Center>
      </LightSpace>
    );
  if (frame < c3)
    return (
      <BlackSpace>
        <EmptyCells t={t(c2)} />
        <Center>
          <SlamWord text="Empty" at={c2} size={220} origin="right" />
          <SlamWord text="specs." at={c2 + 3} size={220} paint="fire" origin="left" />
        </Center>
      </BlackSpace>
    );
  if (frame < c4)
    return (
      <FireSpace>
        <NoImages t={t(c3)} />
        <Center>
          <SlamWord text="No images." at={c3} size={230} />
        </Center>
      </FireSpace>
    );
  if (frame < c5)
    return (
      <LightSpace>
        <Buried t={t(c4)} />
        <Center y={-90}>
          <SlamWord text="Zero" at={c4} size={230} color={P.ink} origin="right" />
          <SlamWord text="SEO." at={c4 + 3} size={230} paint="fire" origin="left" />
        </Center>
      </LightSpace>
    );
  if (frame < c6)
    return (
      <BlackSpace>
        <Flatline t={t(c5)} />
        <Center y={-80}>
          <SlamWord text="No traffic." at={c5} size={230} />
        </Center>
      </BlackSpace>
    );
  const out = interpolate(frame, [COLD.end - 2, COLD.end + 6], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <BlackSpace>
      <AbsoluteFill style={{ opacity: out }}>
        <MessySheet start={c6} hits={COLD.sheetHits} />
      </AbsoluteFill>
    </BlackSpace>
  );
};

export const COLD_LEN = COLD.end + fr(0.25);
