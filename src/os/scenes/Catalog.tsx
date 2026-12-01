import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Sparkles, Wand2 } from "lucide-react";
import { FIRE, FONT, P } from "../base";
import { LightSpace } from "../look";
import { Counter } from "../kinetic";
import { AT, W } from "../timeline";
import { EASE, EASE_IN, EASE_IO, Flash, Label, SparkleTitle, Tick, Typed, clamp, ramp } from "../ui";

export const CI = { from: AT.ci - 6, to: AT.vi + 4 };

const PURPLE = "#6D28D9";

const FIELDS: Array<{ key: string; value: string; source: string }> = [
  { key: "Battery life", value: "Up to 30 hours", source: "sony.com" },
  { key: "Weight", value: "250 g", source: "sony.com" },
  { key: "Bluetooth", value: "5.2 · LDAC · multipoint", source: "sony.com" },
  { key: "Noise cancelling", value: "8 mics · Auto NC Optimizer", source: "sony.com" },
];
const SELLING = "Best-in-class ANC · 30 h battery · 3-min quick charge";
const DESCRIPTION = "Silence the world. Industry-leading noise cancelling, 30 hours of rich detailed sound, and comfort you forget you're wearing.";

const SOURCES = [
  { url: "bestbuy.com", title: "Sony WH-1000XM5 Wireless Noise Canceling…", match: 71, tint: "#0046BE" },
  { url: "amazon.com", title: "Sony WH-1000XM5 Headphones, Black", match: 64, tint: "#FF9900" },
  { url: "sony.com", title: "WH-1000XM5 Wireless Noise Cancelling Headphones", match: 99, tint: "#111111", official: true },
  { url: "rtings.com", title: "Sony WH-1000XM5 Headphones Review", match: 58, tint: "#2F6FED" },
  { url: "crutchfield.com", title: "Sony WH-1000XM5 (Black) Over-ear…", match: 66, tint: "#C8102E" },
];

/** Timeline of this scene (global frames). */
export const CI_T = {
  title: AT.ci + 1,
  titleUp: Math.max(AT.ci + 24, W("ci", "drop") - 12),
  drop: W("ci", "drop"),
  missing: W("ci", "missing"),
  scan: W("ci2", "scans"),
  web: W("ci2", "web"),
  exact: W("ci2", "exact"),
  fills: W("ci2", "fills"),
  ask: W("ci2", "ask"),
  voice: W("ci2", "in", 0),
  hundred: AT.ci3,
  accuracy: W("ci3", "accuracy"),
  exit: AT.vi - 10,
};
const fillAt = (i: number) => CI_T.fills + i * 7;
const SELL_AT = CI_T.ask + 12;
const DESC_AT = CI_T.voice + 6;

const Missing: React.FC<{ pulse: number }> = ({ pulse }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      padding: "6px 16px",
      borderRadius: 999,
      border: "2px dashed rgba(196,0,0,0.6)",
      background: "rgba(196,0,0,0.06)",
      color: "#C40000",
      fontSize: 22,
      fontWeight: 600,
      transform: `scale(${1 + pulse * 0.08})`,
    }}
  >
    Missing
  </span>
);

const Filled: React.FC<{ value: string; at: number; source: string; typed?: boolean; cpf?: number }> = ({ value, at, source, typed, cpf = 1.6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 240, mass: 0.6 } });
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 12, minWidth: 0 }}>
      <Tick size={26} s={s} />
      <span style={{ fontSize: 25, fontWeight: 600, color: P.ink, opacity: interpolate(s, [0, 0.5], [0, 1], clamp), transform: `translateX(${(1 - s) * 14}px)` }}>
        {typed ? <Typed text={value} start={at} cpf={cpf} /> : value}
      </span>
      <span style={{ fontSize: 15, fontWeight: 600, color: "#7C7A8A", padding: "3px 10px", borderRadius: 999, background: "#F1EEF6", opacity: s, whiteSpace: "nowrap" }}>{source}</span>
    </span>
  );
};

