import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowUpRight, Check, Images, Search, Sparkles, Wand2 } from "lucide-react";
import { FIRE, FONT, P } from "../base";
import { DarkSpace } from "../look";
import { AT, W } from "../timeline";
import { Browser, EASE, EASE_IN, EASE_IO, Label, SparkleTitle, Tick, clamp, ramp } from "../ui";

export const VI = { from: AT.vi - 6, to: AT.ge + 4 };

export const VI_T = {
  title: AT.vi + 1,
  titleUp: W("vi", "One") - 12,
  poor: W("vi", "One"),
  photo: W("vi", "photo"),
  search: W("vi", "searches"),
  official: W("vi", "official"),
  picks: W("vi", "picks"),
  cleans: W("vi", "cleans"),
  watermark: W("vi", "watermark"),
  generate: AT.vi2,
  generates: W("vi2", "generates"),
  studio: W("vi2", "studio"),
  lifestyle: W("vi2", "lifestyle"),
  story: AT.vi3,
  long: W("vi3", "long"),
  into: W("vi3", "into"),
  sell: W("vi3", "sell"),
  exit: AT.ge - 10,
};

const img = (name: string) => staticFile(`promo/products/${name}.jpg`);

/** Canon's own product pages, each with its own gallery (real images). */
const PAGES = [
  { url: "canon.co.uk", big: "canon-r50-1", thumbs: ["canon-r50-0", "canon-r50-2"], x: 830, y: 170 },
  { url: "canon.com.au", big: "canon-r50-2", thumbs: ["canon-r50-1", "canon-r50-0"], x: 1330, y: 330 },
  { url: "canon.com", big: "canon-r50-0", thumbs: ["canon-r50-2", "canon-r50-1"], x: 900, y: 590 },
];
const PW = 470;
const PH = 340;

/** The four angles picked, where they sit on the pages and where they land in the gallery. */
const PICKS = [
  { src: "canon-r50-1", label: "Front", from: { x: 830 + 18 + 115, y: 170 + 40 + 54 + 115 }, size: 230, zoom: 1 },
  { src: "canon-r50-2", label: "Side", from: { x: 1330 + 18 + 115, y: 330 + 40 + 54 + 115 }, size: 230, zoom: 1, watermark: true },
  { src: "canon-r50-0", label: "Three-quarter", from: { x: 900 + 18 + 115, y: 590 + 40 + 54 + 115 }, size: 230, zoom: 1 },
  { src: "canon-r50-0", label: "Lens detail", from: { x: 900 + 266 + 43, y: 590 + 40 + 140 + 43 }, size: 86, zoom: 2.3 },
];
const TILE = 300;
const slot = (i: number) => ({ x: 960 + (i - 1.5) * (TILE + 34), y: 560 });

const CanonPage: React.FC<{ page: (typeof PAGES)[number]; at: number }> = ({ page, at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at - 1 || frame > VI_T.generate) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 15, stiffness: 170, mass: 0.8 } });
  const out = ramp(frame, VI_T.cleans - 10, VI_T.cleans + 6);
  const gone = ramp(frame, VI_T.generate - 16, VI_T.generate - 4);
  return (
    <div style={{ position: "absolute", left: page.x, top: page.y, opacity: s * (1 - out * 0.85) * (1 - gone), transform: `translate(${(1 - s) * 260}px, ${(1 - s) * 40}px) scale(${(0.8 + 0.2 * s) * (1 - out * 0.1)}) perspective(1400px) rotateY(${(1 - s) * -25}deg)`, transformOrigin: "0% 50%", zIndex: 10 }}>
      <Browser
        url={page.url}
        width={PW}
        height={PH}
        badge={
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 999, background: "#DCFCE7", color: "#15803D", fontSize: 12, fontWeight: 800, letterSpacing: 0.5 }}>
            <Check size={12} strokeWidth={3.5} /> OFFICIAL
          </span>
        }
      >
        <div style={{ position: "absolute", left: 20, top: 12, fontSize: 22, fontWeight: 900, color: "#CC0000", letterSpacing: -0.5, fontStyle: "italic" }}>Canon</div>
        <div style={{ position: "absolute", right: 20, top: 20, display: "flex", gap: 8 }}>
          {[40, 54, 36].map((w) => (
            <div key={w} style={{ width: w, height: 8, borderRadius: 4, background: "#ECEAF0" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 18, top: 54, width: 230, height: 230, borderRadius: 12, background: "#F6F6F7", overflow: "hidden" }}>
          <Img src={img(page.big)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 8, boxSizing: "border-box" }} />
        </div>
        <div style={{ position: "absolute", left: 266, top: 58, fontSize: 28, fontWeight: 800, color: P.ink }}>EOS R50</div>
        <div style={{ position: "absolute", left: 266, top: 94, fontSize: 15, fontWeight: 500, color: "#77748A" }}>Mirrorless camera · RF-S 18-45</div>
        {page.thumbs.map((t, k) => (
          <div key={t} style={{ position: "absolute", left: 266 + k * 96, top: 140, width: 86, height: 86, borderRadius: 10, background: "#F6F6F7", overflow: "hidden", border: "1px solid #ECEAF0" }}>
            <Img src={img(t)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 4, boxSizing: "border-box" }} />
          </div>
        ))}
        <div style={{ position: "absolute", left: 266, top: 246, width: 180, height: 36, borderRadius: 9, background: "#CC0000" }} />
      </Browser>
    </div>
  );
};

