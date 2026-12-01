import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Check, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { C, GRAD, IN, INOUT, MONO, mix, rand, seg, spr } from "../base";
import { Box, Panel, Shot, Words } from "../kit";
import { OPEN_LEN, OW, OSAID } from "../openings";

// ─── Opening B: a live store, running at half its power ─────────────────────

const PX = 790;
const PY = 150;
const PW = 1040;
const PH = 780;

const SPECS = [
  ["Colour", "White / Orange", true],
  ["Size", "EU 36–47", true],
  ["Upper", "Engineered mesh", true],
  ["Weight", "248 g", false],
  ["Drop", "8 mm", false],
  ["Cushioning", "High", false],
  ["Surface", "Road", false],
  ["Best for", "Daily training", false],
  ["Outsole", "Rubber", false],
  ["Width", "Regular", false],
  ["Closure", "Laces", false],
  ["Care", "Hand wash", false],
] as const;
const THUMBS = ["gal-run.jpg", "gal-detail.jpg", "gal-flat.jpg", "gal-sole.jpg"];
const WALL = ["gen/gal-hero.jpg", "perfume.jpg", "gen/viz-slot-2.jpg", "armchair.jpg", "headphones.jpg", "gen/gal-burst.jpg", "ring.jpg", "serum.jpg", "handbag.jpg", "gen/gal-run.jpg", "gen/viz-slot-4.jpg", "gen/gal-pair.jpg"];

/** A dashed outline with a label: what the scan finds, and later what got fixed. */
const Flag: React.FC<{ f: number; at: number; fix: number; x: number; y: number; w: number; h: number; bad: string; good: string }> = ({ f, at, fix, x, y, w, h, bad, good }) => {
  if (f < at) return null;
  const p = spr(f, at, { damping: 16, stiffness: 260 });
  const fixed = f >= fix;
  const fp = spr(f, fix, { damping: 15, stiffness: 260 });
  const gone = seg(f, fix + 18, fix + 28);
  const col = fixed ? C.ok : C.orange;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, opacity: 1 - gone }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 14, border: `2.5px dashed ${col}`, background: fixed ? "rgba(18,166,106,0.05)" : "rgba(247,109,1,0.06)", opacity: Math.min(1, p) }} />
      <div style={{ position: "absolute", right: 10, top: -17, display: "flex", alignItems: "center", gap: 6, fontSize: 16, fontWeight: 700, color: "#FFFFFF", background: col, padding: "5px 12px", borderRadius: 999, whiteSpace: "nowrap", transform: `scale(${Math.min(1.06, fixed ? 0.9 + fp * 0.1 : p)})`, transformOrigin: "100% 50%", boxShadow: `0 8px 20px -8px ${col}` }}>
        {fixed ? <Check size={15} strokeWidth={3.4} /> : null}
        {fixed ? good : bad}
      </div>
    </div>
  );
};

