import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { Camera, Code, FileSpreadsheet, LayoutTemplate, Mail, Megaphone, Search, TriangleAlert } from "lucide-react";
import { C, INOUT, MONO, mix, rand, seg, spr } from "../base";
import { Box, Shot, Words } from "../kit";
import { OPEN_LEN, OW } from "../openings";

// ─── Opening A: the to-do list that never ends ──────────────────────────────

const WW = 780;
const WH = 480;

const Chrome: React.FC<{ title: string; tag: string; color: string; Icon: typeof Search }> = ({ title, tag, color, Icon }) => (
  <div style={{ height: 50, display: "flex", alignItems: "center", gap: 12, padding: "0 18px", borderBottom: `1px solid ${C.line}`, background: "linear-gradient(180deg,#FFFFFF,#F7F5FB)" }}>
    {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
      <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />
    ))}
    <span style={{ width: 8 }} />
    <Icon size={20} color={color} strokeWidth={2.2} />
    <span style={{ fontFamily: MONO, fontSize: 17, color: C.text, whiteSpace: "nowrap" }}>{title}</span>
    <span style={{ flex: 1 }} />
    <span style={{ fontSize: 14, fontWeight: 650, color, padding: "4px 10px", borderRadius: 999, background: `${color}1A`, whiteSpace: "nowrap" }}>{tag}</span>
  </div>
);

const Chip: React.FC<{ tone: "bad" | "warn" | "mute"; children: React.ReactNode }> = ({ tone, children }) => {
  const c = tone === "bad" ? { fg: C.bad, bg: C.badSoft } : tone === "warn" ? { fg: "#C2570C", bg: "#FFF1E3" } : { fg: C.sub, bg: C.soft };
  return <span style={{ fontSize: 15, fontWeight: 650, color: c.fg, background: c.bg, padding: "5px 11px", borderRadius: 999, whiteSpace: "nowrap" }}>{children}</span>;
};