/** The product card: Sony WH-1000XM5 with five missing fields that fill in. */
const ProductCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: frame - CI_T.drop, fps, config: { damping: 13, stiffness: 120, mass: 0.9 } });
  const pulse = frame >= CI_T.missing ? Math.max(0, Math.sin(((frame - CI_T.missing) / 7) * Math.PI)) * (frame < CI_T.missing + 21 ? 1 : 0) : 0;
  const left = interpolate(frame, [CI_T.scan, CI_T.scan + 22], [0, -340], { ...clamp, easing: EASE_IO });
  const toCatalog = ramp(frame, CI_T.hundred - 4, CI_T.hundred + 16, EASE_IO);
  const scanY = interpolate(frame, [CI_T.scan, CI_T.scan + 30], [-20, 640], clamp);
  const scanOn = frame >= CI_T.scan && frame <= CI_T.scan + 32;
  const missingCount = FIELDS.filter((_, i) => frame < fillAt(i)).length + (frame < DESC_AT ? 1 : 0);
  // Never still: the card floats and turns slightly in 3D while it waits for its data.
  const tiltY = interpolate(frame, [CI_T.drop, CI_T.scan, CI_T.fills, CI_T.hundred], [-9, 4, -3, 0], clamp);
  const float = Math.sin((frame - CI_T.drop) / 16) * 6;
  return (
    <div
      style={{
        position: "absolute",
        left: 960 - 370 + left - toCatalog * 170,
        top: 230 + (1 - drop) * -900 + float,
        width: 740,
        transform: `perspective(1800px) rotateY(${tiltY}deg) rotateX(${2 - drop * 2}deg) rotate(${(1 - drop) * -6}deg) scale(${(1 - toCatalog * 0.42) * (1 + 0.04 * ramp(frame, CI_T.drop, CI_T.scan))})`,
        transformOrigin: "50% 0%",
        opacity: 1 - toCatalog,
        borderRadius: 30,
        background: "white",
        boxShadow: "0 50px 120px rgba(40,20,80,0.18), 0 0 0 1px rgba(18,15,26,0.05)",
        padding: 30,
        fontFamily: FONT,
        overflow: "hidden",
        zIndex: 20,
      }}
    >
      <div style={{ display: "flex", gap: 24, alignItems: "center" }}>
        <div style={{ width: 150, height: 150, borderRadius: 22, background: "#F6F5F8", overflow: "hidden", flexShrink: 0 }}>
          <Img src={staticFile("promo/products/sony-xm5-0.jpg")} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 10, boxSizing: "border-box" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 17, fontWeight: 600, color: "#8B88A0", letterSpacing: 1 }}>ACM-1001 · Supplier feed</div>
          <div style={{ fontSize: 40, fontWeight: 800, color: P.ink, letterSpacing: -1, lineHeight: 1.05, marginTop: 4 }}>Sony WH-1000XM5</div>
          <div style={{ marginTop: 10, display: "flex", gap: 10 }}>
            <span style={{ padding: "5px 14px", borderRadius: 999, background: "#F1EEF6", fontSize: 17, fontWeight: 600, color: "#55516A" }}>Brand · Sony</span>
            <span style={{ padding: "5px 14px", borderRadius: 999, background: missingCount ? "rgba(196,0,0,0.08)" : "rgba(22,163,74,0.1)", fontSize: 17, fontWeight: 700, color: missingCount ? "#C40000" : "#15803D" }}>
              {missingCount ? `${missingCount} fields missing` : "Complete"}
            </span>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 24, borderTop: "1px solid #EFEBF4" }}>
        {FIELDS.map((f, i) => (
          <div key={f.key} style={{ display: "flex", alignItems: "center", height: 62, borderBottom: "1px solid #EFEBF4" }}>
            <div style={{ width: 230, fontSize: 21, fontWeight: 600, color: "#8B88A0" }}>{f.key}</div>
            {frame >= fillAt(i) ? <Filled value={f.value} at={fillAt(i)} source={f.source} /> : <Missing pulse={pulse} />}
          </div>
        ))}
        {frame >= CI_T.ask && (
          <div style={{ display: "flex", alignItems: "center", height: 62, borderBottom: "1px solid #EFEBF4", background: frame < SELL_AT + 10 ? "rgba(109,40,217,0.05)" : undefined }}>
            <div style={{ width: 230, fontSize: 21, fontWeight: 700, color: PURPLE }}>Selling points</div>
            {frame >= SELL_AT ? <Filled value={SELLING} at={SELL_AT} source="AI · sony.com" typed cpf={2.4} /> : <span style={{ fontSize: 21, color: PURPLE }}>…</span>}
          </div>
        )}
        <div style={{ display: "flex", alignItems: "flex-start", minHeight: 62, paddingTop: 16 }}>
          <div style={{ width: 230, fontSize: 21, fontWeight: 600, color: "#8B88A0", paddingTop: 4 }}>Description</div>
          {frame >= DESC_AT ? (
            <div style={{ flex: 1, fontSize: 23, lineHeight: 1.4, fontWeight: 500, color: P.ink }}>
              <Typed text={DESCRIPTION} start={DESC_AT} cpf={3} />
            </div>
          ) : (
            <Missing pulse={pulse} />
          )}
        </div>
      </div>
      {scanOn && (
        <div style={{ position: "absolute", left: 0, right: 0, top: scanY, height: 120, pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(180deg, transparent 0%, rgba(247,109,1,0.12) 70%, rgba(247,109,1,0.3) 100%)" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 118, height: 4, background: FIRE, boxShadow: "0 0 24px rgba(247,109,1,0.9)" }} />
        </div>
      )}
    </div>
  );
};

