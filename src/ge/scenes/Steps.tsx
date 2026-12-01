import React from "react";
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BookOpen, ChevronDown, Crown, FileText, Link2, Search, Sparkles, X } from "lucide-react";
import { FONT, GROW, P } from "../../os/base";
import { DarkSpace, LightSpace } from "../../os/look";
import { Counter } from "../../os/kinetic";
import { Browser, EASE, EASE_IN, EASE_IO, Tick, Typed, clamp, ramp } from "../../os/ui";
import { AT, G, W } from "../timeline";
import { CollectionPage, PRODUCTS, StepCaption, img } from "../parts";

const SPRING = { damping: 15, stiffness: 200, mass: 0.7 };
/** A spring starting at global frame `at` (0 before it); safe to call in loops. */
const sp = (frame: number, at: number, config = SPRING) => (frame < at ? 0 : spring({ frame: frame - at, fps: 30, config }));
const useS = (at: number, config = SPRING) => sp(useCurrentFrame(), at, config);

/* ------------------------------------------------------------------ Research */

export const RESEARCH = { from: AT.research - 6, to: AT.extract + 2 };
const NICHE_KIDS = [
  { t: "Audio", n: "1,240" },
  { t: "Chargers & Cables", n: "860" },
  { t: "Cameras", n: "410" },
  { t: "Smartwatches", n: "380" },
  { t: "Gaming", n: "290" },
];
const STORE_IMGS = ["sony-xm5-0", "airpods-pro-0", "anker-737-0", "canon-r50-0", "galaxy-watch-0", "dualsense-0", "mx-master-0", "sony-xm5-2"];

const StoreMock: React.FC<{ scan: number }> = ({ scan }) => (
  <Browser url="yourstore.com" width={780} height={560}>
    <div style={{ height: 52, display: "flex", alignItems: "center", gap: 22, padding: "0 24px", borderBottom: "1px solid #EEEAF3", fontFamily: FONT }}>
      <span style={{ fontSize: 20, fontWeight: 800, color: P.ink }}>yourstore</span>
      {["Audio", "Chargers", "Cameras", "Watches", "Gaming"].map((n) => (
        <span key={n} style={{ fontSize: 16, fontWeight: 600, color: "#6B6880" }}>{n}</span>
      ))}
    </div>
    <div style={{ margin: "16px 24px", height: 120, borderRadius: 16, background: "linear-gradient(120deg, #2A1356 0%, #6B2BD9 60%, #F76D01 140%)", display: "flex", alignItems: "center", padding: "0 28px", fontFamily: FONT, fontSize: 30, fontWeight: 800, color: "white" }}>New season audio</div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, padding: "0 24px" }}>
      {STORE_IMGS.map((s) => (
        <div key={s} style={{ height: 150, borderRadius: 12, background: "#F5F4F8", overflow: "hidden" }}>
          <Img src={img(s)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 10, boxSizing: "border-box" }} />
        </div>
      ))}
    </div>
    {scan > 0 && scan < 1 && (
      <div style={{ position: "absolute", left: 0, right: 0, top: `${scan * 100}%`, height: 120, marginTop: -120, background: "linear-gradient(to bottom, transparent 0%, rgba(74,222,128,0.25) 85%, rgba(34,197,94,0.9) 100%)" }} />
    )}
  </Browser>
);

/**
 * 10.5–14.4 s, step 1. The research agent reads the store's navigation and categories,
 * builds the niche tree with product counts, and marks the narrow niche you can own.
 */