/** One photo, as suppliers actually send it: tiny, soft and stamped with a watermark. */
const PoorPhoto: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < VI_T.poor - 1) return null;
  const s = spring({ frame: frame - VI_T.poor, fps, config: { damping: 13, stiffness: 200, mass: 0.7 } });
  const toSide = ramp(frame, VI_T.search - 6, VI_T.search + 14, EASE_IO);
  const gone = ramp(frame, VI_T.cleans - 14, VI_T.cleans);
  if (gone >= 1) return null;
  const size = 440;
  return (
    <div
      style={{
        position: "absolute",
        left: 960 - size / 2 - toSide * 670,
        top: 300 + toSide * 40,
        width: size,
        transform: `scale(${(0.5 + 0.5 * s) * (1 - toSide * 0.3)})`,
        opacity: s * (1 - gone),
        zIndex: 12,
        fontFamily: FONT,
      }}
    >
      <div style={{ position: "relative", width: size, height: size, borderRadius: 26, overflow: "hidden", background: "#DCDAD8", boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 72, height: 72, transform: `scale(${size / 72})`, transformOrigin: "0 0" }}>
          <Img src={img("canon-r50-0")} style={{ width: 72, height: 72, objectFit: "cover", imageRendering: "pixelated", filter: "saturate(0.55) contrast(0.82) brightness(1.06)" }} />
        </div>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "40px 30px", transform: "rotate(-24deg) scale(1.4)" }}>
          {Array.from({ length: 9 }, (_, i) => (
            <span key={i} style={{ fontSize: 30, fontWeight: 800, color: "rgba(255,255,255,0.55)", letterSpacing: 2 }}>© SUPPLIER</span>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 20, display: "flex", justifyContent: "center" }}>
        <span style={{ padding: "10px 22px", borderRadius: 999, background: "rgba(196,0,0,0.18)", border: "1.5px solid rgba(255,90,90,0.6)", color: "#FFB4B4", fontSize: 24, fontWeight: 700, opacity: ramp(frame, VI_T.photo, VI_T.photo + 8) }}>
          1 image · low-res · watermarked
        </span>
      </div>
    </div>
  );
};

/** Dotted search beams from the photo to each official page. */
const SearchBeams: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < VI_T.search || frame > VI_T.picks + 10) return null;
  const out = 1 - ramp(frame, VI_T.picks - 6, VI_T.picks + 6);
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 9, opacity: out }}>
      {PAGES.map((p, i) => {
        const d = ramp(frame, VI_T.official + i * 6 - 6, VI_T.official + i * 6 + 8);
        return <line key={p.url} x1={430} y1={530} x2={p.x + 10} y2={p.y + PH / 2} stroke="#F76D01" strokeWidth={3} strokeDasharray="4 10" opacity={d} strokeDashoffset={-frame * 2} />;
      })}
      <circle cx={430} cy={530} r={10} fill="#F76D01" />
    </svg>
  );
};

