import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bot, LayoutTemplate, RefreshCw, Search, ShoppingBag, User, type LucideIcon } from "lucide-react";
import { FIRE, FONT, P } from "../base";
import { LightSpace } from "../look";
import { AT, W } from "../timeline";
import { Browser, EASE_IN, EASE_IO, Tick, Typed, clamp, ramp } from "../ui";

export const AG = { from: AT.ag - 6, to: AT.end1 + 4 };
export const AG_T = {
  chat: AT.ag + 4,
  reply: AT.ag + 38,
  web: W("ag", "Website"),
  rebuild: W("ag", "rebuilds"),
  nav: W("ag", "navigation"),
  sync: W("ag", "GrowthSync"),
  growing: W("ag", "growing"),
  exit: AT.end1 - 8,
};
// Sub-shot boundaries: the screen pushes up from one agent to the next.
const CUT1 = AG_T.web - 8;
const CUT2 = AG_T.sync - 10;
const img = (n: string) => staticFile(`promo/products/${n}.jpg`);
const PURPLE = "#6D28D9";

const Heading: React.FC<{ icon: LucideIcon; name: string; line: string; tint: string; at: number }> = ({ icon: Icon, name, line, tint, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: 140, top: 74, display: "flex", alignItems: "center", gap: 22, opacity: s, transform: `translateX(${(1 - s) * -60}px)`, fontFamily: FONT }}>
      <div style={{ width: 84, height: 84, borderRadius: 24, background: tint, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 16px 40px ${tint}66` }}>
        <Icon size={44} color="white" strokeWidth={2} />
      </div>
      <div>
        <div style={{ fontSize: 66, fontWeight: 800, color: P.ink, letterSpacing: -2, lineHeight: 1 }}>{name}</div>
        <div style={{ fontSize: 26, fontWeight: 500, color: "#6B6880", marginTop: 6 }}>{line}</div>
      </div>
    </div>
  );
};

const ROWS = [
  { img: "sony-xm5-1", name: "Sony WH-1000XM5", seo: "Sony WH-1000XM5 Noise Cancelling Headphones | Your Store" },
  { img: "airpods-pro-1", name: "AirPods Pro 2", seo: "Apple AirPods Pro 2 with USB-C Case | Your Store" },
  { img: "galaxy-watch-2", name: "Galaxy Watch6 Classic", seo: "Samsung Galaxy Watch6 Classic 47mm | Your Store" },
  { img: "canon-r50-0", name: "Canon EOS R50", seo: "Canon EOS R50 Mirrorless Camera Kit | Your Store" },
  { img: "anker-737-0", name: "Anker 737 Power Bank", seo: "Anker 737 Power Bank 24K 140W | Your Store" },
  { img: "mx-master-0", name: "MX Master 3S", seo: "Logitech MX Master 3S Wireless Mouse | Your Store" },
];

/** Store Assistant: one sentence in chat, every product's SEO title fixed and synced. */
const Assistant: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bar = ramp(frame, AG_T.reply, AG_T.reply + 30, (t) => t);
  const synced = spring({ frame: frame - AG_T.reply - 32, fps, config: { damping: 12, stiffness: 240 } });
  const thinking = frame >= AG_T.chat + 24 && frame < AG_T.reply;
  const reply = spring({ frame: frame - AG_T.reply, fps, config: { damping: 15, stiffness: 220 } });
  return (
    <AbsoluteFill>
      <Heading icon={Bot} name="Store Assistant" line="Edits your live store, by chat" tint={PURPLE} at={AT.ag - 2} />
      <div style={{ position: "absolute", left: 140, top: 230, width: 700, height: 660, borderRadius: 30, background: "white", boxShadow: "0 40px 100px rgba(40,20,80,0.14)", padding: 30, fontFamily: FONT, boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 20, borderBottom: "1px solid #EFEBF4" }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "#EDE9FE", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bot size={28} color={PURPLE} />
          </div>
          <span style={{ fontSize: 26, fontWeight: 700, color: P.ink }}>Store assistant</span>
          <div style={{ flex: 1 }} />
          <span style={{ padding: "6px 14px", borderRadius: 999, background: "#DCFCE7", color: "#15803D", fontSize: 17, fontWeight: 700 }}>● Connected · Shopify</span>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 30 }}>
          <div style={{ maxWidth: 520, padding: "18px 24px", borderRadius: "24px 24px 6px 24px", background: PURPLE, color: "white", fontSize: 26, fontWeight: 500, lineHeight: 1.35 }}>
            <Typed text="Fix the missing SEO titles on all 36 products" start={AG_T.chat} cpf={2.2} />
          </div>
        </div>
        {thinking && (
          <div style={{ display: "flex", gap: 8, marginTop: 30 }}>
            {[0, 1, 2].map((k) => (
              <div key={k} style={{ width: 14, height: 14, borderRadius: "50%", background: "#C4B5FD", transform: `translateY(${Math.sin((frame - k * 4) / 3) * 5}px)` }} />
            ))}
          </div>
        )}
        {frame >= AG_T.reply && (
          <div style={{ marginTop: 30, maxWidth: 560, padding: "20px 24px", borderRadius: "24px 24px 24px 6px", background: "#F4F1FA", color: P.ink, fontSize: 25, fontWeight: 500, lineHeight: 1.4, opacity: reply, transform: `translateY(${(1 - reply) * 20}px)` }}>
            Done. 36 SEO titles written and synced to your store.
            <div style={{ marginTop: 16, height: 12, borderRadius: 6, background: "#E4DEEF", overflow: "hidden" }}>
              <div style={{ width: `${bar * 100}%`, height: "100%", backgroundImage: FIRE }} />
            </div>
            <div style={{ marginTop: 8, fontSize: 18, fontWeight: 700, color: "#77748A" }}>{Math.round(bar * 36)} / 36 products</div>
          </div>
        )}
        {synced > 0 && (
          <div style={{ marginTop: 18, display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 999, background: "#16A34A", color: "white", fontSize: 20, fontWeight: 800, transform: `scale(${synced})`, transformOrigin: "0% 50%" }}>
            <Tick size={24} /> Synced to Shopify
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 890, top: 230, width: 900, height: 660, borderRadius: 30, background: "white", boxShadow: "0 40px 100px rgba(40,20,80,0.14)", overflow: "hidden", fontFamily: FONT }}>
        <div style={{ display: "flex", padding: "22px 30px", background: "#F7F5FB", borderBottom: "1px solid #EFEBF4", fontSize: 18, fontWeight: 800, letterSpacing: 2, color: "#8B88A0" }}>
          <div style={{ width: 300 }}>PRODUCT</div>
          <div>SEO TITLE</div>
        </div>
        {ROWS.map((r, i) => {
          const at = AG_T.reply + 2 + i * 5;
          const done = frame >= at;
          return (
            <div key={r.name} style={{ display: "flex", alignItems: "center", height: 96, padding: "0 30px", borderBottom: "1px solid #F1EEF6", background: done && frame < at + 10 ? "rgba(22,163,74,0.06)" : undefined }}>
              <div style={{ width: 300, display: "flex", alignItems: "center", gap: 16 }}>
                <Img src={img(r.img)} style={{ width: 58, height: 58, objectFit: "contain", borderRadius: 12, background: "#F6F5F8" }} />
                <span style={{ fontSize: 22, fontWeight: 700, color: P.ink }}>{r.name}</span>
              </div>
              {done ? (
                <span style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 19, fontWeight: 500, color: P.ink, minWidth: 0 }}>
                  <Tick size={24} />
                  <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 500 }}>
                    <Typed text={r.seo} start={at} cpf={5} caret={false} />
                  </span>
                </span>
              ) : (
                <span style={{ padding: "6px 16px", borderRadius: 999, border: "2px dashed rgba(196,0,0,0.55)", color: "#C40000", fontSize: 19, fontWeight: 600 }}>Missing</span>
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const NAV = ["PHONES & TABLETS", "COMPUTERS & LAPTOPS", "CABLES & CHARGERS", "AUDIO", "ELECTRONICS & BRANDS"];
const MEGA = [
  { h: "Phones & Tablets", items: ["Flagship phones", "5G smartphones", "Tablets", "Cases & protection"] },
  { h: "Audio", items: ["Noise cancelling", "Wireless earbuds", "Speakers", "Studio headphones"] },
  { h: "Top brands", items: ["Apple", "Samsung", "Sony", "Anker"] },
];

/** Website Restructure: a plain header rebuilt by one instruction, mega menu and all. */
const Restructure: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rebuilt = ramp(frame, AG_T.rebuild, AG_T.rebuild + 14, EASE_IO);
  const mega = spring({ frame: frame - AG_T.rebuild - 14, fps, config: { damping: 16, stiffness: 180 } });
  const under = ramp(frame, AG_T.nav - 4, AG_T.nav + 22, EASE_IO);
  const chips = spring({ frame: frame - AG_T.rebuild - 6, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <AbsoluteFill>
      <Heading icon={LayoutTemplate} name="Website Restructure" line="Rebuilds your header & navigation" tint="#E11D48" at={CUT1 + 2} />
      <div style={{ position: "absolute", left: 160, top: 220 }}>
        <Browser url="yourstore.com" width={1600} height={700}>
          {/* Before */}
          <div style={{ position: "absolute", inset: 0, background: "white" }}>
            <div style={{ height: 96, display: "flex", alignItems: "center", gap: 56, padding: "0 50px", borderBottom: "1px solid #EEE" }}>
              <span style={{ fontSize: 30, fontWeight: 700, color: "#444" }}>yourstore</span>
              {["Home", "Shop", "About", "Contact"].map((l) => (
                <span key={l} style={{ fontSize: 22, color: "#777" }}>{l}</span>
              ))}
            </div>
            <div style={{ margin: 50, height: 380, borderRadius: 16, background: "#F2F2F4" }} />
          </div>
          {/* After */}
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - rebuilt) * 100}% 0)`, background: "#F6F5F8" }}>
            <div style={{ background: "#0F0B18" }}>
              <div style={{ height: 92, display: "flex", alignItems: "center", gap: 30, padding: "0 46px" }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, backgroundImage: FIRE }} />
                <span style={{ fontSize: 30, fontWeight: 800, color: "white", letterSpacing: -0.5 }}>yourstore</span>
                <div style={{ flex: 1, height: 52, borderRadius: 999, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", gap: 12, padding: "0 22px", color: "rgba(255,255,255,0.55)", fontSize: 20 }}>
                  <Search size={20} /> Search 997 products
                </div>
                <User size={28} color="white" />
                <div style={{ position: "relative" }}>
                  <ShoppingBag size={28} color="white" />
                  <div style={{ position: "absolute", right: -10, top: -8, width: 22, height: 22, borderRadius: "50%", background: "#F76D01", color: "white", fontSize: 13, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>3</div>
                </div>
              </div>
              <div style={{ position: "relative", height: 62, display: "flex", alignItems: "center", gap: 44, padding: "0 46px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                {NAV.map((n, i) => (
                  <span key={n} style={{ fontSize: 18, fontWeight: 700, letterSpacing: 1.5, color: i === 3 ? "#FDBA74" : "rgba(255,255,255,0.88)" }}>{n}</span>
                ))}
                <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: 1.5, color: "#FF4D4D" }}>SALE</span>
                <div style={{ position: "absolute", left: 46, bottom: 0, height: 4, width: `${under * 1180}px`, backgroundImage: FIRE }} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 46, right: 46, top: 154, height: 380, borderRadius: "0 0 24px 24px", background: "white", boxShadow: "0 30px 70px rgba(0,0,0,0.18)", display: "flex", padding: 34, gap: 50, transformOrigin: "50% 0%", transform: `scaleY(${mega})`, opacity: mega }}>
              {MEGA.map((c) => (
                <div key={c.h} style={{ width: 260 }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color: P.ink, marginBottom: 16 }}>{c.h}</div>
                  {c.items.map((it) => (
                    <div key={it} style={{ fontSize: 20, color: "#5D5A6E", marginBottom: 14 }}>{it}</div>
                  ))}
                </div>
              ))}
              <div style={{ flex: 1, borderRadius: 20, overflow: "hidden", position: "relative", background: "#111" }}>
                <Img src={img("sony-xm5-1")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                <div style={{ position: "absolute", left: 20, bottom: 20, padding: "8px 16px", borderRadius: 999, background: "rgba(15,11,24,0.85)", color: "white", fontSize: 19, fontWeight: 700 }}>New · WH-1000XM5</div>
              </div>
            </div>
          </div>
          {rebuilt > 0 && rebuilt < 1 && <div style={{ position: "absolute", left: 0, right: 0, top: `${rebuilt * 100}%`, height: 5, backgroundImage: FIRE, boxShadow: "0 0 40px #F76D01" }} />}
        </Browser>
      </div>
      <div style={{ position: "absolute", right: 170, top: 132, display: "flex", gap: 12, opacity: chips, transform: `translateY(${(1 - chips) * -16}px)`, fontFamily: FONT }}>
        {["Live preview", "Desktop · Mobile", "Version 4"].map((c) => (
          <span key={c} style={{ padding: "10px 18px", borderRadius: 999, background: "white", boxShadow: "0 10px 30px rgba(40,20,80,0.12)", fontSize: 19, fontWeight: 700, color: P.ink }}>{c}</span>
        ))}
      </div>
      <div style={{ position: "absolute", left: 210, top: 770, width: 640, padding: "20px 26px", borderRadius: 24, background: "white", boxShadow: "0 30px 80px rgba(40,20,80,0.22)", border: "1.5px solid rgba(225,29,72,0.3)", fontFamily: FONT, fontSize: 25, fontWeight: 500, color: P.ink, lineHeight: 1.35, opacity: ramp(frame, CUT1 + 4, CUT1 + 12) * (1 - ramp(frame, AG_T.nav + 4, AG_T.nav + 14)) }}>
        <Typed text="Make it bold and add a mega menu with our categories" start={AG_T.web + 2} cpf={2.4} />
      </div>
    </AbsoluteFill>
  );
};

