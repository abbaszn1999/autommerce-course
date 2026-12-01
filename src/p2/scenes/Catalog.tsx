import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { FileSpreadsheet, Link2, Plus, Sparkles, TrendingUp } from "lucide-react";
import { C, GRAD, IN, INOUT, MONO, mix, seg, spr } from "../base";
import { AgentTag, AppBar, Box, Cursor, Glass, Panel, Rise, Shot, Tick, Tilt, Words } from "../kit";
import { S, SAID, WD } from "../timeline";
import viz from "../../../public/p2/viz/layout.json";

// ─── 1. Enrichment: any supplier file, any column ───────────────────────────

const ROWS = [
  { sku: "ST-G3-42", raw: "RUN SHOE G3 WHT/ORG 42", title: "Stride Glide 3 Running Shoe, White / Orange", desc: "Lightweight daily trainer", cat: "Shoes › Running", best: "Daily training", hue: 0 },
  { sku: "ST-G3-43", raw: "RUN SHOE G3 WHT/BLU 43", title: "Stride Glide 3 Running Shoe, White / Blue", desc: "Lightweight daily trainer", cat: "Shoes › Running", best: "Daily training", hue: 190 },
  { sku: "ST-TX-41", raw: "TRAIL X2 WHT/GRN 41", title: "Stride Trail X2 Trail Shoe, White / Green", desc: "Grips wet, rocky ground", cat: "Shoes › Trail", best: "Trail runs", hue: 95 },
  { sku: "ST-T5-40", raw: "TEMPO 5 WHT/RED 40", title: "Stride Tempo 5 Racing Shoe, White / Red", desc: "Firm, fast ride for race day", cat: "Shoes › Racing", best: "Race day", hue: -28 },
  { sku: "ST-CS-44", raw: "CLDSTEP WHT/PNK 44", title: "Stride Cloudstep Walking Shoe, White / Pink", desc: "Soft, wide, all-day comfort", cat: "Shoes › Walking", best: "All-day walking", hue: 300 },
  { sku: "ST-RP-42", raw: "RACER PRO WHT/YLW 42", title: "Stride Racer Pro Carbon Shoe, White / Yellow", desc: "Carbon plate, rocker shape", cat: "Shoes › Racing", best: "Marathons", hue: 28 },
  { sku: "ST-KG-35", raw: "KIDS G3 WHT/TEAL 35", title: "Stride Kids Glide 3, White / Teal", desc: "The Glide 3, sized for kids", cat: "Kids › Running", best: "Young runners", hue: 150 },
] as const;
const W_IMG = 92;
const W_SKU = 128;
const W_RAW = 250;
const W_TITLE = 392;
const W_CAT = 176;
const W_SRC = 132;
const W_NEW = 236;
const HEAD = [
  { label: "Image", w: W_IMG },
  { label: "SKU", w: W_SKU },
  { label: "Supplier title", w: W_RAW },
  { label: "Product title", w: W_TITLE },
  { label: "Description", w: 0 },
  { label: "Category", w: W_CAT },
  { label: "Sources", w: W_SRC },
] as const;
const TOOLS = ["Enrichment", "Categorize", "Source Finder", "Image Finder", "Gallery", "Visualizer"];
const ROW_H = 84;
const ASK = "Best for: who is each shoe made for?";

