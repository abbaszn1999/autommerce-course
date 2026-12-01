import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Search, Sparkles, TrendingUp } from "lucide-react";
import { FIRE, FONT, GROW, P } from "../base";
import { DarkSpace } from "../look";
import { Counter, SlamWord } from "../kinetic";
import { AT, W } from "../timeline";
import { EASE, EASE_IN, EASE_IO, Label, SparkleTitle, Typed, clamp, ramp } from "../ui";

export const GE = { from: AT.ge - 8, to: AT.ag + 4 };

export const GE_T = {
  title: AT.ge + 1,
  titleUp: W("ge", "finds") - 4,
  search: W("ge", "finds") + 6,
  flood: W("ge", "buyers") - 4,
  pages: W("ge2", "Builds"),
  wall: W("ge2", "one"),
  rank: AT.ge3,
  climb: W("ge3", "ranks"),
  one: W("ge3", "one"),
  seo: W("ge3", "SEO"),
  aeo: W("ge3", "AEO"),
  geo: W("ge3", "GEO"),
  exit: AT.ag - 10,
};

/** Growth Engine green, the engine's colour in the hub. */
const GREEN = "#22C55E";
const MINT = "#4ADE80";

const QUERIES = [
  "noise cancelling headphones for flights",
  "best wireless earbuds for running",
  "65w usb c charger for macbook",
  "mirrorless camera for vlogging beginners",
  "quiet mouse for office work",
  "ps5 controller with long battery",
];
/** Three searches typed at a readable pace before the flood. */
const TYPED = 3;
const Q_AT = [0, 18, 36].map((d) => GE_T.search + d);
const MORE = [
  "headphones for working from home", "earbuds with best mic", "camera for youtube", "power bank for laptop", "usb c cable 2m braided",
  "smartwatch for swimming", "wireless mouse for mac", "gaming controller for pc", "travel charger multiport", "airpods case with strap",
  "anc headphones under 300", "compact camera for travel", "magsafe power bank", "bluetooth speaker mini", "ergonomic mouse wrist pain",
  "watch with gps and music", "fast charger samsung", "vlog microphone", "kids headphones volume limit", "camera lens 18-45",
];
const title = (q: string) => q.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/Usb/g, "USB").replace(/Ps5/g, "PS5").replace(/65w/i, "65W");
const IMGS = ["sony-xm5-1", "airpods-pro-1", "anker-737-1", "canon-r50-0", "mx-master-0", "dualsense-0", "galaxy-watch-2", "sony-xm5-3", "airpods-pro-3"];
const img = (n: string) => staticFile(`promo/products/${n}.jpg`);

/** The search bar typing real buyer queries. */
const SearchBar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < GE_T.search - 6 || frame > GE_T.flood + 8) return null;
  const s = spring({ frame: frame - GE_T.search + 6, fps, config: { damping: 16, stiffness: 200 } });
  const gone = ramp(frame, GE_T.flood - 2, GE_T.flood + 6, EASE_IN);
  let i = 0;
  Q_AT.forEach((t, k) => {
    if (frame >= t) i = k;
  });
  const enter = frame - Q_AT[i];
  return (
    <div style={{ position: "absolute", left: 960 - 560, top: 470, width: 1120, height: 112, borderRadius: 999, background: "white", boxShadow: `0 30px 90px rgba(0,0,0,0.55), 0 0 0 6px rgba(74,222,128,0.18)`, display: "flex", alignItems: "center", gap: 22, padding: "0 40px", zIndex: 30, opacity: s * (1 - gone), transform: `translateY(${-gone * 60}px) scale(${(0.8 + 0.2 * s) * (1 + (enter < 4 ? (4 - enter) * 0.006 : 0)) * (1 - gone * 0.4)})`, fontFamily: FONT }}>
      <Search size={40} color={GREEN} strokeWidth={2.6} />
      <span style={{ fontSize: 38, fontWeight: 500, color: P.ink, whiteSpace: "nowrap" }}>
        <Typed text={QUERIES[i]} start={Q_AT[i]} cpf={3} />
      </span>
    </div>
  );
};