const BUCKETS = ["Headphones", "Chargers & Cables", "Cameras"];
const ARRIVALS = [
  { img: "airpods-pro-1", name: "AirPods Pro 2", b: 0 },
  { img: "anker-737-1", name: "Anker 737", b: 1 },
  { img: "canon-r50-2", name: "Canon EOS R50", b: 2 },
  { img: "sony-xm5-3", name: "Sony WH-1000XM5", b: 0 },
];

/** Growth Sync: a 24-hour loop; new products land and file themselves into collections. */
const Sync: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sweep = ramp(frame, AG_T.sync, AG_T.sync + 70, (t) => t);
  const R = 170;
  const CXr = 960;
  const CYr = 470;
  const bx = (b: number) => 960 + (b - 1) * 470;
  const BY = 820;
  return (
    <AbsoluteFill>
      <Heading icon={RefreshCw} name="Growth Sync" line="Keeps your store growing, every day" tint="#16A34A" at={CUT2 + 2} />
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <circle cx={CXr} cy={CYr} r={R} fill="white" stroke="#ECE8F2" strokeWidth={22} />
        <circle cx={CXr} cy={CYr} r={R} fill="none" stroke="#16A34A" strokeWidth={22} strokeLinecap="round" strokeDasharray={2 * Math.PI * R} strokeDashoffset={2 * Math.PI * R * (1 - sweep)} transform={`rotate(-90 ${CXr} ${CYr})`} />
        <circle cx={CXr + R * Math.sin(sweep * 2 * Math.PI)} cy={CYr - R * Math.cos(sweep * 2 * Math.PI)} r={18} fill="white" stroke="#16A34A" strokeWidth={6} />
      </svg>
      <div style={{ position: "absolute", left: CXr - 150, top: CYr - 80, width: 300, textAlign: "center", fontFamily: FONT }}>
        <div style={{ fontSize: 100, fontWeight: 900, color: P.ink, letterSpacing: -3, lineHeight: 1 }}>24h</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: "#16A34A", marginTop: 8 }}>Auto · every day</div>
      </div>
      {BUCKETS.map((b, i) => {
        const landed = ARRIVALS.filter((a, k) => a.b === i && frame >= AG_T.sync + 10 + k * 13 + 16).length;
        return (
          <div key={b} style={{ position: "absolute", left: bx(i) - 200, top: BY, width: 400, height: 120, borderRadius: 26, background: "white", boxShadow: "0 24px 60px rgba(40,20,80,0.12)", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px", fontFamily: FONT, border: landed ? "2px solid rgba(22,163,74,0.5)" : "2px solid transparent" }}>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 2, color: "#9A97AA" }}>COLLECTION</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: P.ink }}>{b}</div>
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: landed ? "#16A34A" : "#C9C5D6" }}>+{landed}</div>
          </div>
        );
      })}
      {ARRIVALS.map((a, k) => {
        const at = AG_T.sync + 10 + k * 13;
        if (frame < at) return null;
        const fall = ramp(frame, at, at + 16, EASE_IO);
        const sx = 960 + (k - 1.5) * 260;
        const x = sx + (bx(a.b) - sx) * fall;
        const y = -140 + (BY - 60 + 140) * fall;
        const s = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 200 } });
        const fade = interpolate(frame, [at + 16, at + 24], [1, 0], clamp);
        return (
          <div key={k} style={{ position: "absolute", left: x - 140, top: y, width: 280, height: 96, borderRadius: 22, background: "white", boxShadow: "0 24px 60px rgba(40,20,80,0.2)", display: "flex", alignItems: "center", gap: 14, padding: "0 18px", fontFamily: FONT, opacity: Math.min(s, fade), transform: `scale(${1 - fall * 0.35})`, zIndex: 20 }}>
            <Img src={img(a.img)} style={{ width: 60, height: 60, objectFit: "contain", borderRadius: 12, background: "#F6F5F8" }} />
            <div>
              <div style={{ fontSize: 14, fontWeight: 800, color: "#F76D01", letterSpacing: 1.5 }}>NEW PRODUCT</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: P.ink }}>{a.name}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * 76.8–86.7 s. The three agents, one sentence each, the screen pushing up from one to the
 * next: Store Assistant fixing 36 SEO titles by chat, Website Restructure rebuilding a
 * header with a mega menu, and Growth Sync filing new products into collections every 24h.
 */