/** One small finished page, for the whole catalog at the end. */
const MiniPage: React.FC<{ src: string; seed: number }> = ({ src, seed }) => (
  <div style={{ position: "absolute", left: -PW / 2, top: -PH / 2, width: PW, height: PH, borderRadius: 24, background: C.paper, overflow: "hidden", boxShadow: "0 40px 80px -24px rgba(0,0,0,0.8)" }}>
    <div style={{ height: 52, background: "#F7F5FB", borderBottom: `1px solid ${C.line}` }} />
    <Img src={staticFile(`p2/${src}`)} style={{ position: "absolute", left: 28, top: 132, width: 470, height: 470, objectFit: "cover", borderRadius: 16 }} />
    {[0, 1, 2, 3].map((k) => (
      <div key={k} style={{ position: "absolute", left: 28 + k * 120, top: 614, width: 108, height: 84, borderRadius: 10, background: C.soft }} />
    ))}
    <div style={{ position: "absolute", left: 530, top: 160, width: 420, height: 24, borderRadius: 10, background: C.text, opacity: 0.55 }} />
    <div style={{ position: "absolute", left: 530, top: 200, width: 300, height: 24, borderRadius: 10, background: C.text, opacity: 0.55 }} />
    {[0, 1, 2].map((k) => (
      <div key={k} style={{ position: "absolute", left: 530, top: 300 + k * 30, width: `${30 + rand(seed + k) * 14}%`, height: 14, borderRadius: 7, background: C.line }} />
    ))}
    <div style={{ position: "absolute", left: 530, top: 420, width: 482, height: 62, borderRadius: 14, background: "linear-gradient(90deg,#F76D01,#F0413A)" }} />
    <div style={{ position: "absolute", right: 30, top: 70, width: 64, height: 64, borderRadius: 32, background: C.ok, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <Check size={40} color="#FFFFFF" strokeWidth={3.4} />
    </div>
  </div>
);

/** 0:00 — opening B: the store works. Every page could do far more. */
export const HookLive: React.FC = () => {
  const f = useCurrentFrame();
  const to = OPEN_LEN.live;
  const live = OW("l1", "live");
  const your2 = OW("l1", "your", 1);
  const selling = OW("l1", "selling");
  const but = OW("l2", "But");
  const scan = OW("l2", "every");
  const fully = OW("l3", "Fully");
  const seo = OW("l3", "SEO");
  const cro = OW("l3", "CRO");
  const visually = OW("l3", "visually");
  const ready = OW("l3", "ready");
  const google = OW("l3", "Google");
  const meta = OW("l3", "Meta");
  const done = OSAID("l3");

  // The scan beam runs down the page; each weak spot is flagged as the beam passes it.
  const beam = seg(f, scan, scan + 22, INOUT);
  const flagAt = (y: number) => scan + Math.round((y / PH) * 22);
  const score = Math.round(46 + 16 * seg(f, fully, fully + 14) + 16 * seg(f, seo, cro + 12) + 12 * seg(f, visually, visually + 12) + 10 * seg(f, ready, meta + 6));
  const scoreOn = seg(f, scan + 2, scan + 12);
  const full = score >= 100;

  const enriched = (i: number) => SPECS[i][2] || f >= fully + 2 + i * 2;
  const seoOn = seg(f, seo, seo + 12);
  const croOn = spr(f, cro, { damping: 16, stiffness: 220 });
  const visual = seg(f, visually, visually + 12, INOUT);

  // The pull back: the page becomes one of a whole catalog of finished pages.
  const pull = seg(f, done - 6, to + 2, INOUT);
  const leftOut = seg(f, done - 4, done + 6, IN);

  const order = (k: number) => {
    const at = selling - 2 + k * 6;
    const p = spr(f, at, { damping: 16, stiffness: 240 });
    const out = seg(f, but - 4, but + 4);
    if (f < at) return null;
    return (
      <div key={k} style={{ position: "absolute", left: PX + PW - 420, top: 52 + k * 86, width: 400, height: 72, borderRadius: 18, display: "flex", alignItems: "center", gap: 14, padding: "0 16px", boxSizing: "border-box", background: "rgba(16,40,30,0.92)", boxShadow: "inset 0 0 0 1px rgba(88,214,160,0.4), 0 20px 40px -12px rgba(0,0,0,0.8)", opacity: Math.min(1, p) * (1 - out), transform: `translateY(${(1 - p) * -30 - out * 20}px)` }}>
        <span style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(88,214,160,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ShoppingBag size={22} color={C.okGlow} />
        </span>
        <div style={{ lineHeight: 1.25 }}>
          <div style={{ fontSize: 17, fontWeight: 650, color: C.white }}>New order · Glide 3</div>
          <div style={{ fontFamily: MONO, fontSize: 16, color: C.okGlow }}>{k ? "$258 · 2 items" : "$129 · 1 item"}</div>
        </div>
      </div>
    );
  };

  const CHECKS = [
    { text: "Fully enriched", at: fully },
    { text: "SEO & CRO optimised", at: seo },
    { text: "Visually stunning", at: visually },
    { text: "Ready for Google & Meta", at: ready },
  ];

  return (
    <Shot from={0} to={to} enter="cut" exit="slide">
      <AbsoluteFill style={{ background: "radial-gradient(1000px 760px at 66% 52%, rgba(247,109,1,0.42) 0%, rgba(90,39,201,0.25) 45%, transparent 75%)", opacity: 0.5 + 0.3 * seg(f, fully, ready) }} />

      <AbsoluteFill style={{ transform: `translate(${mix(pull, 0, -200)}px, ${mix(pull, 0, 0)}px) scale(${mix(pull, 1, 0.36)})`, transformOrigin: `${PX + PW / 2}px ${PY + PH / 2}px` }}>
        {pull > 0
          ? Array.from({ length: 25 }, (_, k) => {
              const i = (k % 5) - 2;
              const j = Math.floor(k / 5) - 2;
              if (i === 0 && j === 0) return null;
              const at = done - 6 + Math.hypot(i, j) * 2;
              const p = seg(f, at, at + 9);
              return (
                <div key={k} style={{ position: "absolute", left: PX + PW / 2 + i * (PW + 90), top: PY + PH / 2 + j * (PH + 90), opacity: p, transform: `scale(${mix(p, 0.85, 1)})` }}>
                  <MiniPage src={WALL[k % WALL.length]} seed={k} />
                </div>
              );
            })
          : null}

        <Panel x={PX} y={PY} w={PW} h={PH} r={24} style={{ boxShadow: `0 0 0 ${full ? 4 : 1}px ${full ? C.okGlow : "rgba(255,255,255,0.12)"}, 0 50px 120px -30px rgba(0,0,0,0.9)` }}>
          {/* Browser bar */}
          <div style={{ height: 52, display: "flex", alignItems: "center", gap: 10, padding: "0 18px", borderBottom: `1px solid ${C.line}`, background: "#F7F5FB" }}>
            {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
              <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
            ))}
            <span style={{ marginLeft: 16, flex: 1, maxWidth: 440, height: 32, borderRadius: 10, background: "#FFFFFF", border: `1px solid ${C.line}`, display: "flex", alignItems: "center", padding: "0 14px", fontFamily: MONO, fontSize: 15, color: C.sub }}>stride.store/products/glide-3</span>
            <span style={{ flex: 1 }} />
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 16, fontWeight: 700, color: C.ok, background: C.okSoft, padding: "6px 14px", borderRadius: 999, transform: `scale(${1 + (f >= live ? Math.exp(-(f - live) / 6) * 0.14 : 0)})` }}>
              <span style={{ width: 9, height: 9, borderRadius: 5, background: C.ok, boxShadow: `0 0 0 ${4 + 3 * Math.sin(f / 5)}px rgba(18,166,106,0.2)` }} />
              Live
            </span>
          </div>
          {/* Store header */}
          <div style={{ height: 60, display: "flex", alignItems: "center", gap: 34, padding: "0 28px", borderBottom: `1px solid ${C.line}` }}>
            <span style={{ fontSize: 24, fontWeight: 800, letterSpacing: "0.12em" }}>STRIDE</span>
            {["Men", "Women", "Running", "Sale"].map((n) => (
              <span key={n} style={{ fontSize: 17, color: C.sub }}>{n}</span>
            ))}
            <span style={{ flex: 1 }} />
            <ShoppingBag size={22} color={C.text} />
          </div>

          {/* Gallery: one photo, then a full set */}
          <div style={{ position: "absolute", left: 28, top: 132, width: 470, height: 470, borderRadius: 16, overflow: "hidden", background: C.soft }}>
            <Img src={staticFile("p2/shoe-studio.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            <Img src={staticFile("p2/gen/gal-hero.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", clipPath: `inset(0 ${(1 - visual) * 100}% 0 0)`, transform: `scale(${mix(visual, 1.08, 1)})` }} />
            {visual > 0 && visual < 1 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: `${visual * 100}%`, width: 3, background: "#FFFFFF", boxShadow: "0 0 24px 6px rgba(255,255,255,0.9)" }} /> : null}
          </div>
          {THUMBS.map((t, k) => {
            const p = spr(f, visually + 6 + k * 3, { damping: 15, stiffness: 240 });
            return (
              <div key={t} style={{ position: "absolute", left: 28 + k * 120, top: 614, width: 108, height: 84, borderRadius: 10, overflow: "hidden", background: C.soft, border: `2px dashed ${f < visually + 6 + k * 3 ? C.line : "transparent"}` }}>
                {f >= visually + 6 + k * 3 ? <Img src={staticFile(`p2/gen/${t}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${mix(Math.min(1, p), 1.4, 1)})`, opacity: Math.min(1, p * 1.5) }} /> : null}
              </div>
            );
          })}

          {/* Buy box */}
          <div style={{ position: "absolute", left: 530, top: 130, width: 482 }}>
            <div style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.14em", color: C.dim }}>STRIDE · RUNNING</div>
            <div style={{ position: "relative", height: 80, marginTop: 8 }}>
              <div style={{ position: "absolute", inset: 0, fontSize: 40, fontWeight: 700, letterSpacing: "-0.03em", opacity: 1 - seoOn, transform: `translateY(${-seoOn * 12}px)` }}>Glide 3 Shoe</div>
              <div style={{ position: "absolute", inset: 0, fontSize: 30, fontWeight: 700, letterSpacing: "-0.025em", lineHeight: 1.15, opacity: seoOn, transform: `translateY(${(1 - seoOn) * 12}px)` }}>Stride Glide 3 Running Shoe, Lightweight Daily Trainer</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, height: 30, marginTop: 4, opacity: Math.min(1, croOn) }}>
              {[0, 1, 2, 3, 4].map((k) => (
                <Star key={k} size={20} fill={C.amber} color={C.amber} />
              ))}
              <span style={{ fontSize: 17, color: C.sub, marginLeft: 6 }}>4.8 · 312 reviews</span>
            </div>
            <div style={{ fontSize: 36, fontWeight: 750, letterSpacing: "-0.03em", marginTop: 6 }}>$129</div>
            <div style={{ position: "relative", height: 76, marginTop: 10, fontSize: 18, lineHeight: 1.4, color: C.sub }}>
              <div style={{ position: "absolute", inset: 0, opacity: 1 - seoOn }}>Comfortable running shoe.</div>
              <div style={{ position: "absolute", inset: 0, opacity: seoOn }}>A light, springy daily trainer with an engineered mesh upper and high-rebound cushioning, built for road miles.</div>
            </div>
            <div style={{ height: 62, marginTop: 14, borderRadius: 14, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 21, fontWeight: 700, color: "#FFFFFF", background: f >= cro ? "linear-gradient(90deg,#F76D01,#F0413A)" : "#8A84A0", boxShadow: f >= cro ? "0 14px 30px -12px rgba(247,109,1,0.8)" : undefined, transform: `scale(${f >= cro ? 1 + (1 - Math.min(1, croOn)) * 0.05 : 1})` }}>
              Add to cart
            </div>
            <div style={{ display: "flex", gap: 22, height: 30, alignItems: "center", marginTop: 10, fontSize: 16, color: C.sub, opacity: Math.min(1, croOn) }}>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><Truck size={18} color={C.ok} /> Ships in 24h</span>
              <span style={{ display: "flex", alignItems: "center", gap: 6 }}><ShieldCheck size={18} color={C.ok} /> Free returns</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", columnGap: 14, marginTop: 14 }}>
              {SPECS.map(([k, v], i) => {
                const on = enriched(i);
                const p = SPECS[i][2] ? 1 : seg(f, fully + 2 + i * 2, fully + 8 + i * 2);
                return (
                  <div key={k} style={{ display: "flex", alignItems: "center", height: 34, borderBottom: `1px solid ${C.line}`, fontSize: 15 }}>
                    <span style={{ width: 96, color: C.dim }}>{k}</span>
                    {on ? (
                      <span style={{ fontWeight: 600, color: SPECS[i][2] ? C.text : C.ok, opacity: p, whiteSpace: "nowrap" }}>{v}</span>
                    ) : (
                      <span style={{ width: 90, height: 12, borderRadius: 6, background: C.soft }} />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <Flag f={f} at={flagAt(132)} fix={visually + 4} x={20} y={124} w={486} h={582} bad="1 photo" good="8 photos" />
          <Flag f={f} at={flagAt(150)} fix={seo + 4} x={520} y={150} w={500} h={102} bad="SEO title: weak" good="SEO title" />
          <Flag f={f} at={flagAt(420)} fix={cro + 4} x={520} y={410} w={500} h={120} bad="No trust signals" good="Built to convert" />
          <Flag f={f} at={flagAt(540)} fix={fully + 26} x={520} y={540} w={500} h={222} bad="3 of 12 attributes" good="12 of 12" />

          {beam > 0 && beam < 1 ? (
            <div style={{ position: "absolute", left: 0, right: 0, top: beam * PH - 60, height: 120, background: "linear-gradient(180deg, transparent, rgba(247,109,1,0.16) 50%, transparent)", borderBottom: "none" }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 59, height: 3, background: C.orange, boxShadow: `0 0 24px 4px ${C.orange}` }} />
            </div>
          ) : null}
        </Panel>

        {/* Ready to scale: the page becomes ads on both networks. */}
        {[
          { at: google, x: PX + 470, y: PY + PH - 130, w: 470, kind: "google" as const },
          { at: meta, x: PX + PW - 250, y: PY + 300, w: 300, kind: "meta" as const },
        ].map((a) => {
          if (f < a.at - 1) return null;
          const p = spr(f, a.at - 1, { damping: 15, stiffness: 200 });
          const cx = PX + PW / 2 - (a.x + a.w / 2);
          return (
            <div key={a.kind} style={{ position: "absolute", left: a.x, top: a.y, width: a.w, transform: `translate(${cx * (1 - p)}px, ${(1 - p) * -80}px) scale(${mix(Math.min(1, p), 0.3, 1)}) rotate(${a.kind === "meta" ? 3 : -2}deg)`, opacity: Math.min(1, p * 2) }}>
              {a.kind === "google" ? (
                <div style={{ borderRadius: 18, background: C.paper, padding: "18px 22px", boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 30px 60px -18px rgba(0,0,0,0.85)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 15, color: C.sub }}>
                    <span style={{ fontWeight: 700, color: C.text }}>Sponsored</span> · stride.store › glide-3
                    <span style={{ marginLeft: "auto", fontSize: 14, fontWeight: 700, color: C.google, background: `${C.google}1A`, padding: "3px 10px", borderRadius: 999 }}>Google</span>
                  </div>
                  <div style={{ fontSize: 23, fontWeight: 650, color: "#1A4FD0", marginTop: 8, letterSpacing: "-0.01em" }}>Stride Glide 3: Lightweight Daily Trainer</div>
                  <div style={{ fontSize: 16, color: C.sub, marginTop: 6 }}>Springy cushioning, road ready. Free returns, ships in 24h.</div>
                </div>
              ) : (
                <div style={{ borderRadius: 18, background: C.paper, overflow: "hidden", boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 30px 60px -18px rgba(0,0,0,0.85)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 14px", fontSize: 14, color: C.sub }}>
                    <span style={{ width: 24, height: 24, borderRadius: 12, background: C.text }} />
                    <span style={{ fontWeight: 700, color: C.text }}>stride</span> · Sponsored
                    <span style={{ marginLeft: "auto", fontSize: 13, fontWeight: 700, color: "#7C3FE0", background: "#7C3FE01A", padding: "3px 9px", borderRadius: 999 }}>Meta</span>
                  </div>
                  <Img src={staticFile("p2/gen/ad-launch.jpg")} style={{ width: "100%", height: 300, objectFit: "cover", display: "block" }} />
                </div>
              )}
            </div>
          );
        })}
      </AbsoluteFill>

      {order(0)}
      {order(1)}

      {/* The page score, above the page. */}
      <Box x={PX + PW - 330} y={66} w={330} h={64} style={{ opacity: scoreOn * (1 - seg(f, done - 6, done + 2)), borderRadius: 18, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", boxSizing: "border-box", background: "rgba(24,16,36,0.88)", boxShadow: `inset 0 0 0 1px ${full ? "rgba(88,214,160,0.6)" : "rgba(255,255,255,0.14)"}` }}>
        <span style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.16em", color: C.mute }}>PAGE SCORE</span>
        <span style={{ fontSize: 32, fontWeight: 750, color: full ? C.okGlow : score < 60 ? C.amber : C.white, fontVariantNumeric: "tabular-nums", width: 62 }}>{score}</span>
        <span style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <span style={{ display: "block", height: "100%", width: `${score}%`, background: full ? C.okGlow : GRAD, borderRadius: 4 }} />
        </span>
      </Box>

      {/* The left column: the line as it is spoken. */}
      <AbsoluteFill style={{ opacity: 1 - leftOut }}>
        <Box x={110} y={236} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 21, letterSpacing: "0.22em", color: C.mute, opacity: seg(f, 2, 14) }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: f >= fully - 6 ? C.amber : C.ok, boxShadow: `0 0 16px ${f >= fully - 6 ? C.amber : C.ok}` }} />
          {f >= fully - 6 ? "WHAT EVERY PAGE NEEDS" : f >= but - 2 ? "STRIDE.STORE · PAGE CHECK" : "STRIDE.STORE · TODAY"}
        </Box>
        <Box x={110} y={300}>
          <Words f={f} text={"Your store\nis live."} at={[OW("l1", "Your"), OW("l1", "store"), OW("l1", "is"), live]} size={104} hi={["live."]} track={-0.05} out={your2 - 5} />
        </Box>
        <Box x={110} y={300}>
          <Words f={f} text={"Your products\nare selling."} at={[your2, OW("l1", "products"), OW("l1", "are"), selling]} size={92} track={-0.05} out={but - 5} />
        </Box>
        <Box x={110} y={300}>
          <Words f={f} text={"But every page\ncould sell more."} at={[but, scan, OW("l2", "page"), OW("l2", "could"), OW("l2", "sell"), OW("l2", "more")]} size={88} hi={["more."]} track={-0.05} out={fully - 6} />
        </Box>
        <Box x={110} y={312}>
          {CHECKS.map((c, i) => {
            if (f < c.at - 2) return null;
            const p = seg(f, c.at - 2, c.at + 10);
            const tick = spr(f, c.at + 2, { damping: 14, stiffness: 260 });
            return (
              <div key={c.text} style={{ display: "flex", alignItems: "center", gap: 22, height: 96, opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -40}px)` }}>
                <span style={{ width: 48, height: 48, borderRadius: 24, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${Math.min(1.1, tick)})`, boxShadow: "0 10px 26px -8px rgba(247,109,1,0.8)" }}>
                  <Check size={28} color="#FFFFFF" strokeWidth={3.4} />
                </span>
                <span style={{ fontSize: 52, fontWeight: 680, letterSpacing: "-0.035em", color: C.white, whiteSpace: "nowrap" }}>{c.text}</span>
              </div>
            );
          })}
        </Box>
      </AbsoluteFill>
    </Shot>
  );
};