/** The web results the agent weighs; sony.com is the exact, official match. */
const Sources: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < CI_T.web - 2 || frame > CI_T.fills + 6) return null;
  const out = interpolate(frame, [CI_T.fills - 8, CI_T.fills + 4], [1, 0], clamp);
  const locked = frame >= CI_T.exact;
  const lockS = locked ? spring({ frame: frame - CI_T.exact, fps, config: { damping: 12, stiffness: 240 } }) : 0;
  return (
    <div style={{ position: "absolute", left: 1010, top: 250, width: 720, zIndex: 15, opacity: out, fontFamily: FONT }}>
      <Label color={PURPLE} style={{ marginBottom: 18, opacity: ramp(frame, CI_T.web, CI_T.web + 10) }}>
        Scanning the web
      </Label>
      {SOURCES.map((s, i) => {
        const at = CI_T.web + i * 6;
        const sp = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 220 } });
        const isExact = Boolean(s.official);
        const dim = locked && !isExact ? 0.35 : 1;
        return (
          <div
            key={s.url}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              height: 96,
              marginBottom: 14,
              padding: "0 22px",
              borderRadius: 22,
              background: "white",
              border: isExact && locked ? "2.5px solid #F76D01" : "1px solid #ECE8F2",
              boxShadow: isExact && locked ? "0 20px 50px rgba(247,109,1,0.25)" : "0 14px 34px rgba(40,20,80,0.08)",
              opacity: sp * dim,
              transform: `translateX(${(1 - sp) * 160 + (locked && !isExact ? 40 : 0)}px) scale(${isExact ? 1 + lockS * 0.05 : 1})`,
            }}
          >
            <div style={{ width: 48, height: 48, borderRadius: 14, background: s.tint, color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, flexShrink: 0 }}>{s.url[0].toUpperCase()}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 17, fontWeight: 600, color: "#15803D" }}>{s.url}</div>
              <div style={{ fontSize: 21, fontWeight: 600, color: P.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.title}</div>
            </div>
            <div style={{ textAlign: "right", flexShrink: 0 }}>
              {isExact && locked ? (
                <div style={{ padding: "6px 14px", borderRadius: 999, backgroundImage: FIRE, color: "white", fontSize: 17, fontWeight: 800, transform: `scale(${lockS})` }}>Exact · Official</div>
              ) : (
                <div style={{ fontSize: 22, fontWeight: 700, color: "#8B88A0" }}>{Math.round(s.match * Math.min(1, sp * 1.2))}%</div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** "Instruct any column": the prompt that adds a column, and the brand voice it writes in. */
const Instruct: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = CI_T.fills - 2;
  if (frame < at || frame > CI_T.hundred + 6) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 190 } });
  const out = interpolate(frame, [CI_T.hundred - 6, CI_T.hundred + 4], [1, 0], clamp);
  const voiceS = spring({ frame: frame - CI_T.voice, fps, config: { damping: 13, stiffness: 240 } });
  return (
    <div style={{ position: "absolute", left: 1040, top: 300, width: 660, zIndex: 15, fontFamily: FONT, opacity: s * out, transform: `translateX(${(1 - s) * 120}px)` }}>
      <div style={{ padding: 28, borderRadius: 26, background: "white", boxShadow: "0 30px 70px rgba(40,20,80,0.12)", border: "1px solid #ECE8F2" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Wand2 size={24} color={PURPLE} />
          <Label color={PURPLE}>Instruct any column</Label>
        </div>
        <div style={{ marginTop: 16, padding: "18px 20px", borderRadius: 16, background: "#F7F5FB", border: "1.5px solid rgba(109,40,217,0.25)", fontSize: 26, fontWeight: 500, color: P.ink, minHeight: 72, lineHeight: 1.35 }}>
          <Typed text="Add a column: 3 benefit-led selling points" start={CI_T.ask - 22} cpf={1.9} />
        </div>
      </div>
      <div
        style={{
          marginTop: 22,
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "16px 24px",
          borderRadius: 999,
          background: "linear-gradient(100deg, #2A1356 0%, #4C1D95 100%)",
          color: "white",
          fontSize: 25,
          fontWeight: 700,
          opacity: voiceS,
          transform: `scale(${0.7 + 0.3 * voiceS})`,
          transformOrigin: "0% 50%",
          boxShadow: "0 18px 40px rgba(76,29,149,0.35)",
        }}
      >
        <Sparkles size={24} color="#FDBA74" />
        Brand voice · Premium, confident
      </div>
    </div>
  );
};

const CATALOG = ["sony-xm5-1", "airpods-pro-1", "galaxy-watch-2", "canon-r50-0", "anker-737-0", "mx-master-0", "dualsense-0", "sony-xm5-3", "airpods-pro-3", "canon-r50-1", "anker-737-1", "galaxy-watch-0"];

/** The whole catalog, ticking green row after row, behind the 100% accuracy gauge. */
const Accuracy: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < CI_T.hundred - 4) return null;
  const s = spring({ frame: frame - CI_T.hundred, fps, config: { damping: 16, stiffness: 150 } });
  const ring = ramp(frame, CI_T.hundred, CI_T.hundred + 30, EASE);
  const R = 190;
  return (
    <>
      <div style={{ position: "absolute", left: 300, top: 130, width: 1500, height: 900, perspective: 1600, opacity: s, zIndex: 5 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18, transform: `rotateX(38deg) rotateZ(-8deg) translateY(${(1 - s) * 200 - (frame - CI_T.hundred) * 1.2}px)`, transformOrigin: "50% 0%" }}>
          {Array.from({ length: 28 }, (_, i) => {
            const at = CI_T.hundred + 4 + i * 1.5;
            const ok = frame >= at;
            return (
              <div key={i} style={{ height: 96, borderRadius: 18, background: "white", boxShadow: "0 10px 30px rgba(40,20,80,0.1)", display: "flex", alignItems: "center", gap: 14, padding: "0 16px", fontFamily: FONT }}>
                <Img src={staticFile(`promo/products/${CATALOG[i % CATALOG.length]}.jpg`)} style={{ width: 64, height: 64, objectFit: "contain", borderRadius: 10 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ height: 12, width: "80%", borderRadius: 6, background: "#E9E5F0" }} />
                  <div style={{ height: 10, width: "55%", borderRadius: 5, background: "#F1EEF6", marginTop: 10 }} />
                </div>
                {ok ? <Tick size={30} /> : <div style={{ width: 30, height: 30, borderRadius: "50%", border: "2px dashed #E3B4B4" }} />}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 1160, top: 260, width: 520, height: 520, zIndex: 30, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.6 + 0.4 * s})`, opacity: s }}>
        <div style={{ position: "absolute", inset: 40, borderRadius: "50%", background: "rgba(255,255,255,0.94)", boxShadow: "0 40px 100px rgba(40,20,80,0.2)" }} />
        <svg width={520} height={520} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="gauge" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#22C55E" />
              <stop offset="1" stopColor="#15803D" />
            </linearGradient>
          </defs>
          <circle cx={260} cy={260} r={R} fill="none" stroke="#EEF7F1" strokeWidth={22} />
          <circle cx={260} cy={260} r={R} fill="none" stroke="url(#gauge)" strokeWidth={22} strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - ring)} transform="rotate(-90 260 260)" />
        </svg>
        <div style={{ position: "relative", textAlign: "center", fontFamily: FONT }}>
          <Counter from={0} to={100} start={CI_T.hundred} end={CI_T.hundred + 30} suffix="%" size={150} weight={900} paint="#15803D" />
          <div style={{ fontSize: 30, fontWeight: 700, color: P.ink, marginTop: 6, opacity: ramp(frame, CI_T.accuracy - 16, CI_T.accuracy) }}>data accuracy</div>
        </div>
      </div>
    </>
  );
};

/** The beam that ties the exact source to the product. */
const LockBeam: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < CI_T.exact || frame > CI_T.fills + 4) return null;
  const d = ramp(frame, CI_T.exact + 2, CI_T.exact + 16);
  const out = interpolate(frame, [CI_T.fills - 8, CI_T.fills + 4], [1, 0], clamp);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 18, opacity: out }}>
      <defs>
        <linearGradient id="beam" x1="1" x2="0">
          <stop offset="0" stopColor="#F76D01" />
          <stop offset="1" stopColor="#6D28D9" />
        </linearGradient>
      </defs>
      <path d="M 1010 558 C 985 558, 1015 330, 992 330" fill="none" stroke="url(#beam)" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />
      <circle cx={1010} cy={558} r={9 * d} fill="#F76D01" />
      <circle cx={992} cy={330} r={9 * d} fill="#6D28D9" />
    </svg>
  );
};

/**
 * 28.5–43.7 s. Catalog Intelligence as one product's story: it drops in with five fields
 * missing, gets scanned, the web is searched and sony.com locks as the exact official
 * source, every field fills with its source, a new column is instructed in plain words,
 * the description writes itself in the brand voice, and the whole catalog ticks green
 * to 100% data accuracy.
 */
export const Catalog: React.FC = () => {
  const frame = useCurrentFrame();
  const titleUp = ramp(frame, CI_T.titleUp, CI_T.titleUp + 16, EASE_IO);
  const exit = ramp(frame, CI_T.exit, CI.to, EASE_IN);
  const push = interpolate(frame, [CI.from, CI.to], [1, 1.08]);
  const io = { ...clamp, easing: EASE_IO };
  const camZ = interpolate(frame, [CI_T.drop, CI_T.scan - 4, CI_T.web + 10, CI_T.ask, CI_T.hundred - 4, CI_T.hundred + 20, CI.to], [1, 1.07, 1, 1.02, 1.07, 1, 1.03], io);
  const camX = interpolate(frame, [CI_T.drop, CI_T.scan, CI_T.web + 10, CI_T.hundred], [0, 0, -40, 40], io);
  return (
    <AbsoluteFill style={{ transform: `translateX(${-exit * 1920}px) scale(${push})` }}>
      <LightSpace>
        <AbsoluteFill style={{ transform: `translateX(${camX}px) scale(${camZ})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 380 - titleUp * 330, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${1 - titleUp * 0.55})`, zIndex: 40 }}>
            <Label style={{ marginBottom: 14, opacity: ramp(frame, CI_T.title, CI_T.title + 10) }}>Engine 01</Label>
            <SparkleTitle text="Catalog Intelligence" at={CI_T.title} size={124} paint="ink" dur={18} />
          </div>
          {frame >= CI_T.drop - 2 && <ProductCard />}
          <LockBeam />
          <Sources />
          <Instruct />
          <Accuracy />
        </AbsoluteFill>
        {exit > 0 && <AbsoluteFill style={{ background: `linear-gradient(90deg, transparent 0%, rgba(247,109,1,${0.3 * exit}) 100%)` }} />}
      </LightSpace>
      <Flash at={CI.from + 6} dur={10} color={P.paper} peak={1} />
    </AbsoluteFill>
  );
};