export const Agents: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - AG.from, fps, config: { damping: 18, stiffness: 150 } });
  const up1 = ramp(frame, CUT1 - 4, CUT1 + 8, EASE_IO);
  const up2 = ramp(frame, CUT2 - 4, CUT2 + 8, EASE_IO);
  const exit = ramp(frame, AG_T.exit, AG.to, EASE_IN);
  const push = interpolate(frame, [AG.from, AG.to], [1, 1.07]);
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - enter) * 1080}px) scale(${push * (1 - exit * 0.2)})`, opacity: 1 - exit }}>
      <LightSpace>
        {frame < CUT1 + 8 && (
          <AbsoluteFill style={{ transform: `translateY(${-up1 * 1080}px)` }}>
            <Assistant />
          </AbsoluteFill>
        )}
        {frame >= CUT1 - 4 && frame < CUT2 + 8 && (
          <AbsoluteFill style={{ transform: `translateY(${(1 - up1) * 1080 - up2 * 1080}px)` }}>
            <Restructure />
          </AbsoluteFill>
        )}
        {frame >= CUT2 - 4 && (
          <AbsoluteFill style={{ transform: `translateY(${(1 - up2) * 1080}px)` }}>
            <Sync />
          </AbsoluteFill>
        )}
      </LightSpace>
    </AbsoluteFill>
  );
};