export const Research: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useS(RESEARCH.from, { damping: 18, stiffness: 150, mass: 0.8 });
  const scanAt = W("research", "researches");
  const scan = ramp(frame, scanAt, scanAt + 36, (t) => t);
  const rootS = useS(W("research", "market"));
  const findAt = W("research", "finds");
  const ownAt = W("research", "own");
  const ownS = useS(ownAt, { damping: 11, stiffness: 240, mass: 0.6 });
  const out = ramp(frame, RESEARCH.to - 8, RESEARCH.to, EASE_IN);
  const push = interpolate(frame, [RESEARCH.from, RESEARCH.to], [1, 1.06]);
  const kidY = (i: number) => 420 + i * 92;
  return (
    <LightSpace>
      <StepCaption text="Reads your store like an SEO strategist." at={RESEARCH.from + 4} dark={false} />
      <AbsoluteFill style={{ transform: `translateY(${30 - out * 60}px) scale(${push})`, opacity: 1 - out }}>
        <div style={{ position: "absolute", left: 110, top: 250, transform: `translateX(${(1 - enter) * -300}px) rotateY(${(1 - enter) * 20}deg)`, opacity: enter }}>
          <StoreMock scan={scan} />
          <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 999, background: "#120F1A", color: "white", fontFamily: FONT, fontSize: 20, fontWeight: 600, opacity: ramp(frame, scanAt, scanAt + 8) }}>
            <Sparkles size={20} color="#4ADE80" /> Reading navigation, categories and taxonomy
          </div>
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {NICHE_KIDS.map((k, i) => {
            const d = ramp(frame, findAt + i * 3, findAt + i * 3 + 10);
            return <path key={k.t} d={`M 1040 ${336} L 1040 ${kidY(i) + 30} L 1090 ${kidY(i) + 30}`} fill="none" stroke="#C9C2D8" strokeWidth={2.5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - d} />;
          })}
          {ownS > 0 && <path d={`M 1440 ${kidY(0) + 30} L 1500 ${kidY(0) + 30}`} stroke="#22C55E" strokeWidth={3} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, ownS)} />}
        </svg>
        {rootS > 0 && (
          <div style={{ position: "absolute", left: 1000, top: 270, display: "flex", alignItems: "center", gap: 14, padding: "16px 26px", borderRadius: 18, background: "#120F1A", color: "white", fontFamily: FONT, fontSize: 28, fontWeight: 800, transform: `scale(${0.7 + 0.3 * rootS})`, transformOrigin: "0% 50%", opacity: rootS, boxShadow: "0 20px 50px rgba(18,15,26,0.25)" }}>
            Consumer Electronics <span style={{ fontSize: 20, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>3,180 products</span>
          </div>
        )}
        {NICHE_KIDS.map((k, i) => {
          const s = sp(frame, findAt + i * 3);
          const own = i === 0 ? ownS : 0;
          return (
            <div key={k.t} style={{ position: "absolute", left: 1090, top: kidY(i), width: 350, height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 22px", borderRadius: 16, background: "white", border: `2px solid ${own > 0 ? "#22C55E" : "#E7E3EE"}`, boxShadow: own > 0 ? `0 0 0 ${6 * own}px rgba(34,197,94,0.18), 0 16px 40px rgba(18,15,26,0.1)` : "0 12px 30px rgba(18,15,26,0.07)", fontFamily: FONT, opacity: s, transform: `translateX(${(1 - s) * 40}px)` }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: P.ink }}>{k.t}</span>
              <span style={{ fontSize: 19, fontWeight: 600, color: "#8A869C" }}>{k.n}</span>
            </div>
          );
        })}
        {ownS > 0 && (
          <div style={{ position: "absolute", left: 1500, top: kidY(0) - 26, width: 330, padding: "16px 20px", borderRadius: 18, backgroundImage: GROW, boxShadow: "0 24px 60px rgba(34,197,94,0.45)", fontFamily: FONT, transform: `scale(${ownS})`, transformOrigin: "0% 50%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 18, fontWeight: 800, color: "#052E16", letterSpacing: 1.5 }}>
              <Crown size={20} color="#052E16" /> OWN THIS NICHE
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#052E16", marginTop: 4 }}>Headphones</div>
            <div style={{ fontSize: 18, fontWeight: 600, color: "#14532D" }}>312 products · one clear intent</div>
          </div>
        )}
      </AbsoluteFill>
    </LightSpace>
  );
};

/* ------------------------------------------------------------------- Extract */

export const EXTRACT = { from: AT.extract - 6, to: AT.match + 2 };
type Intent = "B" | "L" | "X";
const TERMS: Array<[string, number, number, Intent]> = [
  ["noise cancelling headphones for flights", 2400, 34, "B"],
  ["best wireless earbuds for running", 9900, 41, "B"],
  ["how to clean airpods", 18100, 12, "L"],
  ["headphones for working from home", 3600, 29, "B"],
  ["anc headphones under 300", 1900, 22, "B"],
  ["sony xm5 vs bose qc ultra", 6600, 28, "L"],
  ["free headphone repair near me", 880, 9, "X"],
  ["kids headphones volume limit", 2900, 18, "B"],
  ["are noise cancelling headphones worth it", 2400, 15, "L"],
  ["best headphones for long flights", 5400, 36, "B"],
  ["wireless earbuds with best mic", 3600, 25, "B"],
  ["headphones mp3 download", 1600, 11, "X"],
  ["over ear headphones for small heads", 1300, 14, "B"],
  ["what is active noise cancelling", 4400, 20, "L"],
  ["bluetooth headphones for tv", 6600, 27, "B"],
  ["gaming headset for ps5", 14800, 47, "B"],
  ["how long do airpods last", 8100, 16, "L"],
  ["open ear headphones for cycling", 2900, 21, "B"],
  ["headphone jack adapter iphone", 8100, 33, "B"],
  ["cheap headphones aliexpress", 1000, 8, "X"],
];
const INTENT = {
  B: { t: "Buy", c: "#22C55E", bg: "rgba(34,197,94,0.16)" },
  L: { t: "Learn", c: "#A78BFA", bg: "rgba(139,92,246,0.18)" },
  X: { t: "Excluded", c: "#FB7185", bg: "rgba(244,63,94,0.16)" },
};
const ROW = 56;

/**
 * 14.4–19.3 s, steps 2–3. Every keyword behind the seeds streams in with its real
 * volume and difficulty while the count rolls into the thousands; on "classifies" each
 * gets its intent, and the totals file into buy, learn and excluded.
 */
export const Extract: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useS(EXTRACT.from, { damping: 18, stiffness: 150, mass: 0.8 });
  const cls = W("extract", "classifies");
  const bucketsAt = cls + 8;
  const split = ramp(frame, bucketsAt - 4, bucketsAt + 12, EASE_IO);
  const scroll = interpolate(frame, [AT.extract, cls], [0, ROW * 14], { ...clamp, easing: (t) => 1 - Math.pow(1 - t, 1.6) });
  const out = ramp(frame, EXTRACT.to - 8, EXTRACT.to, EASE_IN);
  const push = interpolate(frame, [EXTRACT.from, EXTRACT.to], [1, 1.07]);
  const tableX = 960 - 560 - split * 270;
  return (
    <DarkSpace horizon={1080} glow={0.8}>
      <AbsoluteFill style={{ transform: `scale(${push * (1 - out * 0.1)})`, opacity: 1 - out }}>
        <StepCaption text="Every real search behind your niche, with volume and difficulty." at={EXTRACT.from + 4} />
        <div style={{ position: "absolute", left: tableX, top: 210, width: 1120, height: 720, borderRadius: 26, background: "rgba(20,15,34,0.92)", border: "1px solid rgba(200,168,210,0.2)", boxShadow: "0 40px 100px rgba(0,0,0,0.5)", overflow: "hidden", fontFamily: FONT, opacity: enter, transform: `translateY(${(1 - enter) * 80}px)` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 30px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 22, fontWeight: 700, color: "rgba(255,255,255,0.85)" }}>
              <Search size={22} color="#4ADE80" /> Keyword extraction · United States
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
              <Counter from={0} to={12846} start={AT.extract} end={cls} size={46} paint="grow" weight={900} />
              <span style={{ fontSize: 20, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>terms</span>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 140px 190px 170px", padding: "14px 30px", fontSize: 16, fontWeight: 700, letterSpacing: 1.5, color: "rgba(255,255,255,0.45)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <span>KEYWORD</span>
            <span>VOLUME</span>
            <span>DIFFICULTY</span>
            <span>INTENT</span>
          </div>
          <div style={{ position: "relative", height: 560, overflow: "hidden", WebkitMaskImage: "linear-gradient(to bottom, black 80%, transparent 100%)", maskImage: "linear-gradient(to bottom, black 80%, transparent 100%)" }}>
            {Array.from({ length: 26 }, (_, k) => {
              const y = k * ROW - scroll;
              if (y < -ROW || y > 560) return null;
              const [term, vol, kd, intent] = TERMS[k % TERMS.length];
              const vis = Math.floor(Math.max(0, y) / ROW);
              const chipAt = cls + 2 + vis * 2;
              const chip = frame >= chipAt ? Math.min(1, (frame - chipAt) / 5) : 0;
              const I = INTENT[intent];
              return (
                <div key={k} style={{ position: "absolute", left: 0, right: 0, top: y, height: ROW, display: "grid", gridTemplateColumns: "1fr 140px 190px 170px", alignItems: "center", padding: "0 30px", borderBottom: "1px solid rgba(255,255,255,0.05)", opacity: intent === "X" && chip > 0 ? 1 - 0.5 * chip : 1 }}>
                  <span style={{ fontSize: 22, fontWeight: 500, color: "rgba(255,255,255,0.92)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingRight: 20, textDecoration: intent === "X" && chip > 0.5 ? "line-through" : undefined }}>{term}</span>
                  <span style={{ fontSize: 21, fontWeight: 600, color: "white", fontVariantNumeric: "tabular-nums" }}>{vol.toLocaleString("en-US")}</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 90, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                      <span style={{ display: "block", width: `${kd * 2}%`, height: "100%", background: kd < 20 ? "#4ADE80" : kd < 35 ? "#FACC15" : "#FB923C" }} />
                    </span>
                    <span style={{ fontSize: 19, fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>{kd}</span>
                  </span>
                  <span>
                    {chip > 0 && (
                      <span style={{ display: "inline-block", padding: "6px 14px", borderRadius: 999, background: I.bg, border: `1.5px solid ${I.c}`, color: I.c, fontSize: 17, fontWeight: 800, transform: `scale(${0.6 + 0.4 * chip})`, opacity: chip }}>{I.t}</span>
                    )}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        {split > 0 &&
          [
            { k: "B" as const, n: 8214, sub: "become collection pages" },
            { k: "L" as const, n: 3902, sub: "become articles" },
            { k: "X" as const, n: 730, sub: "filtered out, with reasons" },
          ].map((b, i) => {
            const s = sp(frame, bucketsAt + i * 4);
            const I = INTENT[b.k];
            return (
              <div key={b.k} style={{ position: "absolute", left: 1290, top: 250 + i * 215, width: 470, height: 185, borderRadius: 24, background: "rgba(20,15,34,0.94)", border: `1.5px solid ${I.c}`, boxShadow: `0 0 50px ${I.c}33, 0 30px 70px rgba(0,0,0,0.45)`, padding: "24px 28px", fontFamily: FONT, opacity: s, transform: `translateX(${(1 - s) * 160}px)` }}>
                <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 3, color: I.c }}>{I.t.toUpperCase()}</div>
                <div style={{ marginTop: 6 }}>
                  <Counter from={0} to={b.n} start={bucketsAt + i * 4} end={bucketsAt + 22 + i * 4} size={64} color="white" weight={900} />
                </div>
                <div style={{ fontSize: 21, fontWeight: 600, color: "rgba(255,255,255,0.65)", marginTop: 2 }}>{b.sub}</div>
              </div>
            );
          })}
      </AbsoluteFill>
    </DarkSpace>
  );
};

/* --------------------------------------------------------------------- Match */

export const MATCH = { from: AT.match - 6, to: AT.build + 2 };
const CANDIDATES = [
  { img: "sony-xm5-0", score: 0.96, ok: true },
  { img: "anker-737-0", score: 0.41, ok: false },
  { img: "airpods-pro-0", score: 0.93, ok: true },
  { img: "sony-xm5-2", score: 0.95, ok: true },
  { img: "canon-r50-0", score: 0.33, ok: false },
  { img: "airpods-pro-2", score: 0.9, ok: true },
  { img: "dualsense-0", score: 0.28, ok: false },
  { img: "sony-xm5-3", score: 0.88, ok: true },
];
const MX = 960;
const MY = 590;

/**
 * 19.3–22.6 s, step 4. The search sits at the centre; your products are scored against
 * it by vector similarity, an AI check keeps only the ones that truly belong, and the
 * winners gather under the search, ready to fill its page.
 */
export const Match: React.FC = () => {
  const frame = useCurrentFrame();
  const termS = useS(MATCH.from + 2, { damping: 14, stiffness: 200, mass: 0.7 });
  const linesAt = W("match", "right");
  const checkAt = W("match", "products");
  const gather = ramp(frame, W("match", "search") - 4, MATCH.to - 2, EASE_IO);
  const out = ramp(frame, MATCH.to - 6, MATCH.to, EASE_IN);
  const push = interpolate(frame, [MATCH.from, MATCH.to], [1.04, 1.1]);
  let slot = 0;
  return (
    <DarkSpace horizon={1100} glow={0.7}>
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: 1 - out * 0.6 }}>
        <StepCaption text="Vector matching, then an AI check: only products that truly belong." at={MATCH.from + 4} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {CANDIDATES.map((c, i) => {
            const a = (-90 + i * 45) * (Math.PI / 180);
            const x = MX + 600 * Math.cos(a);
            const y = MY + 300 * Math.sin(a);
            const d = ramp(frame, linesAt + i * 2, linesAt + i * 2 + 10);
            const dead = !c.ok && frame >= checkAt ? 0.15 : 1;
            return <line key={i} x1={MX} y1={MY} x2={x} y2={y} stroke={c.ok && frame >= checkAt ? "#4ADE80" : "rgba(200,168,210,0.6)"} strokeWidth={c.ok && frame >= checkAt ? 3.5 : 2} strokeDasharray="8 8" strokeDashoffset={-frame * 1.5} opacity={d * dead * (1 - gather)} />;
          })}
        </svg>
        {CANDIDATES.map((c, i) => {
          const s = sp(frame, AT.match + i * 2);
          const a = (-90 + i * 45) * (Math.PI / 180);
          let x = MX + 600 * Math.cos(a);
          let y = MY + 300 * Math.sin(a);
          if (c.ok) {
            const k = slot++;
            x = x + (MX - 330 + k * 165 - x) * gather;
            y = y + (MY + 210 - y) * gather;
          }
          const chk = frame >= checkAt + i ? spring({ frame: frame - checkAt - i, fps: 30, config: { damping: 12, stiffness: 260 } }) : 0;
          const scoreOn = ramp(frame, linesAt + i * 2 + 6, linesAt + i * 2 + 12);
          const fade = !c.ok ? 1 - 0.75 * chk - gather * 0.25 : 1;
          return (
            <div key={i} style={{ position: "absolute", left: x - 75, top: y - 75, width: 150, height: 150, opacity: s * fade, transform: `scale(${(0.5 + 0.5 * s) * (c.ok ? 1 + 0.06 * chk : 1 - 0.12 * chk)})`, zIndex: 10 }}>
              <div style={{ width: 150, height: 150, borderRadius: 24, background: "white", overflow: "hidden", border: c.ok && chk > 0 ? "3px solid #22C55E" : "3px solid transparent", boxShadow: c.ok && chk > 0 ? "0 0 40px rgba(74,222,128,0.5)" : "0 20px 50px rgba(0,0,0,0.45)" }}>
                <Img src={img(c.img)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 12, boxSizing: "border-box" }} />
              </div>
              {scoreOn > 0 && gather < 0.5 && (
                <div style={{ position: "absolute", left: "50%", top: -40, transform: "translateX(-50%)", padding: "5px 12px", borderRadius: 999, background: c.ok ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.1)", border: `1.5px solid ${c.ok ? "#4ADE80" : "rgba(255,255,255,0.3)"}`, fontFamily: FONT, fontSize: 18, fontWeight: 800, color: c.ok ? "#86EFAC" : "rgba(255,255,255,0.7)", opacity: scoreOn * (1 - gather * 2) }}>
                  {c.score.toFixed(2)}
                </div>
              )}
              {chk > 0 && (
                <div style={{ position: "absolute", right: -12, top: -12, transform: `scale(${chk})` }}>
                  {c.ok ? <Tick size={40} /> : (
                    <div style={{ width: 40, height: 40, borderRadius: "50%", background: G.red, display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <X size={24} color="white" strokeWidth={3.2} />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: MY - 40 - gather * 140, display: "flex", justifyContent: "center", zIndex: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "20px 34px", borderRadius: 999, background: "white", boxShadow: "0 0 0 8px rgba(74,222,128,0.15), 0 30px 80px rgba(0,0,0,0.5)", fontFamily: FONT, fontSize: 32, fontWeight: 700, color: P.ink, transform: `scale(${0.6 + 0.4 * termS})`, opacity: termS }}>
            <Search size={32} color="#6D28D9" strokeWidth={2.4} /> noise cancelling headphones for flights
          </div>
        </div>
        {frame >= checkAt && (
          <div style={{ position: "absolute", left: 0, right: 0, top: MY + 330, display: "flex", justifyContent: "center", opacity: ramp(frame, checkAt + 4, checkAt + 12) * (1 - gather), zIndex: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 999, background: "rgba(34,197,94,0.16)", border: "1.5px solid #4ADE80", fontFamily: FONT, fontSize: 22, fontWeight: 700, color: "#BBF7D0" }}>
              <Sparkles size={20} color="#4ADE80" /> AI verified · 5 of 8 truly belong
            </div>
          </div>
        )}
      </AbsoluteFill>
    </DarkSpace>
  );
};

/* --------------------------------------------------------------------- Build */

export const BUILD = { from: AT.build - 6, to: AT.content + 2 };
const DECK = ["Best Wireless Earbuds for Running", "Headphones for Working from Home", "Kids Headphones with Volume Limit", "Bluetooth Headphones for TV", "Open Ear Headphones for Cycling", "Gaming Headsets for PS5"];

/**
 * 22.6–26.5 s, step 5. The collection page assembles itself (title typed, matched
 * products dropping in), goes live on the store, then a whole fan of pages follows it.
 */
export const Build: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = useS(BUILD.from, { damping: 18, stiffness: 150, mass: 0.8 });
  const titleAt = W("build", "builds");
  const chars = Math.floor(Math.max(0, frame - titleAt) * 2.4);
  const prodAt = W("build", "each");
  const shown = PRODUCTS.map((_, i) => (frame >= prodAt + i * 3 ? spring({ frame: frame - prodAt - i * 3, fps, config: { damping: 13, stiffness: 240 } }) : 0));
  const liveAt = W("build", "Live");
  const live = frame >= liveAt ? spring({ frame: frame - liveAt, fps, config: { damping: 12, stiffness: 220 } }) : 0;
  const fan = ramp(frame, liveAt + 4, liveAt + 22, EASE);
  const out = ramp(frame, BUILD.to - 8, BUILD.to, EASE_IN);
  const push = interpolate(frame, [BUILD.from, BUILD.to], [1, 1.06]);
  return (
    <DarkSpace horizon={1060} glow={0.9}>
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: 1 - out }}>
        <StepCaption text="A page for every search, filled with the right products." at={BUILD.from + 4} />
        {DECK.map((t, i) => {
          const side = i % 2 === 0 ? -1 : 1;
          const k = Math.floor(i / 2) + 1;
          return (
            <div key={t} style={{ position: "absolute", left: 960 - 230, top: 300, width: 460, opacity: fan * (1 - k * 0.18), transform: `translateX(${side * fan * (330 + k * 120)}px) rotate(${side * fan * (5 + k * 3)}deg) scale(${0.62 - k * 0.04})`, transformOrigin: "50% 100%", zIndex: 5 - k }}>
              <div style={{ borderRadius: 22, background: "white", padding: 22, boxShadow: "0 30px 70px rgba(0,0,0,0.45)", fontFamily: FONT }}>
                <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 2, color: "#9A97AA" }}>COLLECTION</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: P.ink, lineHeight: 1.1, marginTop: 6, height: 66 }}>{t}</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginTop: 14 }}>
                  {[0, 1, 2].map((j) => (
                    <div key={j} style={{ height: 96, borderRadius: 12, background: "#F5F4F8", overflow: "hidden" }}>
                      <Img src={img(PRODUCTS[(i + j) % PRODUCTS.length].img)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 8, boxSizing: "border-box" }} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 960 - 380, top: 250, zIndex: 10, opacity: enter, transform: `translateY(${(1 - enter) * 120}px) scale(${1 - 0.1 * fan})` }}>
          <CollectionPage w={760} titleChars={chars} shown={shown} />
          {live > 0 && (
            <div style={{ position: "absolute", right: -26, top: -26, display: "flex", alignItems: "center", gap: 10, padding: "12px 22px", borderRadius: 999, backgroundImage: GROW, boxShadow: "0 16px 40px rgba(34,197,94,0.5)", fontFamily: FONT, fontSize: 24, fontWeight: 900, color: "#052E16", transform: `scale(${live})` }}>
              <span style={{ width: 12, height: 12, borderRadius: "50%", background: "#052E16", opacity: 0.6 + 0.4 * Math.sin(frame / 3) }} /> LIVE ON YOUR STORE
            </div>
          )}
        </div>
        {fan > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 70, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 14, opacity: fan, zIndex: 20, fontFamily: FONT }}>
            <Counter from={1} to={148} start={liveAt + 4} end={liveAt + 26} prefix="+" size={64} paint="grow" weight={900} />
            <span style={{ fontSize: 32, fontWeight: 700, color: "white" }}>new collection pages, published</span>
          </div>
        )}
      </AbsoluteFill>
    </DarkSpace>
  );
};

/* ------------------------------------------------------------------- Content */

export const CONTENT = { from: AT.content - 6, to: AT.rank + 2 };

const Card: React.FC<{ at: number; icon: React.ReactNode; label: string; children: React.ReactNode; y: number }> = ({ at, icon, label, children, y }) => {
  const s = useS(at, { damping: 15, stiffness: 210, mass: 0.7 });
  if (s <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 1010, top: y, width: 790, borderRadius: 22, background: "white", padding: "18px 24px", boxShadow: "0 24px 60px rgba(18,15,26,0.12)", border: "1px solid #ECE8F2", fontFamily: FONT, opacity: s, transform: `translateX(${(1 - s) * 120}px)` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 17, fontWeight: 800, letterSpacing: 2, color: "#16A34A" }}>
        {icon}
        {label}
      </div>
      <div style={{ marginTop: 10 }}>{children}</div>
    </div>
  );
};

/**
 * 26.5–32 s, step 6. Everything that makes the page rank is written for it, one item per
 * spoken word: SEO title and meta, FAQs, internal links and supporting articles.
 */
export const Content: React.FC = () => {
  const frame = useCurrentFrame();
  const enter = useS(CONTENT.from, { damping: 18, stiffness: 150, mass: 0.8 });
  const seo = AT.content;
  const faq = W("content", "FAQs");
  const links = W("content", "internal");
  const arts = W("content", "articles");
  const you = W("content", "you");
  const youS = useS(you - 6, { damping: 11, stiffness: 240, mass: 0.6 });
  const out = ramp(frame, CONTENT.to - 8, CONTENT.to, EASE_IN);
  const push = interpolate(frame, [CONTENT.from, CONTENT.to], [1, 1.05]);
  const hl = (a: number, b: number) => (frame >= a && frame < b ? 1 : 0);
  return (
    <LightSpace>
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: 1 - out }}>
        <StepCaption text="Everything Google and AI engines need to rank the page." at={CONTENT.from + 4} dark={false} />
        <div style={{ position: "absolute", left: 120, top: 230, opacity: enter, transform: `translateX(${(1 - enter) * -200}px) scale(0.98)`, transformOrigin: "0% 0%" }}>
          <CollectionPage w={820}>
            <div style={{ padding: "0 30px 26px", fontFamily: FONT }}>
              <div style={{ borderRadius: 14, border: `2px solid ${hl(faq, links) ? "#22C55E" : "#EEEAF3"}`, padding: "12px 16px" }}>
                {["Are noise cancelling headphones worth it for flights?", "Can I use them on the plane's entertainment system?"].map((q) => (
                  <div key={q} style={{ display: "flex", justifyContent: "space-between", fontSize: 17, fontWeight: 700, color: P.ink, padding: "6px 0" }}>
                    {q} <ChevronDown size={18} color="#8A869C" />
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 10, marginTop: 14, padding: 6, borderRadius: 14, border: `2px solid ${hl(links, arts) ? "#22C55E" : "transparent"}` }}>
                {["Travel headphones", "Wireless earbuds", "Headphone cases"].map((t) => (
                  <span key={t} style={{ padding: "8px 16px", borderRadius: 999, background: "#F3F1F7", fontSize: 16, fontWeight: 700, color: "#4C1D95" }}>{t}</span>
                ))}
              </div>
            </div>
          </CollectionPage>
        </div>
        <Card at={seo} y={230} icon={<Search size={18} color="#16A34A" />} label="SEO TITLE & META">
          <div style={{ fontSize: 15, color: "#15803D", fontWeight: 600 }}>yourstore.com › collections › noise-cancelling-headphones</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#1A0DAB", marginTop: 2 }}>
            <Typed text="Noise Cancelling Headphones for Flights | Yourstore" start={seo + 2} cpf={2.6} caret={false} />
          </div>
          <div style={{ fontSize: 18, color: "#4A4858", marginTop: 4 }}>Shop 24 travel-ready ANC headphones. Free shipping, 30-day returns.</div>
        </Card>
        <Card at={faq} y={430} icon={<BookOpen size={18} color="#16A34A" />} label="FAQS · RICH RESULTS">
          <div style={{ fontSize: 21, fontWeight: 700, color: P.ink }}>Are noise cancelling headphones worth it for flights?</div>
          <div style={{ fontSize: 18, color: "#5B5670", marginTop: 4 }}>Yes. They cut engine drone so you rest and land less tired.</div>
        </Card>
        <Card at={links} y={600} icon={<Link2 size={18} color="#16A34A" />} label="INTERNAL LINKS">
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {["Travel headphones", "Wireless earbuds", "Headphone cases", "Kids headphones"].map((t, i) => (
              <span key={t} style={{ padding: "8px 16px", borderRadius: 999, background: "rgba(34,197,94,0.12)", border: "1.5px solid #4ADE80", fontSize: 17, fontWeight: 700, color: "#166534", opacity: ramp(frame, links + i * 3, links + i * 3 + 6) }}>{t}</span>
            ))}
          </div>
        </Card>
        <Card at={arts} y={740} icon={<FileText size={18} color="#16A34A" />} label="ARTICLES · TOPICAL AUTHORITY">
          <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
            <div style={{ width: 120, height: 76, borderRadius: 12, overflow: "hidden", background: "#F5F4F8", flexShrink: 0 }}>
              <Img src={img("sony-xm5-1")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, color: P.ink }}>Best headphones for long flights: 2026 guide</div>
              <div style={{ fontSize: 17, color: "#5B5670", marginTop: 2 }}>Links back to your new collections</div>
            </div>
          </div>
        </Card>
        {youS > 0 && (
          <div style={{ position: "absolute", left: 1010, top: 920, display: "flex", alignItems: "center", gap: 12, padding: "14px 26px", borderRadius: 999, backgroundImage: GROW, boxShadow: "0 18px 44px rgba(34,197,94,0.45)", fontFamily: FONT, fontSize: 24, fontWeight: 900, color: "#052E16", transform: `scale(${youS})`, transformOrigin: "0% 50%" }}>
            <Sparkles size={24} color="#052E16" /> All written for you, in your brand voice
          </div>
        )}
      </AbsoluteFill>
    </LightSpace>
  );
};
