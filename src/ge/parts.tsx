import React from "react";
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Check, TrendingUp } from "lucide-react";
import { FIRE, FONT, GROW, P } from "../os/base";
import { ramp } from "../os/ui";
import { AT, W } from "./timeline";

export const img = (n: string) => staticFile(`promo/products/${n}.jpg`);

/** The Growth Engine app icon: a green trend line on a dark glass tile. */
export const GEIcon: React.FC<{ size: number; glow?: number }> = ({ size, glow = 1 }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <div style={{ position: "absolute", inset: -size * 0.9, borderRadius: "50%", background: `radial-gradient(circle, rgba(74,222,128,${0.34 * glow}) 0%, rgba(16,185,129,${0.18 * glow}) 35%, transparent 70%)` }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: size * 0.26,
        background: "linear-gradient(150deg, #134E2C 0%, #0A2A17 60%, #06180D 100%)",
        border: "1.5px solid rgba(134,239,172,0.55)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.16)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <TrendingUp size={size * 0.56} color="#4ADE80" strokeWidth={2.3} />
    </div>
  </div>
);

/** The seven steps of the engine; each lights up as the voice reaches it. */
export const STEPS = [
  { t: "Research", at: AT.research },
  { t: "Extract", at: AT.extract },
  { t: "Classify", at: W("extract", "classifies") },
  { t: "Match", at: AT.match },
  { t: "Build", at: AT.build },
  { t: "Optimize", at: AT.content },
  { t: "Rank", at: AT.rank },
];
export const RAIL = { from: AT.research - 4, to: AT.money + 4 };

/** Pipeline progress rail pinned to the top of every step scene. */
export const Rail: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < RAIL.from || frame > RAIL.to) return null;
  const enter = spring({ frame: frame - RAIL.from, fps, config: { damping: 18, stiffness: 160 } });
  const out = 1 - ramp(frame, RAIL.to - 10, RAIL.to);
  let active = 0;
  STEPS.forEach((s, i) => {
    if (frame >= s.at) active = i;
  });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 34, display: "flex", justifyContent: "center", zIndex: 800, opacity: enter * out, transform: `translateY(${(1 - enter) * -40 - (1 - out) * 30}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: 7, borderRadius: 999, background: "rgba(14,10,26,0.86)", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 18px 50px rgba(0,0,0,0.3)", fontFamily: FONT }}>
        {STEPS.map((s, i) => {
          const isActive = i === active;
          const done = i < active;
          const on = isActive ? spring({ frame: frame - s.at, fps, config: { damping: 13, stiffness: 260 } }) : 0;
          return (
            <React.Fragment key={s.t}>
              {i > 0 && <div style={{ width: 20, height: 2, borderRadius: 1, background: done || isActive ? "#4ADE80" : "rgba(255,255,255,0.14)" }} />}
              <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 18px 8px 8px", borderRadius: 999, backgroundImage: isActive ? GROW : undefined, transform: `scale(${1 + 0.07 * on})` }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, fontWeight: 800, background: isActive ? "rgba(5,33,15,0.88)" : done ? "#16A34A" : "rgba(255,255,255,0.1)", color: "white" }}>
                  {done ? <Check size={17} color="white" strokeWidth={3.4} /> : i + 1}
                </div>
                <span style={{ fontSize: 21, fontWeight: 700, color: isActive ? "#052E16" : done ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)" }}>{s.t}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/** Section caption under the rail: what this step means, in one line. */
export const StepCaption: React.FC<{ text: string; at: number; dark?: boolean; top?: number }> = ({ text, at, dark = true, top = 128 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 18, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: FONT, fontSize: 30, fontWeight: 600, color: dark ? "rgba(255,255,255,0.72)" : "#5B5670", opacity: s, transform: `translateY(${(1 - s) * 16}px)`, zIndex: 700 }}>
      {text}
    </div>
  );
};

export const PRODUCTS = [
  { img: "sony-xm5-0", name: "Sony WH-1000XM5", price: "$349" },
  { img: "airpods-pro-0", name: "AirPods Pro 2", price: "$249" },
  { img: "sony-xm5-2", name: "WH-1000XM5 Silver", price: "$349" },
  { img: "airpods-pro-2", name: "AirPods Pro case", price: "$249" },
  { img: "sony-xm5-3", name: "XM5 travel case", price: "$39" },
];

/** A collection page as the engine builds it: title, intro and matched products. */
export const CollectionPage: React.FC<{ w: number; titleChars?: number; shown?: number[]; children?: React.ReactNode }> = ({ w, titleChars = 999, shown = [1, 1, 1, 1, 1], children }) => {
  const u = w / 760;
  const title = "Noise Cancelling Headphones for Flights";
  return (
    <div style={{ width: w, borderRadius: 26 * u, background: "white", overflow: "hidden", boxShadow: "0 40px 110px rgba(0,0,0,0.5)", fontFamily: FONT }}>
      <div style={{ height: 58 * u, display: "flex", alignItems: "center", gap: 12 * u, padding: `0 ${26 * u}px`, background: "#120E1C" }}>
        <div style={{ width: 24 * u, height: 24 * u, borderRadius: 7 * u, backgroundImage: FIRE }} />
        <span style={{ fontSize: 21 * u, fontWeight: 800, color: "white" }}>yourstore</span>
        <div style={{ flex: 1 }} />
        {["Audio", "Chargers", "Cameras", "Sale"].map((n) => (
          <span key={n} style={{ fontSize: 16 * u, fontWeight: 600, color: "rgba(255,255,255,0.7)", marginLeft: 18 * u }}>{n}</span>
        ))}
      </div>
      <div style={{ padding: `${24 * u}px ${30 * u}px 0` }}>
        <div style={{ fontSize: 14 * u, fontWeight: 700, letterSpacing: 2 * u, color: "#9A97AA" }}>COLLECTIONS › AUDIO</div>
        <div style={{ fontSize: 40 * u, fontWeight: 800, color: P.ink, letterSpacing: -0.8 * u, lineHeight: 1.1, marginTop: 8 * u, minHeight: 44 * u }}>
          {title.slice(0, titleChars)}
          {titleChars < title.length && <span style={{ display: "inline-block", width: 3 * u, height: 38 * u, background: "#22C55E", marginLeft: 3 * u, verticalAlign: "middle" }} />}
        </div>
        <div style={{ fontSize: 18 * u, color: "#6B6880", marginTop: 10 * u, lineHeight: 1.45, opacity: titleChars >= title.length ? 1 : 0 }}>Travel-ready noise cancelling for long-haul comfort. 24 products.</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 * u, padding: `${20 * u}px ${30 * u}px ${28 * u}px` }}>
        {PRODUCTS.map((p, i) => (
          <div key={p.img} style={{ opacity: shown[i], transform: `translateY(${(1 - shown[i]) * 30 * u}px) scale(${0.85 + 0.15 * shown[i]})` }}>
            <div style={{ height: 118 * u, borderRadius: 14 * u, background: "#F5F4F8", overflow: "hidden" }}>
              <Img src={img(p.img)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 10 * u, boxSizing: "border-box" }} />
            </div>
            <div style={{ fontSize: 14 * u, fontWeight: 700, color: P.ink, marginTop: 8 * u, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
            <div style={{ fontSize: 14 * u, fontWeight: 600, color: "#6B6880" }}>{p.price}</div>
          </div>
        ))}
      </div>
      {children}
    </div>
  );
};