const Sheet: React.FC = () => {
  const cols = [
    ["SKU", 108],
    ["Title", 176],
    ["Description", 172],
    ["Material", 108],
    ["Size", 78],
    ["Images", 98],
  ] as const;
  return (
    <>
      <Chrome title="supplier_feed_FINAL_v7.xlsx" tag="Spreadsheet" color="#1F8F4E" Icon={FileSpreadsheet} />
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: 40, padding: "0 18px", borderBottom: `1px solid ${C.line}`, fontFamily: MONO, fontSize: 15, color: C.sub }}>
        <span style={{ fontStyle: "italic", color: C.dim }}>fx</span>
        <span style={{ whiteSpace: "nowrap" }}>=IFERROR(VLOOKUP(A2,supplier!A:F,3,0),"")</span>
      </div>
      <div style={{ padding: "0 18px" }}>
        <div style={{ display: "flex", height: 38, alignItems: "center", fontSize: 15, fontWeight: 650, color: C.sub, borderBottom: `1px solid ${C.line}` }}>
          {cols.map(([n, w]) => (
            <span key={n} style={{ width: w }}>{n}</span>
          ))}
        </div>
        {Array.from({ length: 8 }, (_, r) => (
          <div key={r} style={{ display: "flex", height: 37, alignItems: "center", borderBottom: `1px solid ${C.line}`, fontFamily: MONO, fontSize: 14, color: C.text }}>
            <span style={{ width: 108 }}>ST-G3-{40 + r}</span>
            <span style={{ width: 176, whiteSpace: "nowrap", overflow: "hidden" }}>RUN SHOE G3 {["WHT", "BLK", "ORG", "NVY"][r % 4]}</span>
            {[172, 108, 78, 98].map((w, k) => {
              const empty = rand(r * 7 + k * 3 + 1) < 0.72;
              return (
                <span key={k} style={{ width: w - 8, marginRight: 8, height: 26, borderRadius: 6, display: "flex", alignItems: "center", paddingLeft: 8, boxSizing: "border-box", background: empty ? C.badSoft : C.soft, color: empty ? C.bad : C.sub }}>
                  {empty ? "—" : ["mesh", "42", "1 img", "see pdf"][k]}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

const Audit: React.FC = () => (
  <>
    <Chrome title="Site audit · stride.store" tag="SEO" color="#7C3FE0" Icon={Search} />
    <div style={{ display: "flex", gap: 26, padding: 24 }}>
      <div style={{ width: 170, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <svg width={150} height={150} viewBox="0 0 150 150">
          <circle cx={75} cy={75} r={62} stroke={C.line} strokeWidth={14} fill="none" />
          <circle cx={75} cy={75} r={62} stroke={C.bad} strokeWidth={14} fill="none" strokeDasharray={`${0.41 * 390} 390`} strokeLinecap="round" transform="rotate(-90 75 75)" />
          <text x={75} y={88} textAnchor="middle" fontSize={44} fontWeight={750} fill={C.text}>41</text>
        </svg>
        <span style={{ fontSize: 17, color: C.sub, marginTop: 8 }}>Site health</span>
      </div>
      <div style={{ flex: 1 }}>
        {[
          ["Missing meta descriptions", 148, "bad"],
          ["Duplicate titles", 64, "bad"],
          ["Thin product pages", 52, "warn"],
          ["Images without alt text", 211, "warn"],
          ["Broken internal links", 17, "warn"],
        ].map(([t, n, tone]) => (
          <div key={t as string} style={{ display: "flex", alignItems: "center", height: 58, borderBottom: `1px solid ${C.line}`, fontSize: 19, color: C.text }}>
            <span style={{ width: 10, height: 10, borderRadius: 5, background: tone === "bad" ? C.bad : C.amber, marginRight: 14 }} />
            <span style={{ flex: 1 }}>{t}</span>
            <span style={{ fontFamily: MONO, fontWeight: 600, color: tone === "bad" ? C.bad : "#C2570C" }}>{n}</span>
          </div>
        ))}
        <div style={{ fontFamily: MONO, fontSize: 15, color: C.dim, marginTop: 14 }}>312 issues · crawled today</div>
      </div>
    </div>
  </>
);

const Shoot: React.FC = () => (
  <>
    <Chrome title="Product shoot · brief.pdf" tag="Visuals" color="#E0660C" Icon={Camera} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, padding: "20px 22px 14px" }}>
      {["Hero", "Side", "Sole", "Detail", "Lifestyle", "On foot", "Flat lay", "Box"].map((t) => (
        <div key={t} style={{ height: 132, borderRadius: 12, border: `2px dashed ${C.line}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, color: C.dim, fontSize: 16 }}>
          <Camera size={28} strokeWidth={1.8} />
          {t}
        </div>
      ))}
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 22px" }}>
      <span style={{ fontSize: 19, fontWeight: 650, color: C.text }}>248 SKUs · 0 shot</span>
      <span style={{ flex: 1 }} />
      <Chip tone="bad">Next studio slot: 3 weeks</Chip>
    </div>
  </>
);

const Builder: React.FC = () => (
  <>
    <Chrome title="Landing page · draft 3" tag="Web" color="#2F6FE0" Icon={LayoutTemplate} />
    <div style={{ display: "flex", gap: 18, padding: 22 }}>
      <div style={{ flex: 1 }}>
        <div style={{ height: 150, borderRadius: 12, background: "repeating-linear-gradient(135deg,#F1EEF6 0 14px,#E9E5F1 14px 28px)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, fontWeight: 650, color: C.dim }}>Headline goes here</div>
        {[88, 70, 80].map((w, i) => (
          <div key={i} style={{ height: 13, width: `${w}%`, borderRadius: 7, background: C.line, marginTop: 14 }} />
        ))}
        <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ flex: 1, height: 84, borderRadius: 10, border: `2px dashed ${C.line}` }} />
          ))}
        </div>
      </div>
      <div style={{ width: 210 }}>
        <div style={{ borderRadius: 12, background: C.soft, padding: 14, fontSize: 16, color: C.text, lineHeight: 1.35 }}>
          <div style={{ fontWeight: 650, marginBottom: 6, display: "flex", alignItems: "center", gap: 8 }}>
            <Code size={16} color={C.sub} /> Developer
          </div>
          Estimate for 40 pages: 2 weeks
        </div>
        <div style={{ marginTop: 14, height: 46, borderRadius: 10, background: C.line, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, fontWeight: 650, color: C.dim }}>Publish</div>
      </div>
    </div>
  </>
);

const GoogleAds: React.FC = () => (
  <>
    <Chrome title="Google Ads · Campaigns" tag="Google" color={C.google} Icon={Search} />
    <div style={{ padding: "16px 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ fontSize: 17, color: C.sub }}>Conversion value</span>
        <span style={{ fontSize: 26, fontWeight: 700, color: C.bad }}>−18%</span>
        <svg width={260} height={46} viewBox="0 0 260 46" style={{ marginLeft: "auto" }}>
          <path d="M0 10 C40 8 60 18 90 16 S150 30 180 28 S230 40 260 42" stroke={C.bad} strokeWidth={3} fill="none" />
        </svg>
      </div>
      {[
        ["Search · Running shoes", <Chip key="a" tone="warn">Limited by budget</Chip>],
        ["Shopping · All products", <Chip key="b" tone="bad">38 items disapproved</Chip>],
        ["Performance Max · Catalog", <Chip key="c" tone="mute">Learning</Chip>],
        ["Search · Competitor terms", <Chip key="d" tone="mute">Paused</Chip>],
        ["Search · Brand", <Chip key="e" tone="warn">Low ad strength</Chip>],
      ].map(([t, chip], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", height: 62, borderBottom: `1px solid ${C.line}`, fontSize: 19, color: C.text }}>
          <span style={{ flex: 1 }}>{t}</span>
          {chip}
        </div>
      ))}
    </div>
  </>
);

const MetaAds: React.FC = () => (
  <>
    <Chrome title="Meta Ads · Ads Manager" tag="Meta" color="#7C3FE0" Icon={Megaphone} />
    <div style={{ padding: "14px 22px" }}>
      {[
        ["shoe-ad-purple.jpg", "Prospecting · Broad", <Chip key="a" tone="warn">Learning limited</Chip>],
        ["shoe-lifestyle.jpg", "Retargeting · 30 days", <Chip key="b" tone="bad">Frequency 6.2</Chip>],
        ["shoe-studio.jpg", "Spring sale · Carousel", <Chip key="c" tone="bad">CTR −41%</Chip>],
        ["shoe-detail.jpg", "New arrivals · Reels", <Chip key="d" tone="mute">No creative</Chip>],
      ].map(([src, t, chip], i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, height: 78, borderBottom: `1px solid ${C.line}`, fontSize: 19, color: C.text }}>
          <div style={{ width: 58, height: 58, borderRadius: 10, overflow: "hidden", background: C.soft, flexShrink: 0 }}>
            {i < 3 ? <Img src={staticFile(`p2/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "saturate(0.6)" }} /> : null}
          </div>
          <span style={{ flex: 1 }}>{t}</span>
          {chip}
        </div>
      ))}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 14, fontSize: 17, fontWeight: 650, color: "#C2570C" }}>
        <TriangleAlert size={18} /> 12 new creatives needed this week
      </div>
    </div>
  </>
);

// Where each window lands on the pile, and its tilt.
const PILE = [
  { x: 990, y: 150, r: -3.2, Body: Sheet },
  { x: 1100, y: 290, r: 2.4, Body: Audit },
  { x: 1000, y: 430, r: -1.8, Body: Shoot },
  { x: 1112, y: 196, r: 1.6, Body: Builder },
  { x: 1026, y: 350, r: -2.6, Body: GoogleAds },
  { x: 1104, y: 500, r: 2.1, Body: MetaAds },
] as const;
const PILE_CX = 1430;
const PILE_CY = 580;

const TASKS = ["Enrich the catalog.", "Fix the SEO.", "Shoot the visuals.", "Build the landing pages.", "Run Google.", "Run Meta."];
const CLOCK = ["MON 09:00", "MON 11:40", "TUE 15:10", "WED 10:25", "THU 17:50", "FRI 12:05", "FRI 19:30"];

const TOASTS = [
  { i: 1, Icon: Mail, who: "SEO agency", text: "Monthly report attached · 32 pages" },
  { i: 2, Icon: Camera, who: "Studio", text: "Next free slot in 3 weeks" },
  { i: 4, Icon: TriangleAlert, who: "Google Ads", text: "4 campaigns limited by budget" },
  { i: 5, Icon: Megaphone, who: "Meta Ads", text: "Ad set stuck in learning" },
] as const;

/** A small copy of the pile, for "every SKU". */
const MiniPile: React.FC<{ seed: number }> = ({ seed }) => (
  <>
    {[0, 1, 2].map((k) => (
      <div key={k} style={{ position: "absolute", left: PILE[k * 2].x - PILE_CX + (rand(seed + k) - 0.5) * 60, top: PILE[k * 2].y - PILE_CY + (rand(seed + k + 9) - 0.5) * 40, width: WW, height: WH, borderRadius: 18, background: C.paper, transform: `rotate(${(rand(seed + k * 3) - 0.5) * 7}deg)`, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.7)", overflow: "hidden" }}>
        <div style={{ height: 50, background: "#F7F5FB", borderBottom: `1px solid ${C.line}` }} />
        {Array.from({ length: 6 }, (_, r) => (
          <div key={r} style={{ height: 22, margin: "24px 28px 0", borderRadius: 8, width: `${40 + rand(seed + r + k) * 50}%`, background: rand(seed * 3 + r + k) < 0.4 ? C.badSoft : C.soft }} />
        ))}
      </div>
    ))}
  </>
);

/** 0:00 — opening A: six jobs, six tools, every week, for every SKU. */
export const HookTodo: React.FC = () => {
  const f = useCurrentFrame();
  const to = OPEN_LEN.todo;
  const lands = [OW("k1", "Enrich"), OW("k1", "Fix"), OW("k1", "Shoot"), OW("k1", "Build"), OW("k1", "Run", 0), OW("k1", "Run", 1)];
  const every = OW("k2", "every");
  const week = OW("k2", "week");
  const sku = OW("k2", "SKU");
  const landed = lands.filter((a) => f >= a + 1).length;

  // Each window slams the pile: a short shake that dies away.
  let kick = 0;
  let punch = 0;
  lands.forEach((a) => {
    const t = f - a - 1;
    if (t >= 0) {
      kick += Math.exp(-t / 4) * Math.sin(t * 1.9) * 7;
      punch = Math.max(punch, Math.exp(-t / 5));
    }
  });
  // "For every SKU": the camera pulls back and the pile repeats across the catalog.
  const pull = seg(f, sku - 4, sku + 16, INOUT);
  const listOut = seg(f, every - 6, every + 2);
  // The week clock: one day per job, then the weeks race by.
  const weeks = f < week ? 0 : 1 + Math.floor(seg(f, week, to - 4, (t) => t) * 51);
  const clock = weeks ? `WEEK ${weeks} OF 52` : CLOCK[landed];
  const flipAt = landed ? lands[landed - 1] + 1 : 2;
  const flip = weeks ? 1 : seg(f, flipAt, flipAt + 6);

  return (
    <Shot from={0} to={to} enter="cut" exit="slide">
      {/* Pressure builds: a red heat that rises with every job. */}
      <AbsoluteFill style={{ background: "radial-gradient(1100px 800px at 74% 55%, rgba(240,65,58,0.42) 0%, transparent 70%)", opacity: 0.18 + landed * 0.09 + punch * 0.18, mixBlendMode: "screen" }} />

      <AbsoluteFill style={{ transform: `translate(${mix(pull, 0, -170)}px, ${mix(pull, 0, -20)}px) scale(${mix(pull, 1, 0.42)})`, transformOrigin: `${PILE_CX}px ${PILE_CY}px` }}>
        {/* The catalog's copies, revealed by the pull back. */}
        {pull > 0
          ? Array.from({ length: 25 }, (_, k) => {
              const i = (k % 5) - 3;
              const j = Math.floor(k / 5) - 2;
              if (i === 0 && j === 0) return null;
              const at = sku - 2 + Math.hypot(i, j) * 2.2;
              const p = seg(f, at, at + 10);
              return (
                <div key={k} style={{ position: "absolute", left: PILE_CX + i * 960, top: PILE_CY + j * 700, opacity: p * 0.8, transform: `scale(${mix(p, 0.8, 1)})`, filter: "brightness(0.5) saturate(0.8)" }}>
                  <MiniPile seed={k * 5 + 1} />
                </div>
              );
            })
          : null}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${kick}px) scale(${1 + punch * 0.012})`, transformOrigin: `${PILE_CX}px ${PILE_CY}px` }}>
          {PILE.map((w, i) => {
            const at = lands[i] + 1;
            if (f < at - 2) return null;
            const p = spr(f, at, { damping: 14, stiffness: 220, mass: 0.7 });
            const age = Math.max(0, landed - 1 - i);
            const Body = w.Body;
            return (
              <div key={i} style={{ position: "absolute", left: w.x, top: w.y, width: WW, height: WH, opacity: Math.min(1, seg(f, at - 2, at + 3, (t) => t)), transform: `translateY(${(1 - p) * -70}px) rotate(${w.r + (1 - p) * 4}deg) scale(${mix(Math.min(1, p), 1.18, 1) * (1 - age * 0.025)})`, filter: p < 0.85 ? `blur(${(1 - p) * 10}px)` : undefined }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 18, background: C.paper, color: C.text, overflow: "hidden", boxShadow: "0 0 0 1px rgba(255,255,255,0.1), 0 40px 80px -24px rgba(0,0,0,0.85)" }}>
                  <Body />
                  <div style={{ position: "absolute", inset: 0, background: "#0B0712", opacity: Math.min(0.55, age * 0.13) }} />
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Notifications keep landing on top. */}
      {TOASTS.map((t, n) => {
        const at = lands[t.i] + 9;
        const later = TOASTS.filter((u, m) => m > n && f >= lands[u.i] + 9).length;
        if (f < at || later > 2) return null;
        const p = spr(f, at, { damping: 17, stiffness: 240 });
        const out = seg(f, sku - 6, sku + 2);
        return (
          <div key={n} style={{ position: "absolute", right: 46, top: 40 + later * 96, width: 470, height: 80, borderRadius: 18, display: "flex", alignItems: "center", gap: 14, padding: "0 18px", boxSizing: "border-box", background: "rgba(24,16,36,0.9)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.14), 0 20px 40px -12px rgba(0,0,0,0.8)", backdropFilter: "blur(12px)", opacity: Math.min(1, p) * (1 - out), transform: `translateX(${(1 - p) * 120}px)`, transition: "none" }}>
            <span style={{ width: 46, height: 46, borderRadius: 12, background: "rgba(240,65,58,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <t.Icon size={24} color="#FF8A84" />
            </span>
            <div style={{ lineHeight: 1.25 }}>
              <div style={{ fontSize: 17, fontWeight: 650, color: C.white }}>{t.who}</div>
              <div style={{ fontSize: 18, color: C.mute, whiteSpace: "nowrap" }}>{t.text}</div>
            </div>
          </div>
        );
      })}

      {/* The left column: a field for the type over the pile. */}
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(9,5,15,0.92) 0%, rgba(9,5,15,0.7) 38%, rgba(9,5,15,0) 56%)" }} />

      <Box x={110} y={150} style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 22, letterSpacing: "0.22em", color: C.mute, opacity: seg(f, 2, 14) }}>
        <span style={{ width: 11, height: 11, borderRadius: 6, background: C.red, boxShadow: `0 0 16px ${C.red}` }} />
        <span>YOUR TO-DO ·</span>
        <span style={{ display: "inline-block", color: weeks ? "#FF8A84" : C.white, transform: `translateY(${(1 - flip) * 10}px)`, opacity: 0.4 + flip * 0.6, fontVariantNumeric: "tabular-nums" }}>{clock}</span>
      </Box>

      <Box x={110} y={226} style={{ opacity: 1 - listOut, transform: `translateY(${-listOut * 30}px)`, filter: listOut > 0.02 ? `blur(${listOut * 8}px)` : undefined }}>
        {TASKS.map((t, i) => {
          const at = lands[i] - 2;
          const p = seg(f, at, at + 10);
          const current = i === landed - 1 || (i === 0 && landed === 0);
          // Before its job is spoken, each row waits as an empty slot: the week is already full.
          const slot = seg(f, 3 + i * 2, 11 + i * 2);
          return (
            <div key={t} style={{ position: "relative", height: 92 }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, opacity: slot * (1 - Math.min(1, p * 2)), transform: `translateX(${(1 - slot) * -20}px)` }}>
                <span style={{ width: 44, height: 44, borderRadius: 12, boxShadow: "inset 0 0 0 3px rgba(255,255,255,0.22)", flexShrink: 0 }} />
                <span style={{ width: t.length * 26, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.08)" }} />
              </div>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 24, opacity: f < at ? 0 : Math.min(1, p * 1.5) * (current ? 1 : 0.4), transform: `translateX(${(1 - p) * -40}px)` }}>
                <span style={{ width: 44, height: 44, borderRadius: 12, boxShadow: `inset 0 0 0 3px ${current ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.4)"}`, flexShrink: 0 }} />
                <span style={{ fontSize: 58, fontWeight: 680, letterSpacing: "-0.035em", color: C.white, whiteSpace: "nowrap" }}>{t}</span>
              </div>
            </div>
          );
        })}
        <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.16em", color: "#FF8A84", marginTop: 20, opacity: seg(f, lands[0] + 4, lands[0] + 14) }}>0 / {Math.max(1, landed)} DONE</div>
      </Box>

      <Box x={110} y={330}>
        <Words f={f} text={"Every week.\nFor every SKU."} at={[every, week, OW("k2", "for"), OW("k2", "every", 1), sku]} size={124} hi={["SKU."]} track={-0.05} lh={1.04} />
        <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: "0.12em", color: C.amber, marginTop: 34, opacity: seg(f, sku + 6, sku + 14), transform: `translateY(${(1 - seg(f, sku + 6, sku + 16)) * 14}px)` }}>
          248 SKUS × 6 JOBS × 52 WEEKS
        </div>
      </Box>
    </Shot>
  );
};