/** Each picked angle: a bracket locks on, then the image flies to its gallery slot. */
const Pick: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = PICKS[i];
  const at = VI_T.picks + i * 7;
  if (frame < at - 1 || frame > VI_T.generate + 14) return null;
  const lock = spring({ frame: frame - at, fps, config: { damping: 12, stiffness: 300, mass: 0.5 } });
  const fly = ramp(frame, at + 8, at + 24, EASE_IO);
  const to = slot(i);
  const x = p.from.x + (to.x - p.from.x) * fly;
  const y = p.from.y + (to.y - p.from.y) * fly;
  const size = p.size + (TILE - p.size) * fly;
  const clean = p.watermark ? ramp(frame, VI_T.cleans, VI_T.watermark + 4, EASE_IO) : 1;
  const cleanS = p.watermark ? spring({ frame: frame - VI_T.watermark - 2, fps, config: { damping: 12, stiffness: 260 } }) : 0;
  const leave = ramp(frame, VI_T.generate - 2, VI_T.generate + 12, EASE_IN);
  return (
    <div style={{ position: "absolute", left: x - size / 2, top: y - size / 2 - leave * 700, width: size, height: size, zIndex: 30 + i, opacity: 1 - leave }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 18 * (size / TILE) + 6, overflow: "hidden", background: "white", boxShadow: fly > 0.05 ? "0 30px 70px rgba(0,0,0,0.5)" : "none", opacity: fly > 0 ? 1 : 0 }}>
        <Img src={img(p.src)} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 12 * (size / TILE), boxSizing: "border-box", transform: `scale(${p.zoom})`, transformOrigin: "42% 58%" }} />
        {p.watermark && clean < 1 && (
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${clean * 100}%)`, display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "26px 18px", transform: "rotate(-24deg) scale(1.3)" }}>
            {Array.from({ length: 6 }, (_, k) => (
              <span key={k} style={{ fontFamily: FONT, fontSize: 22, fontWeight: 800, color: "rgba(30,30,40,0.35)" }}>© stock-photos</span>
            ))}
          </div>
        )}
        {p.watermark && clean > 0 && clean < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${clean * 100}%`, width: 6, background: FIRE, boxShadow: "0 0 30px #F76D01" }} />}
      </div>
      <div style={{ position: "absolute", inset: -10, border: "4px solid #F76D01", borderRadius: 22, opacity: lock * (1 - fly), transform: `scale(${1.25 - 0.25 * lock})` }} />
      {fly >= 1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: size + 16, textAlign: "center", fontFamily: FONT, fontSize: 24, fontWeight: 700, color: "white" }}>{p.label}</div>
      )}
      {cleanS > 0 && (
        <div style={{ position: "absolute", left: "50%", top: -58, transform: `translateX(-50%) scale(${cleanS})`, display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: "#16A34A", color: "white", fontFamily: FONT, fontSize: 19, fontWeight: 800, whiteSpace: "nowrap", boxShadow: "0 10px 26px rgba(22,163,74,0.5)" }}>
          <Check size={18} strokeWidth={3.5} /> Watermark removed
        </div>
      )}
    </div>
  );
};

/** Scraping ⇄ Generate mode switch. */
const ModeSwitch: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = VI_T.picks + 30;
  if (frame < at || frame > VI_T.story + 6) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 16, stiffness: 200 } });
  const gen = ramp(frame, VI_T.generate - 2, VI_T.generate + 8, EASE_IO);
  const out = 1 - ramp(frame, VI_T.story - 8, VI_T.story + 4);
  const W2 = 250;
  return (
    <div style={{ position: "absolute", left: 960 - W2, top: 200, width: W2 * 2, height: 70, borderRadius: 999, background: "rgba(255,255,255,0.07)", border: "1.5px solid rgba(255,255,255,0.16)", zIndex: 40, opacity: s * out, transform: `translateY(${(1 - s) * -30}px)`, fontFamily: FONT }}>
      <div style={{ position: "absolute", top: 6, left: 6 + gen * W2, width: W2 - 12, height: 58, borderRadius: 999, backgroundImage: FIRE, boxShadow: "0 10px 30px rgba(247,109,1,0.45)" }} />
      {[
        { t: "Scraping mode", icon: Search },
        { t: "Generate mode", icon: Wand2 },
      ].map((m, k) => {
        const Icon = m.icon;
        return (
          <div key={m.t} style={{ position: "absolute", left: k * W2, top: 0, width: W2, height: 70, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, color: "white", fontSize: 24, fontWeight: 700, opacity: k === 0 ? 1 - gen * 0.45 : 0.55 + gen * 0.45 }}>
            <Icon size={22} color="white" /> {m.t}
          </div>
        );
      })}
    </div>
  );
};