const Enrich: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.enrich;
  const file = WD("c1", "takes");
  const go = WD("c1", "enriches") - 4;
  const rowAt = (r: number) => go + 4 + r * 4;
  const doneAt = rowAt(ROWS.length - 1) + 12;
  const done = ROWS.reduce((n, _, r) => n + seg(f, rowAt(r), rowAt(r) + 12, (t) => t), 0);
  const pct = Math.round((done / ROWS.length) * 100);
  // The second beat: ask for a column that was never in the file.
  const need = WD("c1b", "Need");
  const just = WD("c1b", "Just");
  const run = WD("c1b", "ask") + 9;
  const said = WD("c1b", "done");
  const typed = Math.round(ASK.length * seg(f, need + 5, just + 6, (t) => t));
  const pop = spr(f, need - 1, { damping: 20, stiffness: 230 }) * (1 - seg(f, run + 1, run + 7, IN));
  const newAt = (r: number) => run + 3 + r * 2;
  const added = f >= run;

  const cam = seg(f, from, to, (t) => t);
  const drop = spr(f, file, { damping: 20, stiffness: 150 });
  // Push in on the cells while they fill, pull back, then move over to the new column.
  const zoom = seg(f, go - 8, go + 12, INOUT) * (1 - seg(f, doneAt - 8, doneAt + 10, INOUT));
  const zoom2 = seg(f, need - 8, need + 8, INOUT);
  const scanY = mix(seg(f, go, doneAt - 6, (t) => t), 0, ROWS.length * ROW_H);
  const scanOn = seg(f, go, go + 5) * (1 - seg(f, doneAt - 10, doneAt));

  const cell = (at: number, filled: React.ReactNode, w: number | undefined, tint = "255,160,73") => {
    const p = seg(f, at, at + 9);
    const flash = seg(f, at, at + 3) * (1 - seg(f, at + 3, at + 20));
    return (
      <div style={{ width: w, flex: w ? undefined : 1, minWidth: 0, height: "100%", display: "flex", alignItems: "center", padding: "0 14px", boxSizing: "border-box", background: `rgba(${tint},${flash * 0.28})` }}>
        {p <= 0 ? (
          <span style={{ height: 14, width: "70%", borderRadius: 7, background: "#EEEAF4" }} />
        ) : (
          <span style={{ opacity: p, transform: `translateY(${(1 - p) * 8}px)`, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{filled}</span>
        )}
      </div>
    );
  };

  return (
    <Shot from={from} to={to} enter="slide">
      <AgentTag f={f} at={from + 3} n="01" name="Catalog Intelligence" color={C.cat} />
      <Box x={110} y={138}>
        <Words f={f} text="Catalog Intelligence" at={[WD("c1", "Catalog") - 2, WD("c1", "Intelligence") - 4]} size={84} out={WD("c1", "any") - 8} />
      </Box>
      <Box x={110} y={138}>
        <Words f={f} text="Any supplier file. Any column." at={[WD("c1", "any"), WD("c1", "supplier"), WD("c1", "file"), WD("c1", "any", 1), WD("c1", "column")]} size={84} hi={["Any", "column."]} out={need - 7} />
      </Box>
      <Box x={110} y={138}>
        <Words f={f} text="Just ask. It's done." at={[just, WD("c1b", "ask"), WD("c1b", "It's"), said]} size={84} hi={["done."]} />
      </Box>

      <Tilt rx={mix(cam, 8, 3.5) * (1 - zoom * 0.6)} s={mix(cam, 0.985, 1.02) * (1 + zoom * 0.2 + zoom2 * 0.16)} y={mix(cam, 16, -4) - zoom * 40 + zoom2 * 16} x={-zoom * 150 - zoom2 * 250} origin="50% 30%">
        <Panel x={110} y={282} w={1700} h={860}>
          <AppBar section="Catalog Intelligence" color={C.cat} />
          <div style={{ height: 70, display: "flex", alignItems: "center", gap: 8, padding: "0 22px", borderBottom: `1px solid ${C.line}` }}>
            {TOOLS.map((t, i) => (
              <span key={t} style={{ fontSize: 21, fontWeight: 600, padding: "9px 16px", borderRadius: 10, color: i === 0 ? "#FFFFFF" : C.sub, background: i === 0 ? C.violet : "transparent" }}>
                {t}
              </span>
            ))}
            <span style={{ flex: 1 }} />
            <span style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 21, fontWeight: 600, color: C.text, padding: "8px 16px", borderRadius: 10, background: C.soft, border: `1px solid ${C.line}`, opacity: Math.min(1, drop * 1.4), transform: `translate(${(1 - drop) * 120}px, ${(1 - drop) * -150}px) rotate(${(1 - drop) * 10}deg) scale(${mix(Math.min(1, drop), 1.5, 1)})` }}>
              <FileSpreadsheet size={24} color={C.ok} />
              supplier_pricelist.xlsx
            </span>
            <span style={{ width: 280, display: "flex", alignItems: "center", gap: 14, marginLeft: 12 }}>
              <span style={{ flex: 1, height: 10, borderRadius: 5, background: "#EEEAF4", overflow: "hidden" }}>
                <span style={{ display: "block", height: "100%", width: `${pct}%`, borderRadius: 5, background: pct >= 100 ? C.ok : GRAD }} />
              </span>
              <span style={{ fontFamily: MONO, fontSize: 21, fontWeight: 600, width: 62, textAlign: "right", color: pct >= 100 ? C.ok : C.text }}>{pct}%</span>
            </span>
          </div>
          <div style={{ height: 50, display: "flex", alignItems: "center", background: C.soft, borderBottom: `1px solid ${C.line}`, fontFamily: MONO, fontSize: 17, letterSpacing: "0.1em", textTransform: "uppercase", color: C.sub }}>
            {HEAD.map((c) => (
              <span key={c.label} style={{ width: c.w || undefined, flex: c.w ? undefined : 1, padding: "0 14px", boxSizing: "border-box" }}>
                {c.label}
              </span>
            ))}
            <span style={{ width: W_NEW, height: "100%", boxSizing: "border-box", padding: "0 14px", display: "flex", alignItems: "center", gap: 8, color: added ? C.violet : f >= need - 2 ? C.violet : C.dim, background: added ? "#F1EAFE" : f >= need - 2 ? "#F6F0FF" : undefined, borderLeft: `1.5px ${added ? "solid" : "dashed"} ${added || f >= need - 2 ? "#C9B2F2" : C.line}`, fontWeight: added ? 600 : 400 }}>
              {added ? <Sparkles size={18} /> : <Plus size={18} />}
              {added ? "Best for" : "Add column"}
            </span>
          </div>
          <div style={{ position: "relative" }}>
            {ROWS.map((row, r) => (
              <div key={row.sku} style={{ height: ROW_H, display: "flex", alignItems: "center", borderBottom: `1px solid ${C.line}`, fontSize: 20, color: C.text }}>
                <div style={{ width: W_IMG, padding: "0 14px", boxSizing: "border-box" }}>
                  <div style={{ width: 62, height: 62, borderRadius: 12, overflow: "hidden", background: "#EEEAF4", border: `1px solid ${C.line}` }}>
                    <Img src={staticFile("p2/gen/viz-slot-2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `hue-rotate(${row.hue}deg)`, opacity: seg(f, rowAt(r), rowAt(r) + 8), transform: `scale(${mix(seg(f, rowAt(r), rowAt(r) + 12), 1.6, 1.25)})` }} />
                  </div>
                </div>
                <div style={{ width: W_SKU, padding: "0 14px", boxSizing: "border-box", fontFamily: MONO, fontSize: 18, color: C.sub }}>{row.sku}</div>
                <div style={{ width: W_RAW, padding: "0 14px", boxSizing: "border-box", fontFamily: MONO, fontSize: 17, color: C.dim, whiteSpace: "nowrap", overflow: "hidden" }}>{row.raw}</div>
                {cell(rowAt(r) + 1, <b style={{ fontWeight: 600 }}>{row.title}</b>, W_TITLE)}
                {cell(rowAt(r) + 2, <span style={{ color: C.sub }}>{row.desc}</span>, undefined)}
                {cell(rowAt(r) + 3, <span style={{ padding: "6px 11px", borderRadius: 8, background: "#F1EAFE", color: C.violet, fontWeight: 600, fontSize: 18 }}>{row.cat}</span>, W_CAT)}
                {cell(
                  rowAt(r) + 4,
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: C.ok, fontWeight: 600, fontSize: 18 }}>
                    <Link2 size={18} />3 sources
                  </span>,
                  W_SRC,
                )}
                <div style={{ width: W_NEW, height: "100%", boxSizing: "border-box", borderLeft: `1.5px ${added ? "solid" : "dashed"} ${added ? "#E1D3F8" : C.line}`, background: added ? "rgba(178,134,236,0.07)" : undefined }}>
                  {added ? cell(newAt(r), <b style={{ fontWeight: 600, color: C.violet }}>{row.best}</b>, W_NEW, "178,134,236") : null}
                </div>
              </div>
            ))}
            <div style={{ position: "absolute", left: 0, right: 0, top: scanY - 60, height: 64, opacity: scanOn, background: "linear-gradient(180deg, transparent 0%, rgba(247,109,1,0.14) 70%, rgba(247,109,1,0.5) 100%)", borderBottom: `2px solid ${C.orange}` }} />
          </div>

          {/* Ask for a column in plain words. */}
          <div style={{ position: "absolute", right: 22, top: 192, width: 520, borderRadius: 20, background: "#FFFFFF", boxShadow: "0 0 0 1.5px #D9C8F7, 0 30px 70px -20px rgba(40,16,90,0.55)", padding: "20px 22px 20px", opacity: Math.min(1, pop * 1.5), transform: `translateY(${(1 - pop) * -14}px) scale(${mix(Math.min(1, pop), 0.9, 1)})`, transformOrigin: "80% 0%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 24, fontWeight: 700, letterSpacing: "-0.02em" }}>
              <span style={{ width: 36, height: 36, borderRadius: 10, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Sparkles size={20} color="#FFFFFF" />
              </span>
              Need a new column?
            </div>
            <div style={{ marginTop: 14, height: 64, borderRadius: 14, border: `2px solid ${C.violet}`, display: "flex", alignItems: "center", padding: "0 18px", fontSize: 23, fontWeight: 550, whiteSpace: "nowrap", overflow: "hidden" }}>
              {ASK.slice(0, typed)}
              <span style={{ width: 2.5, height: 30, background: C.violet, marginLeft: 2, opacity: Math.floor(f / 8) % 2 ? 0.2 : 1 }} />
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 14 }}>
              <span style={{ fontFamily: MONO, fontSize: 17, color: C.dim }}>Any column · your instructions</span>
              <span style={{ flex: 1 }} />
              <span style={{ fontSize: 22, fontWeight: 650, color: "#FFFFFF", padding: "11px 24px", borderRadius: 12, background: `linear-gradient(180deg,#6A35D0,${C.violet})`, transform: `scale(${1 - seg(f, run - 3, run, (t) => t) * 0.07})` }}>Enrich</span>
            </div>
          </div>
        </Panel>
        <Cursor
          f={f}
          pts={[
            { f: need - 14, x: 1420, y: 700 },
            { f: need - 2, x: 1690, y: 446, click: true },
            { f: just + 4, x: 1640, y: 600 },
            { f: run - 3, x: 1742, y: 660 },
            { f: run, x: 1742, y: 660, click: true },
          ]}
          to={to}
        />
      </Tilt>

      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 72%, rgba(9,5,15,0.92) 96%)", opacity: seg(f, doneAt - 6, doneAt + 8) }} />
      <Box x={0} y={916} w={1920} style={{ display: "flex", justifyContent: "center", gap: 18 }}>
        <Rise f={f} at={doneAt} dy={30} spring>
          <Glass h={88} r={44} style={{ display: "flex", alignItems: "center", gap: 16, padding: "0 32px 0 28px", background: "rgba(20,12,34,0.92)" }}>
            <span style={{ fontSize: 48, fontWeight: 750, letterSpacing: "-0.04em", background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>100%</span>
            <span style={{ fontSize: 31, fontWeight: 600, letterSpacing: "-0.02em" }}>data accuracy</span>
          </Glass>
        </Rise>
        <Rise f={f} at={doneAt + 4} dy={30} spring>
          <Glass h={88} r={44} style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 32px 0 24px", background: "rgba(20,12,34,0.92)" }}>
            <Tick f={f} at={doneAt + 6} size={38} color={C.ok} />
            <span style={{ fontSize: 31, fontWeight: 600, letterSpacing: "-0.02em" }}>Every cell sourced</span>
          </Glass>
        </Rise>
        <Rise f={f} at={said - 2} dy={30} spring>
          <Glass h={88} r={44} style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 32px 0 24px", background: "rgba(20,12,34,0.92)" }}>
            <Tick f={f} at={said} size={38} color={C.vera} />
            <span style={{ fontSize: 31, fontWeight: 600, letterSpacing: "-0.02em" }}>Any column, on instruction</span>
          </Glass>
        </Rise>
      </Box>
    </Shot>
  );
};

// ─── 2. Products Gallery: a finished gallery for every SKU ──────────────────

const TILES = [
  { src: "gal-hero.jpg", x: 20, y: 78, w: 480, h: 320, label: "Hero" },
  { src: "gal-run.jpg", x: 512, y: 78, w: 300, h: 566, label: "Lifestyle" },
  { src: "gal-burst.jpg", x: 824, y: 78, w: 336, h: 224, label: "Campaign" },
  { src: "gal-detail.jpg", x: 20, y: 410, w: 234, h: 234, label: "Detail" },
  { src: "gal-flat.jpg", x: 266, y: 410, w: 234, h: 234, label: "Flat lay" },
  { src: "gal-sole.jpg", x: 824, y: 314, w: 336, h: 330, label: "Feature" },
] as const;

const Gallery: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.gallery;
  const cam = seg(f, from, to, (t) => t);
  const tileAt = (i: number) => WD("c2", "builds") - 4 + i * 4;
  const ready = WD("c2", "ready");
  const every = WD("c2", "every");
  const beam = seg(f, from + 4, tileAt(0) + 4, INOUT);
  const sweep = seg(f, ready - 2, ready + 22, (t) => t);
  const skus = Math.round(mix(seg(f, every - 4, every + 20), 1, 248));

  return (
    <Shot from={from} to={to}>
      <AgentTag f={f} at={from + 2} n="01" name="Products Gallery" color={C.cat} />
      <Box x={110} y={138}>
        <Words f={f} text="A stunning gallery. For every SKU." at={[WD("c2", "a"), WD("c2", "stunning"), WD("c2", "gallery"), WD("c2", "for"), every, WD("c2", "SKU")]} size={84} hi={["stunning", "every", "SKU."]} />
      </Box>

      <Rise f={f} at={from + 2} dy={40} style={{ position: "absolute", left: 110, top: 420 }}>
        <div style={{ width: 300, borderRadius: 22, background: "#1A1226", padding: 14, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12), 0 30px 60px -24px rgba(0,0,0,0.8)", transform: "rotate(-3deg)" }}>
          <Img src={staticFile("p2/shoe-supplier.jpg")} style={{ width: 272, height: 216, objectFit: "cover", objectPosition: "50% 62%", borderRadius: 12, filter: "grayscale(0.6) brightness(0.8)" }} />
          <div style={{ fontFamily: MONO, fontSize: 20, color: C.mute, padding: "12px 6px 4px", letterSpacing: "0.04em" }}>1 supplier photo</div>
        </div>
      </Rise>
      <svg width={220} height={120} style={{ position: "absolute", left: 414, top: 500 }}>
        <path d="M6 70 C 80 110, 140 20, 206 44" stroke="url(#p2beam)" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 - 260 * beam} />
        <defs>
          <linearGradient id="p2beam" x1="0" x2="1">
            <stop offset="0" stopColor="#FFA049" stopOpacity="0.2" />
            <stop offset="1" stopColor="#FFA049" />
          </linearGradient>
        </defs>
      </svg>
      <Rise f={f} at={every - 6} dy={24} spring style={{ position: "absolute", left: 110, top: 800 }}>
        <Glass w={480} h={150} r={28} style={{ display: "flex", alignItems: "center", gap: 18, padding: "0 26px", boxSizing: "border-box" }}>
          <Tick f={f} at={every - 2} size={50} />
          <div>
            <div style={{ fontSize: 66, fontWeight: 750, letterSpacing: "-0.045em", lineHeight: 1, fontVariantNumeric: "tabular-nums", background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{skus} SKUs</div>
            <div style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.02em", color: C.mute, marginTop: 6 }}>galleries ready · example</div>
          </div>
        </Glass>
      </Rise>

      <Tilt ry={mix(cam, -10, -4)} rx={3} s={mix(cam, 0.97, 1.04)} x={mix(cam, 18, -12)} origin="70% 50%">
        <Panel x={630} y={268} w={1180} h={734}>
          <AppBar section="Products Gallery" color={C.cat} right={<span style={{ fontFamily: MONO, fontSize: 19, color: C.sub }}>ST-G3-42 · Stride Glide 3</span>} />
          {TILES.map((t, i) => {
            const at = tileAt(i);
            const p = spr(f, at, { damping: 18, stiffness: 230 });
            const flash = 1 - seg(f, at, at + 10);
            return (
              <div key={t.src} style={{ position: "absolute", left: t.x, top: t.y, width: t.w, height: t.h, borderRadius: 14, overflow: "hidden", background: "#EEEAF4", opacity: f >= at ? 1 : 0, transform: `scale(${mix(Math.min(1.02, p), 0.8, 1)})` }}>
                <Img src={staticFile(`p2/gen/${t.src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${mix(seg(f, at, to + 6, (x) => x), 1.14, 1.02)})` }} />
                <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", opacity: flash * 0.9 }} />
                <span style={{ position: "absolute", left: 10, bottom: 10, fontSize: 18, fontWeight: 600, color: "#FFFFFF", background: "rgba(15,10,25,0.6)", padding: "4px 11px", borderRadius: 999 }}>{t.label}</span>
              </div>
            );
          })}
          {TILES.map((t, i) => (f < tileAt(i) ? <div key={`w${i}`} style={{ position: "absolute", left: t.x, top: t.y, width: t.w, height: t.h, borderRadius: 14, background: "#F3F0F8", border: `1.5px dashed ${C.line}`, boxSizing: "border-box" }} /> : null))}
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 78, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", borderTop: `1px solid ${C.line}`, background: f >= ready ? C.okSoft : "#FBFAFD" }}>
            <Tick f={f} at={ready} size={38} />
            <span style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.025em", color: f >= ready ? "#0B7A4C" : C.dim }}>{f >= ready ? "Gallery ready to publish" : "Building the gallery…"}</span>
            <span style={{ flex: 1 }} />
            <span style={{ fontFamily: MONO, fontSize: 18, color: C.sub }}>6 images · every channel size</span>
            <span style={{ fontSize: 21, fontWeight: 650, color: "#FFFFFF", padding: "10px 22px", borderRadius: 12, background: `linear-gradient(180deg,#6A35D0,${C.violet})`, marginLeft: 10 }}>Publish</span>
          </div>
          {/* A sweep of light when the set is complete. */}
          <div style={{ position: "absolute", top: -100, bottom: -100, width: 260, left: mix(sweep, -320, 1300), background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-18deg)", opacity: sweep > 0 && sweep < 1 ? 1 : 0 }} />
        </Panel>
      </Tilt>
    </Shot>
  );
};

// ─── 3. Products Visualizer: the real Showcase page, scrolled and swiped ────

const BROWSER_W = 1420;
const K = BROWSER_W / viz.page.w;
const STRIP_MAX = (viz.strip.full - viz.strip.w) * K;
/** One gallery card and its gap, in film pixels. */
const CARD_STEP = ((viz.strip.full + 16) / 5) * K;

const Visualizer: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.viz;
  const cam = seg(f, from, to, (t) => t);
  const landing = WD("c3", "landing");
  const scrollAt = WD("c3", "product");
  const scroll = mix(seg(f, scrollAt, scrollAt + 26, INOUT), 0, viz.strip.y * K - 34);
  const swipe1 = seg(f, landing + 8, landing + 21, INOUT);
  const swipe2 = seg(f, SAID("c3") + 12, SAID("c3") + 25, INOUT);
  const swipe = swipe1 * CARD_STEP + swipe2 * (STRIP_MAX - CARD_STEP);
  const arrive = seg(f, from, from + 16);

  return (
    <Shot from={from} to={to} exit="slide">
      <AgentTag f={f} at={from + 2} n="01" name="Products Visualizer · Showcase layout" color={C.cat} />
      <Box x={110} y={138}>
        <Words f={f} text="Every product page, a landing page." at={[WD("c3", "every"), WD("c3", "product"), WD("c3", "page"), WD("c3", "a"), landing, WD("c3", "page", 1)]} size={74} hi={["landing", "page."]} />
      </Box>
      <Box x={1448} y={146} style={{ display: "flex", gap: 10 }}>
        {["SEO", "CRO", "Sales"].map((w, i) => (
          <Rise key={w} f={f} at={landing + 4 + i * 4} dy={22} spring>
            <Glass h={70} r={35} style={{ display: "flex", alignItems: "center", gap: 9, padding: "0 22px 0 18px" }}>
              <TrendingUp size={28} color={C.okGlow} strokeWidth={2.6} />
              <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.02em" }}>{w}</span>
            </Glass>
          </Rise>
        ))}
      </Box>

      <Tilt rx={mix(cam, 7, 1.5)} s={mix(cam, 0.975, 1.03)} y={(1 - arrive) * 70} origin="50% 40%">
        <Panel x={(1920 - BROWSER_W) / 2} y={258} w={BROWSER_W} h={900} r={22}>
          <div style={{ height: 50, display: "flex", alignItems: "center", gap: 9, padding: "0 20px", background: "#F3F0F8", borderBottom: `1px solid ${C.line}` }}>
            {["#F0605A", "#F5BD4F", "#5FCB5A"].map((c) => (
              <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
            ))}
            <span style={{ flex: 1, margin: "0 220px 0 180px", height: 32, borderRadius: 16, background: "#FFFFFF", border: `1px solid ${C.line}`, fontFamily: MONO, fontSize: 17, color: C.sub, display: "flex", alignItems: "center", justifyContent: "center" }}>stride.store/products/glide-3</span>
          </div>
          <div style={{ position: "relative", height: 850, overflow: "hidden", background: "#FFFFFF" }}>
            <div style={{ position: "absolute", left: 0, top: -scroll, width: BROWSER_W }}>
              {/* The page exactly as Products Visualizer built it. */}
              <Img src={staticFile("p2/viz/page.jpg")} style={{ width: BROWSER_W, display: "block" }} />
              <div style={{ position: "absolute", left: viz.strip.x * K, top: viz.strip.y * K, width: viz.strip.w * K, height: viz.strip.h * K, overflow: "hidden", background: "#FFFFFF" }}>
                <Img src={staticFile("p2/viz/strip.jpg")} style={{ position: "absolute", left: -swipe, top: 0, width: viz.strip.full * K, height: viz.strip.h * K }} />
              </div>
            </div>
          </div>
        </Panel>
      </Tilt>
    </Shot>
  );
};

/** Agent 01 — Catalog Intelligence: enrich any column, build the gallery, turn the page into a landing page. */
export const Catalog: React.FC = () => (
  <>
    <Enrich />
    <Gallery />
    <Visualizer />
  </>
);