/** Where each finished query settles around the search bar. */
const SLOTS = [
  { x: 560, y: 350 },
  { x: 1360, y: 690 },
];
/** Everything above this line belongs to the section heading. */
const HEADER_MASK = "linear-gradient(to bottom, transparent 0px, transparent 175px, black 285px)";
/** Calm rows of searches above and below the counter, never behind it. */
const LANES = [322, 394, 742, 814, 886, 958];
const EDGE_MASK = "linear-gradient(90deg, transparent 0%, black 12%, black 88%, transparent 100%)";

/** Typed queries settle as solid pills, then thousands of searches stream in neat rows around the count. */
const Cloud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < Q_AT[1] - 2 || frame > GE_T.pages + 22) return null;
  const flood = ramp(frame, GE_T.flood, GE_T.flood + 20, EASE);
  const toPages = ramp(frame, GE_T.pages - 4, GE_T.pages + 16, EASE_IN);
  const heroOut = ramp(frame, GE_T.flood - 2, GE_T.flood + 8);
  return (
    <AbsoluteFill style={{ zIndex: 20, opacity: 1 - toPages, WebkitMaskImage: HEADER_MASK, maskImage: HEADER_MASK }}>
      {QUERIES.slice(0, TYPED - 1).map((q, k) => {
        const at = Q_AT[k + 1] - 2;
        if (frame < at) return null;
        const lift = ramp(frame, at, at + 14, EASE);
        const slot = SLOTS[k];
        const x = 960 + (slot.x - 960) * lift;
        const y = 526 + (slot.y - 526) * lift + Math.sin((frame + k * 40) / 30) * 5 * lift;
        return (
          <div key={q} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.8 + 0.2 * lift})`, display: "flex", alignItems: "center", gap: 10, padding: "13px 24px", borderRadius: 999, background: "white", boxShadow: "0 16px 40px rgba(0,0,0,0.45)", color: P.ink, fontFamily: FONT, fontSize: 25, fontWeight: 700, whiteSpace: "nowrap", opacity: 1 - heroOut }}>
            <Search size={22} color={GREEN} strokeWidth={2.6} />
            {q}
          </div>
        );
      })}
      {flood > 0 && (
        <AbsoluteFill style={{ opacity: flood, WebkitMaskImage: EDGE_MASK, maskImage: EDGE_MASK }}>
          {LANES.map((y, li) => {
            const dir = li % 2 === 0 ? -1 : 1;
            const offset = (frame - GE_T.flood) * (1 + (li % 3) * 0.35) * dir;
            const items = [...MORE.slice(li * 3), ...MORE.slice(0, li * 3), ...MORE];
            return (
              <div key={y} style={{ position: "absolute", top: y - 24, left: -400 + offset - (li % 2) * 180, display: "flex", gap: 16, whiteSpace: "nowrap" }}>
                {items.map((q, k) => {
                  const hi = (li * 7 + k) % 9 === 0;
                  return (
                    <span key={k} style={{ padding: "10px 20px", borderRadius: 999, background: hi ? "rgba(34,197,94,0.16)" : "rgba(255,255,255,0.06)", border: `1.5px solid ${hi ? "rgba(74,222,128,0.7)" : "rgba(255,255,255,0.12)"}`, color: hi ? "#D9FBE5" : "rgba(255,255,255,0.62)", fontFamily: FONT, fontSize: 21, fontWeight: hi ? 700 : 500 }}>
                      {q}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </AbsoluteFill>
      )}
      {frame >= GE_T.flood + 2 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 438, display: "flex", flexDirection: "column", alignItems: "center", zIndex: 50, opacity: flood, transform: `scale(${0.9 + 0.1 * spring({ frame: frame - GE_T.flood - 2, fps, config: { damping: 14, stiffness: 180 } })})` }}>
          <Counter from={0} to={10000} start={GE_T.flood + 2} end={GE_T.flood + 32} suffix="+" size={180} paint="grow" weight={900} />
          <div style={{ fontFamily: FONT, fontSize: 38, fontWeight: 700, color: "white", marginTop: 10 }}>real searches your buyers make</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const PageCard: React.FC<{ q: string; k: number; w?: number }> = ({ q, k, w = 380 }) => {
  const h = w * 1.18;
  const u = w / 380;
  return (
    <div style={{ width: w, height: h, borderRadius: 22 * u, background: "white", overflow: "hidden", boxShadow: "0 30px 70px rgba(0,0,0,0.45)", fontFamily: FONT }}>
      <div style={{ height: 44 * u, display: "flex", alignItems: "center", gap: 8 * u, padding: `0 ${16 * u}px`, background: "#120E1C" }}>
        <div style={{ width: 18 * u, height: 18 * u, borderRadius: 5 * u, backgroundImage: FIRE }} />
        <span style={{ fontSize: 15 * u, fontWeight: 700, color: "white" }}>yourstore</span>
        <div style={{ flex: 1 }} />
        <div style={{ width: 70 * u, height: 8 * u, borderRadius: 4, background: "rgba(255,255,255,0.2)" }} />
      </div>
      <div style={{ padding: `${16 * u}px ${18 * u}px 0` }}>
        <div style={{ fontSize: 11 * u, fontWeight: 700, color: "#16A34A", letterSpacing: 1.5 * u }}>NEW COLLECTION</div>
        <div style={{ fontSize: 23 * u, fontWeight: 800, color: P.ink, lineHeight: 1.12, marginTop: 4 * u, height: 54 * u, overflow: "hidden" }}>{title(q)}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 * u, padding: 16 * u }}>
        {[0, 1, 2, 3].map((j) => (
          <div key={j} style={{ height: 120 * u, borderRadius: 12 * u, background: "#F5F4F8", overflow: "hidden" }}>
            <Img src={img(IMGS[(k * 2 + j) % IMGS.length])} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 8 * u, boxSizing: "border-box" }} />
          </div>
        ))}
      </div>
    </div>
  );
};

/** One collection page per search: a fanned deck that holds, then a whole wall of them. */
const Pages: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < GE_T.pages - 6 || frame > GE_T.rank + 10) return null;
  const wall = ramp(frame, GE_T.wall, GE_T.wall + 20, EASE_IO);
  const out = 1 - ramp(frame, GE_T.rank - 6, GE_T.rank + 6);
  const deck = QUERIES.slice(0, 5);
  return (
    <AbsoluteFill style={{ perspective: 1800, zIndex: 25, opacity: out }}>
      <AbsoluteFill style={{ WebkitMaskImage: HEADER_MASK, maskImage: HEADER_MASK }}>
        {wall > 0 && (
          <div style={{ position: "absolute", left: 960, top: 560, transform: `translate(-50%, -50%) rotateX(${18 * wall}deg) scale(${1.45 - 0.45 * wall})`, opacity: wall, display: "grid", gridTemplateColumns: "repeat(8, 170px)", gap: 20 }}>
            {Array.from({ length: 24 }, (_, k) => (
              <div key={k} style={{ opacity: ramp(frame, GE_T.wall + (k % 8), GE_T.wall + 8 + (k % 8)) }}>
                <PageCard q={[...QUERIES, ...MORE][k % 26]} k={k} w={170} />
              </div>
            ))}
          </div>
        )}
        {deck.map((q, k) => {
          const at = GE_T.pages - 4 + k * 4;
          if (frame < at) return null;
          const s = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 150, mass: 0.8 } });
          const fan = (k - 2) * 11;
          return (
            <div key={q} style={{ position: "absolute", left: 960 - 190 + (k - 2) * 170 * s, top: 300, transformOrigin: "50% 120%", transform: `rotate(${fan * s}deg) translateY(${(1 - s) * 420}px) scale(${1 - wall * 0.6})`, opacity: (1 - wall) * Math.min(1, s * 2), zIndex: k === 2 ? 10 : 5 - Math.abs(k - 2) }}>
              <PageCard q={q} k={k} />
            </div>
          );
        })}
      </AbsoluteFill>
      {frame >= GE_T.pages + 8 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 240, display: "flex", alignItems: "flex-end", justifyContent: "center", paddingBottom: 60, zIndex: 60, background: "linear-gradient(to top, rgba(8,5,16,0.94) 0%, rgba(8,5,16,0.65) 55%, transparent 100%)" }}>
          <SlamWord text="A page for every search." at={GE_T.pages + 8} size={72} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/** Accent of the ranking panels: brand fire (default) or Growth Engine green. */
type Tone = "fire" | "grow";
const TONE = {
  fire: { paint: FIRE, solid: "#F76D01", soft: (a: number) => `rgba(247,109,1,${a})`, deep: "#C2410C", onPaint: "white" },
  grow: { paint: GROW, solid: GREEN, soft: (a: number) => `rgba(34,197,94,${a})`, deep: "#15803D", onPaint: "#052E16" },
};

const RESULTS = [
  { url: "bigbox-electronics.com", t: "Travel Headphones – Shop All" },
  { url: "audio-hub.com", t: "Best Headphones 2026 | Audio Hub" },
  { url: "marketplace.com", t: "noise cancelling headphones – results" },
  { url: "techreviews.net", t: "12 Best Noise Cancelling Headphones" },
  { url: "gadgetdeals.com", t: "Headphones on Sale" },
];
const OURS = { url: "yourstore.com › collections", t: "Noise Cancelling Headphones for Flights" };

/** A results page where your collection climbs to #1, one place per beat. */
export const Serp: React.FC<{ w: number; climb: number; glow: number; tone?: Tone }> = ({ w, climb, glow, tone = "fire" }) => {
  const T = TONE[tone];
  const rows = 6;
  const pos = Math.round(5 - climb * 5);
  const order = [...RESULTS];
  order.splice(pos, 0, OURS as (typeof RESULTS)[number]);
  const u = w / 1000;
  return (
    <div style={{ width: w, borderRadius: 28 * u, background: "white", overflow: "hidden", boxShadow: "0 40px 100px rgba(0,0,0,0.55)", fontFamily: FONT }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 * u, padding: `${22 * u}px ${30 * u}px`, borderBottom: "1px solid #EEEAF2" }}>
        <Search size={28 * u} color={tone === "grow" ? GREEN : "#6D28D9"} />
        <span style={{ fontSize: 28 * u, fontWeight: 500, color: P.ink }}>noise cancelling headphones for flights</span>
      </div>
      <div style={{ position: "relative", height: rows * 104 * u }}>
        {order.slice(0, rows).map((r, i) => {
          const ours = r === (OURS as unknown);
          return (
            <div key={r.url} style={{ position: "absolute", left: 0, right: 0, top: i * 104 * u, height: 104 * u, padding: `${16 * u}px ${30 * u}px`, display: "flex", alignItems: "center", gap: 22 * u, background: ours ? T.soft(0.08 + 0.06 * glow) : undefined, borderLeft: ours ? `${6 * u}px solid ${T.solid}` : `${6 * u}px solid transparent`, transition: "none" }}>
              <div style={{ width: 56 * u, height: 56 * u, borderRadius: 16 * u, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26 * u, fontWeight: 900, color: ours ? T.onPaint : "#9A97AA", backgroundImage: ours ? T.paint : undefined, background: ours ? undefined : "#F3F1F7", transform: ours && i === 0 ? `scale(${1 + glow * 0.18})` : undefined }}>
                #{i + 1}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 18 * u, color: "#15803D", fontWeight: 600 }}>{r.url}</div>
                <div style={{ fontSize: 27 * u, color: ours ? "#1A0DAB" : "#3B3A45", fontWeight: ours ? 700 : 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.t}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const PanelHead: React.FC<{ code: string; label: string; on: number; tone?: Tone }> = ({ code, label, on, tone = "fire" }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginBottom: 18, opacity: 0.35 + 0.65 * on, transform: `scale(${0.92 + 0.08 * on})`, transformOrigin: "0% 100%" }}>
    <span style={{ fontFamily: FONT, fontSize: 64, fontWeight: 900, letterSpacing: -1.5, backgroundImage: TONE[tone].paint, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{code}</span>
    <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>{label}</span>
  </div>
);

/** Answer engines: the FAQ the Growth Engine wrote, quoted as the answer. */
export const AnswerBox: React.FC<{ tone?: Tone }> = ({ tone = "fire" }) => {
  const T = TONE[tone];
  return (
    <div style={{ width: 540, borderRadius: 26, background: "white", padding: 30, boxShadow: "0 40px 100px rgba(0,0,0,0.55)", fontFamily: FONT }}>
      <div style={{ fontSize: 17, fontWeight: 700, color: "#77748A", letterSpacing: 1 }}>PEOPLE ALSO ASK</div>
      <div style={{ fontSize: 28, fontWeight: 800, color: P.ink, marginTop: 10, lineHeight: 1.2 }}>Are noise cancelling headphones worth it for flights?</div>
      <div style={{ fontSize: 22, color: "#4A4858", marginTop: 14, lineHeight: 1.45 }}>Yes. They cut the constant engine drone, so you can rest, work or watch at a lower volume and land less tired.</div>
      <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: T.soft(0.12), border: `1.5px solid ${T.solid}`, fontSize: 18, fontWeight: 700, color: T.deep }}>From your FAQ · yourstore.com</div>
    </div>
  );
};

/** Generative engines: an AI assistant recommending, and citing, your store. */
export const AiAnswer: React.FC<{ at: number; tone?: Tone }> = ({ at, tone = "fire" }) => (
  <div style={{ width: 540, borderRadius: 26, background: "#15111F", border: "1.5px solid rgba(200,168,210,0.25)", padding: 28, boxShadow: "0 40px 100px rgba(0,0,0,0.55)", fontFamily: FONT }}>
    <div style={{ display: "flex", justifyContent: "flex-end" }}>
      <div style={{ padding: "14px 20px", borderRadius: "20px 20px 6px 20px", background: "#2B2340", color: "white", fontSize: 22, fontWeight: 500 }}>Best headphones for long flights?</div>
    </div>
    <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
      <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(140deg, #7C3AED, #F76D01)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Sparkles size={22} color="white" />
      </div>
      <div style={{ fontSize: 22, color: "rgba(255,255,255,0.9)", lineHeight: 1.45 }}>
        <Typed text="Top pick: Sony WH-1000XM5. Industry-leading noise cancelling and 30 hours of battery, ideal for long-haul flights." start={at} cpf={4} caret={false} />
        <div style={{ marginTop: 14, display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 16, color: "rgba(255,255,255,0.5)" }}>Sources</span>
          <span style={{ padding: "6px 14px", borderRadius: 999, backgroundImage: TONE[tone].paint, color: TONE[tone].onPaint, fontSize: 17, fontWeight: 800 }}>yourstore.com</span>
        </div>
      </div>
    </div>
  </div>
);

/** An empty, outlined slot that waits for its panel to be named. */
const Placeholder: React.FC<{ h: number }> = ({ h }) => <div style={{ width: 540, height: h, borderRadius: 26, border: "2px dashed rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.025)" }} />;

/** Rank #1, then SEO → AEO → GEO: the same win on every surface buyers ask. */
const Rank: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < GE_T.rank - 4) return null;
  const s = spring({ frame: frame - GE_T.rank, fps, config: { damping: 16, stiffness: 160 } });
  const climb = ramp(frame, GE_T.climb, GE_T.one, (t) => t);
  const steps = Math.round(climb * 5) / 5;
  const glow = frame >= GE_T.one ? spring({ frame: frame - GE_T.one, fps, config: { damping: 10, stiffness: 220 } }) : 0;
  const split = ramp(frame, GE_T.seo - 14, GE_T.seo + 4, EASE_IO);
  const aeo = frame >= GE_T.aeo - 2 ? spring({ frame: frame - GE_T.aeo + 2, fps, config: { damping: 15, stiffness: 200 } }) : 0;
  const geo = frame >= GE_T.geo - 2 ? spring({ frame: frame - GE_T.geo + 2, fps, config: { damping: 15, stiffness: 200 } }) : 0;
  // AEO and GEO wait as outlined slots from the moment the results shrink to the left.
  const ghost = ramp(frame, GE_T.seo - 6, GE_T.seo + 10);
  const slot = (on: number, h: number, panel: React.ReactNode) => (
    <div style={{ position: "relative", opacity: ghost, transform: `translateY(${(1 - ghost) * 120}px)` }}>
      <div style={{ position: "absolute", left: 0, top: 0, opacity: 1 - on }}>
        <Placeholder h={h} />
      </div>
      <div style={{ opacity: on, transform: `scale(${0.94 + 0.06 * on})`, transformOrigin: "50% 0%" }}>{panel}</div>
    </div>
  );
  const exit = ramp(frame, GE_T.exit, GE.to, EASE_IN);
  const serpW = 1000 - split * 460;
  const serpX = 960 - serpW / 2 - split * 600;
  const wide = ramp(frame, GE_T.geo + 8, GE_T.geo + 30, EASE_IO);
  const camZ = 1 + 0.08 * ramp(frame, GE_T.climb, GE_T.one + 6, EASE_IO) - 0.14 * split - 0.02 * wide;
  const camX = 40 * (split - ramp(frame, GE_T.aeo - 6, GE_T.aeo + 10, EASE_IO) - ramp(frame, GE_T.geo - 6, GE_T.geo + 10, EASE_IO) + wide) + 30 - 60 * ramp(frame, GE_T.seo, GE_T.geo + 30, (x) => x);
  return (
    <AbsoluteFill style={{ zIndex: 40, opacity: 1 - exit, transform: `scale(${1 - exit * 0.15})` }}>
      <AbsoluteFill style={{ transform: `translateX(${camX}px) scale(${camZ})` }}>
        <div style={{ position: "absolute", left: serpX, top: 230 - split * 10 + (1 - s) * 300, opacity: s }}>
          {split > 0.3 && <PanelHead code="SEO" label="Google search" on={ramp(frame, GE_T.seo - 2, GE_T.seo + 6)} tone="grow" />}
          <Serp w={serpW} climb={steps} glow={glow} tone="grow" />
          {glow > 0 && split < 0.4 && (
            <div style={{ position: "absolute", right: -60, top: 60, padding: "16px 28px", borderRadius: 999, backgroundImage: GROW, color: "#052E16", fontFamily: FONT, fontSize: 40, fontWeight: 900, transform: `scale(${glow}) rotate(-6deg)`, boxShadow: "0 20px 50px rgba(34,197,94,0.5)", opacity: 1 - split * 2.5 }}>
              #1
            </div>
          )}
        </div>
        {ghost > 0 && (
          <div style={{ position: "absolute", left: 690, top: 220 }}>
            <PanelHead code="AEO" label="Answer engines" on={aeo} tone="grow" />
            {slot(aeo, 330, <AnswerBox tone="grow" />)}
          </div>
        )}
        {ghost > 0 && (
          <div style={{ position: "absolute", left: 1290, top: 220 }}>
            <PanelHead code="GEO" label="AI assistants" on={geo} tone="grow" />
            {slot(geo, 300, <AiAnswer at={GE_T.geo} tone="grow" />)}
          </div>
        )}
      </AbsoluteFill>
      {frame >= GE_T.geo + 8 && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, fontFamily: FONT, opacity: ramp(frame, GE_T.geo + 8, GE_T.geo + 16) }}>
          <TrendingUp size={36} color={MINT} />
          <span style={{ fontSize: 40, fontWeight: 800, color: "white" }}>Number one, everywhere your buyers search.</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

/**
 * 60.7–76.8 s. The Growth Engine: three buyer searches are typed and settle around the
 * bar, then 10,000+ stream in as calm rows around the count; each becomes a collection
 * page (a fanned deck that holds, then a wall); your page climbs to #1, and the win
 * repeats on SEO, AEO and GEO. One accent throughout: Growth Engine green.
 */
export const Growth: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - GE.from, fps, config: { damping: 18, stiffness: 150 } });
  const titleUp = ramp(frame, GE_T.titleUp, GE_T.titleUp + 16, EASE_IO);
  const push = interpolate(frame, [GE.from, GE.to], [1, 1.06], clamp);
  return (
    <AbsoluteFill style={{ opacity: ramp(frame, GE.from, GE.from + 8), transform: `scale(${1.15 - 0.15 * enter})` }}>
      <DarkSpace horizon={1070} glow={0.75} beam={0.6} dust={0.35}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 400 - titleUp * 360, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${1 - titleUp * 0.55})`, zIndex: 60 }}>
            <Label style={{ marginBottom: 14, opacity: ramp(frame, GE_T.title, GE_T.title + 10) }} color={MINT}>
              Engine 03
            </Label>
            <SparkleTitle text="Growth Engine" at={GE_T.title} size={130} dur={16} />
          </div>
          <Cloud />
          <SearchBar />
          <Pages />
          <Rank />
        </AbsoluteFill>
      </DarkSpace>
    </AbsoluteFill>
  );
};