const GENERATED = ["mx-master-3", "mx-master-2", "mx-master-1", "dualsense-1", "mx-master-4", "dualsense-2", "dualsense-3", "dualsense-4"];

/** Generate mode: a plain product photo becomes real AI studio and lifestyle shots. */
const Generate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < VI_T.generates - 2 || frame > VI_T.story + 10) return null;
  const s = spring({ frame: frame - VI_T.generates, fps, config: { damping: 15, stiffness: 180 } });
  const studio = ramp(frame, VI_T.studio - 2, VI_T.studio + 12, EASE_IO);
  const life = ramp(frame, VI_T.lifestyle - 2, VI_T.lifestyle + 12, EASE_IO);
  const spin = ramp(frame, VI_T.lifestyle + 10, VI_T.story, EASE_IO);
  const out = 1 - ramp(frame, VI_T.story - 4, VI_T.story + 8);
  const N = GENERATED.length;
  const R = 720;
  return (
    <AbsoluteFill style={{ perspective: 2200, opacity: out, zIndex: 50 }}>
      {spin > 0 &&
        GENERATED.map((g, i) => {
          const a = ((i / N) * 360 + frame * 1.1) * (Math.PI / 180);
          const z = Math.cos(a);
          const x = Math.sin(a) * R * spin;
          return (
            <div key={g} style={{ position: "absolute", left: 960 - 190 + x, top: 380, width: 380, height: 380, borderRadius: 26, overflow: "hidden", opacity: spin * (0.35 + 0.65 * (z + 1) / 2), transform: `translateZ(${(z - 1) * 520 * spin}px) rotateY(${(Math.atan2(Math.sin(a), Math.cos(a)) * 180) / Math.PI * 0.4}deg)`, zIndex: Math.round(z * 100) + 100, boxShadow: "0 30px 80px rgba(0,0,0,0.55)" }}>
              <Img src={img(g)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
          );
        })}
      {spin < 1 && (
        <div style={{ position: "absolute", left: 960 - 330, top: 290, width: 660, height: 660, borderRadius: 34, overflow: "hidden", background: "white", boxShadow: "0 50px 120px rgba(0,0,0,0.6)", transform: `scale(${(0.7 + 0.3 * s) * (1 - spin * 0.4)})`, opacity: s * (1 - spin), zIndex: 300 }}>
          <Img src={img("mx-master-0")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain", padding: 60, boxSizing: "border-box" }} />
          <div style={{ position: "absolute", inset: 0, clipPath: `circle(${studio * 75}% at 50% 55%)` }}>
            <Img src={img("mx-master-3")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - life) * 100}% 0 0)` }}>
            <Img src={img("mx-master-2")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          {life > 0 && life < 1 && <div style={{ position: "absolute", top: 0, bottom: 0, left: `${life * 100}%`, width: 6, background: FIRE, boxShadow: "0 0 30px #F76D01" }} />}
          <div style={{ position: "absolute", left: 22, top: 22, padding: "8px 16px", borderRadius: 999, background: "rgba(12,8,22,0.78)", color: "white", fontFamily: FONT, fontSize: 20, fontWeight: 700 }}>
            {life > 0.5 ? "Lifestyle · AI" : studio > 0.5 ? "Studio · AI" : "Original photo"}
          </div>
        </div>
      )}
      {spin > 0.3 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, display: "flex", justifyContent: "center", zIndex: 400, opacity: ramp(frame, VI_T.lifestyle + 14, VI_T.lifestyle + 24) }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 28px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.18)", color: "white", fontFamily: FONT, fontSize: 26, fontWeight: 700 }}>
            <Sparkles size={24} color="#FDBA74" /> Real AI output · studio & lifestyle, on brand
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const LONG =
  "The MX Master 3S is a wireless performance mouse with an 8000 DPI optical sensor that tracks on almost any surface including glass, quiet click buttons, an electromagnetic MagSpeed scroll wheel, USB-C quick charging, Bluetooth and Logi Bolt connectivity, customisable buttons through Logi Options+, an ergonomic sculpted shape with thumb rest, compatibility with Windows, macOS, Linux, ChromeOS, iPadOS and Android, and up to 70 days of battery on a full charge. Easy-Switch lets you pair up to three devices and move between them with the touch of a button.";

/** The Visualizer: a wall of text becomes a visual story, wiped across like a before/after. */
const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < VI_T.story - 4) return null;
  const s = spring({ frame: frame - VI_T.story, fps, config: { damping: 17, stiffness: 150 } });
  const wipe = ramp(frame, VI_T.into - 10, VI_T.into + 26, EASE_IO);
  const scroll = interpolate(frame, [VI_T.into + 26, VI.to], [0, -150], clamp);
  const sellS = spring({ frame: frame - VI_T.sell, fps, config: { damping: 12, stiffness: 230 } });
  const exit = ramp(frame, VI_T.exit, VI.to, EASE_IN);
  const BW = 1480;
  const BH = 790;
  const FEATURES = [
    { src: "mx-master-1", t: "8K DPI, even on glass" },
    { src: "mx-master-3", t: "Quiet clicks, 90% less noise" },
    { src: "mx-master-4", t: "70 days on one charge" },
  ];
  return (
    <div style={{ position: "absolute", left: 960 - BW / 2, top: 205, zIndex: 50, opacity: s * (1 - exit), transform: `translateY(${(1 - s) * 140}px) scale(${(0.9 + 0.1 * s) * (1 - exit * 0.3)})` }}>
      <Browser url="yourstore.com/products/mx-master-3s" width={BW} height={BH}>
        {/* Before: the product page as most stores have it. */}
        <div style={{ position: "absolute", inset: 0, padding: 46, display: "flex", gap: 44, background: "white" }}>
          <div style={{ width: 420, height: 420, borderRadius: 18, background: "#F6F5F8", flexShrink: 0, overflow: "hidden" }}>
            <Img src={img("mx-master-0")} style={{ width: "100%", height: "100%", objectFit: "contain", padding: 30, boxSizing: "border-box" }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 40, fontWeight: 800, color: P.ink }}>Logitech MX Master 3S</div>
            <div style={{ fontSize: 30, fontWeight: 700, color: P.ink, marginTop: 8 }}>$99.00</div>
            <div style={{ marginTop: 22, fontSize: 19, lineHeight: 1.55, color: "#8A8798" }}>{LONG}</div>
          </div>
          <div style={{ position: "absolute", left: 46, bottom: 30, padding: "8px 18px", borderRadius: 999, background: "#F1EEF6", fontSize: 18, fontWeight: 800, letterSpacing: 2, color: "#8A8798" }}>BEFORE · LONG DESCRIPTION</div>
        </div>
        {/* After: the same product told as a visual story. */}
        <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(1 - wipe) * 100}%)`, background: "#0E0B16", overflow: "hidden" }}>
          <div style={{ transform: `translateY(${scroll}px)` }}>
            <div style={{ position: "relative", height: 520 }}>
              <Img src={img("mx-master-2")} style={{ position: "absolute", right: 0, top: 0, width: 900, height: 520, objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg, #0E0B16 38%, rgba(14,11,22,0) 72%)" }} />
              <div style={{ position: "absolute", left: 64, top: 110, width: 640 }}>
                <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 5, color: "#FDBA74" }}>MX MASTER 3S</div>
                <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: -2, lineHeight: 1.02, color: "white", marginTop: 14 }}>Precision that disappears in your hand.</div>
                <div style={{ fontSize: 24, color: "rgba(255,255,255,0.72)", marginTop: 18, lineHeight: 1.4 }}>Sculpted for a natural grip. Built for every surface.</div>
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 26, padding: "34px 54px" }}>
              {FEATURES.map((f) => (
                <div key={f.t} style={{ borderRadius: 22, overflow: "hidden", background: "#191426" }}>
                  <Img src={img(f.src)} style={{ width: "100%", height: 230, objectFit: "cover", display: "block" }} />
                  <div style={{ padding: "18px 22px", fontSize: 25, fontWeight: 700, color: "white" }}>{f.t}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", right: 46, bottom: 30, padding: "8px 18px", borderRadius: 999, backgroundImage: FIRE, fontSize: 18, fontWeight: 800, letterSpacing: 2, color: "white" }}>AFTER · VISUAL STORYTELLING</div>
        </div>
        {wipe > 0 && wipe < 1 && (
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${(1 - wipe) * 100}%`, width: 5, background: FIRE, boxShadow: "0 0 40px #F76D01" }}>
            <div style={{ position: "absolute", top: "50%", left: -26, width: 56, height: 56, marginTop: -28, borderRadius: "50%", background: "white", boxShadow: "0 10px 30px rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: P.ink }}>↔</div>
          </div>
        )}
      </Browser>
      {sellS > 0 && (
        <div style={{ position: "absolute", right: -40, bottom: -50, padding: "22px 28px", borderRadius: 26, background: "linear-gradient(150deg, #0B2A1A 0%, #064E2B 100%)", border: "2px solid #22C55E", boxShadow: "0 30px 70px rgba(0,0,0,0.55), 0 0 50px rgba(34,197,94,0.35)", transform: `scale(${0.6 + 0.4 * sellS})`, transformOrigin: "100% 100%", fontFamily: FONT, display: "flex", alignItems: "center", gap: 20 }}>
          <svg width={150} height={70}>
            <polyline points="0,62 30,54 55,58 80,40 105,34 130,16 150,6" fill="none" stroke="#4ADE80" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, sellS)} />
          </svg>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: 3, color: "#86EFAC" }}>CONVERSION</div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 40, fontWeight: 900, color: "white" }}>
              Boosted <ArrowUpRight size={36} color="#4ADE80" strokeWidth={3} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 43.7–60.7 s. Visual Intelligence as a story: one poor, watermarked photo; the agent
 * searches the brand's official pages, locks onto every angle, pulls them into a clean
 * gallery and wipes the watermark. Then Generate mode turns a plain photo into real AI
 * studio and lifestyle shots, and the Visualizer turns a wall of text into a visual story.
 */
export const Visual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - VI.from, fps, config: { damping: 18, stiffness: 140 } });
  const titleUp = ramp(frame, VI_T.titleUp, VI_T.titleUp + 14, EASE_IO);
  const push = interpolate(frame, [VI.from, VI.to], [1, 1.08]);
  const galleryChip = frame >= VI_T.watermark + 8 && frame < VI_T.generate;
  return (
    <AbsoluteFill style={{ transform: `translateX(${(1 - enter) * 1920}px)` }}>
      <DarkSpace horizon={1065} glow={0.85}>
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 400 - titleUp * 360, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${1 - titleUp * 0.55})`, zIndex: 60 }}>
            <Label style={{ marginBottom: 14, opacity: ramp(frame, VI_T.title, VI_T.title + 10) }} color="#FDBA74">
              Engine 02
            </Label>
            <SparkleTitle text="Visual Intelligence" at={VI_T.title} size={124} dur={18} />
          </div>
          <PoorPhoto />
          <SearchBeams />
          {PAGES.map((p, i) => (
            <CanonPage key={p.url} page={p} at={VI_T.official + i * 6} />
          ))}
          {PICKS.map((_, i) => (
            <Pick key={i} i={i} />
          ))}
          {galleryChip && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", justifyContent: "center", zIndex: 45 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 28px", borderRadius: 999, background: "rgba(255,255,255,0.08)", border: "1.5px solid rgba(255,255,255,0.18)", color: "white", fontFamily: FONT, fontSize: 26, fontWeight: 700, opacity: ramp(frame, VI_T.watermark + 8, VI_T.watermark + 16) }}>
                <Images size={24} color="#FDBA74" /> 4 angles · official sources · clean gallery <Tick size={26} />
              </div>
            </div>
          )}
          <ModeSwitch />
          <Generate />
          <Story />
        </AbsoluteFill>
      </DarkSpace>
    </AbsoluteFill>
  );
};

