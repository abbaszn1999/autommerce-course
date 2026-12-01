import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { CalendarDays, ClipboardCheck, LayoutGrid, Layers, LineChart, Play, Plus, ScanSearch, Sparkles, Trophy, Wallet, Wand2 } from "lucide-react";
import { C, GRAD, HIT, INOUT, MONO, fr, mix, rand, seg, spr } from "../base";
import { AgentTag, Box, Cursor, Glass, Panel, Rise, Shot, Tick, Tilt, Words } from "../kit";
import { S, WD } from "../timeline";

/** A step card: dark glass while it waits, paper once its line is spoken. */
const Step: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  i: number;
  f: number;
  from: number;
  on: number;
  n: string;
  title: string;
  Icon: typeof ScanSearch;
  rgb: string;
  ink: string;
  soft: string;
  children: React.ReactNode;
}> = ({ x, y, w, h, i, f, from, on, n, title, Icon, rgb, ink, soft, children }) => {
  const arrive = seg(f, from + 3 + i * 3, from + 17 + i * 3);
  const lit = seg(f, on - 4, on + 7);
  const glow = seg(f, on - 4, on + 4) * (1 - seg(f, on + 4, on + 34));
  const head = (dark: boolean) => (
    <div style={{ height: 84, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: `1px solid ${dark ? C.hair : C.line}` }}>
      <span style={{ width: 46, height: 46, borderRadius: 13, background: dark ? `rgba(${rgb},0.16)` : soft, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={26} color={dark ? `rgb(${rgb})` : ink} />
      </span>
      <span style={{ fontSize: 30, fontWeight: 650, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>{title}</span>
      <span style={{ flex: 1 }} />
      <span style={{ fontFamily: MONO, fontSize: 20, color: dark ? C.faint : C.dim }}>{n}</span>
    </div>
  );
  return (
    <Box x={x} y={y} w={w} h={h} style={{ opacity: arrive, transform: `translateY(${(1 - arrive) * 60}px)` }}>
      <Glass x={0} y={0} w={w} h={h} r={24} style={{ opacity: 1 - lit }}>
        {head(true)}
        <div style={{ padding: "28px 26px" }}>
          {[82, 60, 72].map((p) => (
            <div key={p} style={{ height: 22, width: `${p}%`, borderRadius: 11, background: "rgba(255,255,255,0.07)", marginBottom: 22 }} />
          ))}
        </div>
      </Glass>
      <Panel x={0} y={0} w={w} h={h} style={{ opacity: lit, transform: `scale(${mix(lit, 0.96, 1) + glow * 0.02})`, boxShadow: `0 0 0 ${2 + glow * 5}px rgba(${rgb},${0.08 + glow * 0.75}), 0 40px 80px -30px rgba(0,0,0,0.8)` }}>
        {head(false)}
        <div style={{ padding: "22px 26px" }}>{children}</div>
      </Panel>
    </Box>
  );
};

// ─── 1. Google Ads: study, build, optimise ──────────────────────────────────

const RIVALS = [
  { who: "Competitor A", line: "Free 2-day shipping on running shoes", tag: "Shipping" },
  { who: "Competitor B", line: "Up to 40% off last season's styles", tag: "Discount" },
  { who: "Competitor C", line: "Expert fitting advice, in store", tag: "Service" },
] as const;
const COL_W = 540;
const COL_H = 690;
const G = { rgb: "255,90,78", ink: "#D93A2F", soft: "#FFECEA" };

const Google: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.google;
  const study = WD("g1", "studies") - 10;
  const build = WD("g1", "builds") - 2;
  const keep = WD("g1", "optimizes") - 2;
  const cam = seg(f, from, to, (t) => t);
  const draw = seg(f, keep, keep + 26, INOUT);
  const your = WD("g1", "your");
  const col = (i: number) => ({ x: 120 + i * (COL_W + 30), y: 300, w: COL_W, h: COL_H, i, f, from, ...G });

  return (
    <Shot from={from} to={to} enter="slide" exit="slide">
      <AgentTag f={f} at={from + 3} n="03" name="Google Ads" color={C.google} />
      <Box x={120} y={138}>
        <Words f={f} text="Google Ads, run by your agent." at={[WD("g1", "Google") - 4, WD("g1", "Google") - 1, your - 7, your - 4, your, WD("g1", "agent")]} size={84} hi={["your", "agent."]} />
      </Box>

      <Tilt rx={mix(cam, 6, 2)} s={mix(cam, 0.985, 1.03)} x={mix(cam, 18, -18)} origin="50% 60%">
        <Step {...col(0)} on={study} n="01" title="Studies competitors" Icon={ScanSearch}>
          {RIVALS.map((r, k) => {
            const at = study + 4 + k * 6;
            const p = seg(f, at, at + 10);
            return (
              <div key={r.who} style={{ borderRadius: 16, border: `1px solid ${C.line}`, background: C.soft, padding: "16px 20px", marginBottom: 14, opacity: mix(p, 0.35, 1) }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <span style={{ fontFamily: MONO, fontSize: 18, color: C.sub }}>Ad · {r.who}</span>
                  <span style={{ flex: 1 }} />
                  <span style={{ fontSize: 19, fontWeight: 650, color: "#B4271D", background: "#FFE3E0", padding: "5px 13px", borderRadius: 999, opacity: p, transform: `scale(${mix(spr(f, at + 4), 0.6, 1)})` }}>{r.tag}</span>
                </div>
                <div style={{ fontSize: 25, fontWeight: 600, letterSpacing: "-0.015em", color: "#1A0DAB", marginTop: 8, lineHeight: 1.2 }}>{r.line}</div>
              </div>
            );
          })}
          <Rise f={f} at={study + 26} dy={16} blur={0}>
            <div style={{ borderRadius: 16, padding: "16px 20px", background: "linear-gradient(92deg,#FFF1E2,#FFE9E6)", border: "1.5px solid #FFC79A" }}>
              <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: "0.14em", color: "#C2540A" }}>GAP FOUND</div>
              <div style={{ fontSize: 25, fontWeight: 650, letterSpacing: "-0.015em", marginTop: 6 }}>Nobody leads with comfort.</div>
            </div>
          </Rise>
        </Step>

        <Step {...col(1)} on={build} n="02" title="Builds the campaigns" Icon={Layers}>
          <Rise f={f} at={build + 2} dy={14} blur={0}>
            <div style={{ fontFamily: MONO, fontSize: 18, color: C.sub }}>Campaign</div>
            <div style={{ fontSize: 29, fontWeight: 650, letterSpacing: "-0.02em", marginTop: 4 }}>Search · Glide 3 launch</div>
          </Rise>
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            {["Brand", "Running", "Comfort"].map((g, k) => (
              <Rise key={g} f={f} at={build + 6 + k * 3} dy={14} blur={0}>
                <span style={{ display: "inline-block", fontSize: 22, fontWeight: 600, padding: "9px 16px", borderRadius: 10, background: "#F1EAFE", color: C.violet }}>{g}</span>
              </Rise>
            ))}
          </div>
          <Rise f={f} at={build + 14} dy={18} blur={0} style={{ marginTop: 20 }}>
            <div style={{ borderRadius: 16, border: `1px solid ${C.line}`, padding: "18px 20px", boxShadow: "0 12px 30px -18px rgba(20,10,40,0.35)" }}>
              <div style={{ fontFamily: MONO, fontSize: 18, color: C.sub }}>
                <b style={{ color: C.text }}>Sponsored</b> · stride.store
              </div>
              <div style={{ fontSize: 29, fontWeight: 600, letterSpacing: "-0.02em", color: "#1A0DAB", marginTop: 8, lineHeight: 1.18 }}>Stride Glide 3: Comfort That Lasts the Whole Run</div>
              <div style={{ fontSize: 21, color: C.sub, marginTop: 8, lineHeight: 1.35 }}>Responsive foam for daily miles. Sizes 36 to 47.</div>
            </div>
          </Rise>
          <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            {["running shoes", "daily trainer", "+ 38 keywords"].map((g, k) => (
              <Rise key={g} f={f} at={build + 20 + k * 3} dy={12} blur={0}>
                <span style={{ display: "inline-block", fontFamily: MONO, fontSize: 19, padding: "8px 14px", borderRadius: 999, border: `1px solid ${C.line}`, color: C.sub }}>{g}</span>
              </Rise>
            ))}
          </div>
          <Rise f={f} at={build + 28} dy={12} blur={0} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 22, fontSize: 23, fontWeight: 600, color: "#0B7A4C" }}>
            <Tick f={f} at={build + 30} size={32} />
            Ready for your approval
          </Rise>
        </Step>

        <Step {...col(2)} on={keep} n="03" title="Optimises every day" Icon={LineChart}>
          <svg width={488} height={250} viewBox="0 0 488 250" style={{ display: "block" }}>
            {[50, 110, 170, 230].map((y) => (
              <path key={y} d={`M0 ${y} H488`} stroke={C.line} strokeWidth={1.5} />
            ))}
            <path d="M0 214 C 60 206, 90 190, 130 184 S 200 150, 240 138 S 320 96, 360 78 S 440 40, 488 26 V250 H0 Z" fill="url(#p2area)" opacity={draw} />
            <path d="M0 214 C 60 206, 90 190, 130 184 S 200 150, 240 138 S 320 96, 360 78 S 440 40, 488 26" stroke="url(#p2line)" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray={620} strokeDashoffset={620 - 620 * draw} />
            {[
              [130, 184],
              [240, 138],
              [360, 78],
            ].map(([x, y], k) => (
              <circle key={x} cx={x} cy={y} r={9 * spr(f, keep + 6 + k * 6)} fill="#FFFFFF" stroke="#F0413A" strokeWidth={5} />
            ))}
            <defs>
              <linearGradient id="p2line" x1="0" x2="1">
                <stop offset="0" stopColor="#FFA049" />
                <stop offset="1" stopColor="#F0413A" />
              </linearGradient>
              <linearGradient id="p2area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#F0413A" stopOpacity="0.2" />
                <stop offset="1" stopColor="#F0413A" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          <div style={{ fontFamily: MONO, fontSize: 17, letterSpacing: "0.12em", color: C.dim, margin: "8px 0 14px" }}>RETURN ON AD SPEND · EXAMPLE</div>
          {["Budget moved to the best ad group", "Wasted search terms blocked", "New headline in test"].map((t, k) => (
            <Rise key={t} f={f} at={keep + 6 + k * 6} dy={12} blur={0} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 23, fontWeight: 550, marginBottom: 12 }}>
              <Tick f={f} at={keep + 8 + k * 6} size={30} />
              {t}
            </Rise>
          ))}
        </Step>
      </Tilt>
    </Shot>
  );
};

// ─── 2. Meta Ads, the strategy: profile audit, SWOT, industry winners, budget ─

const M = { rgb: "201,154,230", ink: "#7C3FE0", soft: "#F1EAFE" };
const CARD_W = 839;
const CARD_H = 334;
const SWOT = [
  { k: "S", name: "Strengths", line: "Loyal repeat buyers", bg: "#E3F7EE", fg: "#0B7A4C" },
  { k: "W", name: "Weaknesses", line: "No video creatives yet", bg: "#FFEFD9", fg: "#A9530A" },
  { k: "O", name: "Opportunities", line: "Gifting season demand", bg: "#E1EEFE", fg: "#1D4FB8" },
  { k: "T", name: "Threats", line: "Rising ad costs", bg: "#FDECEC", fg: "#C0312F" },
] as const;
const WINNERS = [
  { src: "viz-slot-3.jpg", hue: 190, tag: "UGC reel", live: "41 days live" },
  { src: "viz-slot-7.jpg", hue: 95, tag: "Offer-led", live: "33 days live" },
  { src: "viz-slot-5.jpg", hue: 300, tag: "Before / after", live: "27 days live" },
] as const;
const SPLIT = [
  { name: "Prospecting", pct: 55, color: "#7C3FE0" },
  { name: "Retargeting", pct: 30, color: "#F76D01" },
  { name: "Testing", pct: 15, color: "#12A66A" },
] as const;
const CHECKS = [
  { t: "Bio and link", ok: true },
  { t: "Content mix: too few Reels", ok: false },
  { t: "Posting rhythm", ok: true },
  { t: "Audience match", ok: true },
] as const;

const MetaPlan: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.metaPlan;
  const audit = WD("m1", "audits") - 5;
  const swot = WD("m1", "runs") - 3;
  const wins = WD("m1", "tracks") - 3;
  const budget = WD("m1", "plans") - 8;
  const cam = seg(f, from, to, (t) => t);
  const card = (i: number) => ({ x: 110 + (i % 2) * (CARD_W + 22), y: 300 + Math.floor(i / 2) * (CARD_H + 22), w: CARD_W, h: CARD_H, i, f, from, ...M });
  const score = Math.round(78 * seg(f, audit + 2, audit + 26));

  return (
    <Shot from={from} to={to} enter="slide">
      <AgentTag f={f} at={from + 3} n="04" name="Meta Ads" color={C.meta} />
      <Box x={110} y={138}>
        <Words f={f} text="Meta Ads" at={[from + 2, from + 5]} size={84} out={audit - 2} />
      </Box>
      <Box x={110} y={138}>
        <Words f={f} text="First, the full strategy." at={[audit + 3, audit + 6, audit + 9, audit + 12]} size={84} hi={["strategy."]} />
      </Box>

      <Tilt rx={mix(cam, 6, 2)} s={mix(cam, 0.985, 1.03)} x={mix(cam, -16, 16)} origin="50% 60%">
        <Step {...card(0)} on={audit} n="01" title="Audits your profile" Icon={ClipboardCheck}>
          <div style={{ display: "flex", gap: 30, alignItems: "center" }}>
            <div style={{ position: "relative", width: 176, height: 176, flexShrink: 0 }}>
              <svg width={176} height={176} viewBox="0 0 176 176" style={{ transform: "rotate(-90deg)" }}>
                <circle cx={88} cy={88} r={74} stroke="#EEEAF4" strokeWidth={16} fill="none" />
                <circle cx={88} cy={88} r={74} stroke="url(#p2ring)" strokeWidth={16} fill="none" strokeLinecap="round" strokeDasharray={465} strokeDashoffset={465 - 465 * (score / 100)} />
                <defs>
                  <linearGradient id="p2ring" x1="0" x2="1">
                    <stop offset="0" stopColor="#B286EC" />
                    <stop offset="1" stopColor="#F76D01" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontSize: 60, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 1 }}>{score}</span>
                <span style={{ fontFamily: MONO, fontSize: 15, letterSpacing: "0.1em", color: C.dim, marginTop: 4 }}>PROFILE SCORE</span>
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: MONO, fontSize: 19, color: C.sub, marginBottom: 12 }}>@stride.run · Instagram and Facebook</div>
              {CHECKS.map((c, k) => (
                <Rise key={c.t} f={f} at={audit + 8 + k * 4} dy={10} blur={0} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, fontWeight: 550, marginBottom: 9 }}>
                  <Tick f={f} at={audit + 10 + k * 4} size={30} color={c.ok ? C.ok : "#F7900A"} />
                  {c.t}
                </Rise>
              ))}
            </div>
          </div>
        </Step>

        <Step {...card(1)} on={swot} n="02" title="Runs a SWOT analysis" Icon={LayoutGrid}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {SWOT.map((s, k) => {
              const p = spr(f, swot + 5 + k * 4, { damping: 18, stiffness: 240 });
              return (
                <div key={s.k} style={{ height: 98, borderRadius: 16, background: s.bg, display: "flex", alignItems: "center", gap: 16, padding: "0 18px", opacity: f >= swot + 5 + k * 4 ? 1 : 0, transform: `scale(${mix(Math.min(1.03, p), 0.8, 1)})` }}>
                  <span style={{ fontSize: 62, fontWeight: 750, letterSpacing: "-0.04em", lineHeight: 1, color: s.fg, width: 52 }}>{s.k}</span>
                  <div>
                    <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: "0.12em", textTransform: "uppercase", color: s.fg }}>{s.name}</div>
                    <div style={{ fontSize: 23, fontWeight: 600, letterSpacing: "-0.015em", marginTop: 3, whiteSpace: "nowrap" }}>{s.line}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Step>

        <Step {...card(2)} on={wins} n="03" title="Tracks the winners in your industry" Icon={Trophy}>
          <div style={{ display: "flex", gap: 14 }}>
            {WINNERS.map((w, k) => {
              const p = seg(f, wins + 5 + k * 5, wins + 17 + k * 5);
              return (
                <div key={w.tag} style={{ flex: 1, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                  <div style={{ position: "relative", height: 138, borderRadius: 14, overflow: "hidden", background: C.soft }}>
                    <Img src={staticFile(`p2/gen/${w.src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `hue-rotate(${w.hue}deg)` }} />
                    <span style={{ position: "absolute", left: 10, top: 10, width: 34, height: 34, borderRadius: 17, background: "rgba(15,10,25,0.6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <Play size={16} color="#FFFFFF" fill="#FFFFFF" />
                    </span>
                    <span style={{ position: "absolute", right: 8, bottom: 8, fontSize: 16, fontWeight: 650, color: "#0B7A4C", background: "#E3F7EE", padding: "4px 10px", borderRadius: 999 }}>{w.live}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10, fontSize: 21, fontWeight: 600 }}>
                    <Trophy size={20} color="#F7900A" />
                    {w.tag}
                  </div>
                </div>
              );
            })}
          </div>
        </Step>

        <Step {...card(3)} on={budget} n="04" title="Plans and manages the budget" Icon={Wallet}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
            <span style={{ fontSize: 62, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>${(Math.round(60 * seg(f, budget + 2, budget + 20)) * 100).toLocaleString("en-US")}</span>
            <span style={{ fontFamily: MONO, fontSize: 19, color: C.dim }}>/ month · example</span>
            <span style={{ flex: 1 }} />
            <Rise f={f} at={budget + 18} dy={10} blur={0} style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 22, fontWeight: 600, color: "#0B7A4C" }}>
              <Tick f={f} at={budget + 20} size={30} />
              Paced every day
            </Rise>
          </div>
          <div style={{ display: "flex", height: 30, borderRadius: 15, overflow: "hidden", marginTop: 22, background: "#EEEAF4" }}>
            {SPLIT.map((s, k) => (
              <div key={s.name} style={{ width: `${s.pct * seg(f, budget + 4 + k * 4, budget + 20 + k * 4)}%`, background: s.color }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 26, marginTop: 18 }}>
            {SPLIT.map((s) => (
              <span key={s.name} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 22, fontWeight: 550 }}>
                <span style={{ width: 14, height: 14, borderRadius: 7, background: s.color }} />
                {s.name}
                <b style={{ fontWeight: 700 }}>{s.pct}%</b>
              </span>
            ))}
          </div>
        </Step>
      </Tilt>
      <Box x={1510} y={1010} w={300} style={{ textAlign: "right", fontFamily: MONO, fontSize: 19, letterSpacing: "0.12em", color: C.faint, opacity: seg(f, audit, audit + 12) }}>EXAMPLE DATA</Box>
    </Shot>
  );
};

// ─── 3. Meta Ads, the month: one calendar, creatives in a click, A/B tests ──

const DAY_W = 190;
const DAYS = 16;
const WEEK = ["Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Mon"];
const FLIGHTS = [
  { lane: 0, from: 1, to: 9, name: "Glide 3 launch · Sales", state: "Active", bg: "#DDF5E9", fg: "#0B7A4C", dot: "#12A66A" },
  { lane: 0, from: 10, to: 16, name: "Holiday gifting · Sales", state: "Scheduled", bg: "#EDE4FD", fg: "#4A1D96", dot: "#7C3FE0" },
  { lane: 1, from: 2, to: 16, name: "Retargeting · Catalog ads", state: "Active", bg: "#DDF5E9", fg: "#0B7A4C", dot: "#12A66A" },
  { lane: 2, from: 3, to: 7, name: "Creative test · A / B", state: "Experiment", bg: "#E1EEFE", fg: "#1D4FB8", dot: "#3B82F6" },
  { lane: 2, from: 8, to: 14, name: "New Year teaser", state: "Needs approval", bg: "#FFEFD9", fg: "#A9530A", dot: "#F7900A" },
] as const;
const KINDS = ["Reel", "Feed", "Story", "Carousel"] as const;
const ART = [
  { src: "ad-launch.jpg", pos: "50% 50%" },
  { src: "gal-burst.jpg", pos: "42% 50%" },
  { src: "ad-drop.jpg", pos: "50% 50%" },
  { src: "ad-club.jpg", pos: "50% 60%" },
  { src: "ad-sale.jpg", pos: "50% 22%" },
  { src: "gal-hero.jpg", pos: "50% 40%" },
  { src: "ad-features.jpg", pos: "50% 50%" },
  { src: "ad-reel.jpg", pos: "50% 18%" },
  { src: "gal-run.jpg", pos: "50% 70%" },
  { src: "gal-flat.jpg", pos: "50% 50%" },
  { src: "gal-sole.jpg", pos: "50% 50%" },
] as const;
/** Which days carry a post in each of the two rows. */
const POSTS = Array.from({ length: DAYS }, (_, d) => [rand(d * 3.3) > 0.08, rand(d * 7.1 + 2) > 0.3]);

const CREATIVES = [
  { src: "ad-launch.jpg", w: 350, kind: "Feed · 1:1" },
  { src: "ad-sale.jpg", w: 233, kind: "Story · 9:16" },
  { src: "ad-drop.jpg", w: 350, kind: "Feed · 1:1" },
] as const;

const MetaCal: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.metaCal;
  const fill = from + 4;
  const designs = WD("m2", "designs");
  const generate = WD("m2", "click");
  const ab = WD("m2", "a", 1);
  const win = fr(HIT.any2);
  const cam = seg(f, from, to, (t) => t);
  const pan = mix(seg(f, from + 2, designs + 6, INOUT), 0, 760);
  const studio = spr(f, designs - 6, { damping: 22, stiffness: 170 });
  const back = seg(f, designs - 8, designs + 6);
  const wp = spr(f, win, { damping: 13, stiffness: 240 });

  return (
    <Shot from={from} to={to} exit="slide">
      <AgentTag f={f} at={from + 2} n="04" name="Meta Ads" color={C.meta} />
      <Box x={110} y={138}>
        <Words f={f} text="Your whole month, in one calendar." at={[WD("m2", "your"), WD("m2", "whole"), WD("m2", "month"), WD("m2", "in"), WD("m2", "one"), WD("m2", "calendar")]} size={84} hi={["one", "calendar."]} out={designs - 9} />
      </Box>
      <Box x={110} y={138}>
        <Words f={f} text="Every creative, in a click." at={[designs, WD("m2", "creative"), WD("m2", "in", 1), WD("m2", "a"), generate]} size={84} hi={["in", "a", "click."]} out={ab - 7} />
      </Box>
      <Box x={110} y={138}>
        <Words f={f} text="A/B tested. Every day." at={[ab, WD("m2", "tests"), Math.min(WD("m2", "every", 1), S.metaCal[1] - 14), Math.min(WD("m2", "day"), S.metaCal[1] - 11)]} size={84} hi={["A/B", "tested."]} />
      </Box>

      <Tilt rx={mix(cam, 7, 3)} s={mix(cam, 0.985, 1.02) * mix(back, 1, 0.955)} origin="50% 55%">
        <Panel x={110} y={290} w={1700} h={800} style={{ filter: back > 0.02 ? `brightness(${mix(back, 1, 0.45)}) blur(${back * 4}px)` : undefined }}>
          <div style={{ height: 78, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: `1px solid ${C.line}` }}>
            <CalendarDays size={30} color={C.violet} />
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.025em" }}>December 2026</span>
            <span style={{ fontSize: 20, fontWeight: 600, color: C.sub, padding: "7px 14px", borderRadius: 10, background: C.soft, border: `1px solid ${C.line}`, marginLeft: 8 }}>Planner</span>
            <span style={{ flex: 1 }} />
            {(["Active", "Scheduled", "Needs approval"] as const).map((s, i) => (
              <span key={s} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 20, color: C.sub, marginRight: 14 }}>
                <span style={{ width: 11, height: 11, borderRadius: 6, background: ["#12A66A", "#7C3FE0", "#F7900A"][i] }} />
                {s}
              </span>
            ))}
            <span style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 22, fontWeight: 650, color: "#FFFFFF", background: C.violet, padding: "11px 20px", borderRadius: 12 }}>
              <Plus size={22} strokeWidth={3} />
              Create
            </span>
          </div>
          <div style={{ position: "relative", height: 722, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 20 - pan, top: 0, width: DAY_W * DAYS, height: "100%" }}>
              {Array.from({ length: DAYS }, (_, d) => (
                <div key={d} style={{ position: "absolute", left: d * DAY_W, top: 0, width: DAY_W, height: "100%", borderRight: `1px solid ${C.line}`, boxSizing: "border-box", background: d === 3 ? "rgba(178,134,236,0.07)" : undefined }}>
                  <div style={{ height: 64, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", borderBottom: `1px solid ${C.line}` }}>
                    <span style={{ fontSize: 27, fontWeight: 700, letterSpacing: "-0.02em", color: d === 3 ? C.violet : C.text }}>{d + 1}</span>
                    <span style={{ fontFamily: MONO, fontSize: 17, letterSpacing: "0.1em", color: C.dim, textTransform: "uppercase" }}>{WEEK[d % 7]}</span>
                  </div>
                  {POSTS[d].map((has, row) => {
                    if (!has) return null;
                    const at = fill + d * 2 + row * 4;
                    const p = spr(f, at, { damping: 18, stiffness: 240 });
                    const kind = KINDS[(d + row * 2) % 4];
                    const art = ART[(d * 2 + row * 5) % ART.length];
                    const live = d < 3;
                    return (
                      <div key={row} style={{ position: "absolute", left: 9, top: 238 + row * 226, width: DAY_W - 19, height: 214, borderRadius: 14, background: "#FFFFFF", border: `1px solid ${C.line}`, boxShadow: "0 12px 26px -14px rgba(30,10,60,0.5)", overflow: "hidden", opacity: f >= at ? 1 : 0, transform: `scale(${mix(Math.min(1.03, p), 0.7, 1)})` }}>
                        <Img src={staticFile(`p2/gen/${art.src}`)} style={{ width: "100%", height: 164, objectFit: "cover", objectPosition: art.pos, display: "block" }} />
                        <div style={{ display: "flex", alignItems: "center", gap: 7, padding: "0 12px", height: 50 }}>
                          <span style={{ width: 10, height: 10, borderRadius: 5, background: live ? "#12A66A" : "#7C3FE0" }} />
                          <span style={{ fontSize: 19, fontWeight: 650 }}>{kind}</span>
                          <span style={{ flex: 1 }} />
                          <span style={{ fontFamily: MONO, fontSize: 15, color: C.dim }}>{live ? "Live" : "Ready"}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))}
              {FLIGHTS.map((fl, i) => {
                const at = from + 3 + i * 3;
                const grow = seg(f, at, at + 18);
                return (
                  <div key={fl.name} style={{ position: "absolute", left: (fl.from - 1) * DAY_W + 8, top: 64 + 12 + fl.lane * 50, width: ((fl.to - fl.from + 1) * DAY_W - 16) * grow, height: 40, borderRadius: 11, background: fl.bg, color: fl.fg, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", boxSizing: "border-box", overflow: "hidden", whiteSpace: "nowrap", fontSize: 20, fontWeight: 650, opacity: Math.min(1, grow * 3) }}>
                    {/* The label stays in view while the bar scrolls under it, as in the app. */}
                    <span style={{ display: "flex", alignItems: "center", gap: 10, transform: `translateX(${Math.max(0, pan - (fl.from - 1) * DAY_W - 8)}px)` }}>
                      <span style={{ width: 10, height: 10, borderRadius: 5, background: fl.dot, flexShrink: 0 }} />
                      {fl.name}
                      <span style={{ fontWeight: 500, opacity: 0.75 }}>· {fl.state}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </Panel>
      </Tilt>

      {/* Creative studio: one click, three finished creatives, then an A/B test. */}
      <Panel x={250} y={300} w={1420} h={590} r={28} style={{ opacity: Math.min(1, studio * 1.6) * (f >= designs - 6 ? 1 : 0), transform: `translateY(${(1 - studio) * 90}px) scale(${mix(Math.min(1, studio), 0.92, 1)})`, boxShadow: "0 0 0 1px rgba(255,255,255,0.14), 0 60px 140px -30px rgba(0,0,0,0.9), 0 0 120px -20px rgba(178,134,236,0.5)" }}>
        <div style={{ height: 76, display: "flex", alignItems: "center", gap: 14, padding: "0 28px", borderBottom: `1px solid ${C.line}` }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: GRAD, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Wand2 size={24} color="#FFFFFF" />
          </span>
          <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-0.025em" }}>Creative Studio</span>
          <span style={{ flex: 1 }} />
          <span style={{ fontFamily: MONO, fontSize: 19, color: C.sub }}>Glide 3 launch · Dec 4</span>
        </div>
        <div style={{ display: "flex", gap: 20, padding: "24px 28px 0" }}>
          <div style={{ width: 330, flexShrink: 0, marginRight: 4 }}>
            {[
              ["Product", "Stride Glide 3"],
              ["Goal", "Sales"],
              ["Brand kit", "Stride · purple, orange"],
            ].map(([k, v]) => (
              <div key={k} style={{ borderRadius: 14, border: `1px solid ${C.line}`, background: C.soft, padding: "11px 18px", marginBottom: 11 }}>
                <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: "0.12em", color: C.dim, textTransform: "uppercase" }}>{k}</div>
                <div style={{ fontSize: 24, fontWeight: 600, marginTop: 3 }}>{v}</div>
              </div>
            ))}
            <div style={{ height: 74, borderRadius: 16, marginTop: 16, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 27, fontWeight: 650, color: "#FFFFFF", background: f >= generate ? "#8E72C9" : `linear-gradient(180deg,#6A35D0,${C.violet})`, transform: `scale(${1 - seg(f, generate - 3, generate, (t) => t) * (1 - seg(f, generate, generate + 8, (t) => t)) * 0.06})`, boxShadow: "0 14px 30px -12px rgba(74,29,150,0.7)" }}>
              <Sparkles size={26} />
              {f >= generate + 22 ? "3 creatives ready" : f >= generate ? "Creating…" : "Generate creatives"}
            </div>
          </div>
          {CREATIVES.map((c, i) => {
            const at = generate + 3 + i * 4;
            const wipe = seg(f, at, at + 13, INOUT);
            const shimmer = ((f * 16) % 700) - 250;
            const letter = i === 0 ? "A" : i === 2 ? "B" : null;
            const lp = spr(f, ab + (i ? 3 : 0), { damping: 15, stiffness: 260 });
            const winner = i === 2 && f >= win;
            const loser = i === 0 ? seg(f, win, win + 8) : 0;
            return (
              <div key={c.src} style={{ position: "relative", width: c.w, height: 350, flexShrink: 0, transform: `scale(${winner ? 1 + (1 - Math.min(1, wp)) * 0.05 : 1})` }}>
                <div style={{ position: "absolute", inset: 0, borderRadius: 18, overflow: "hidden", background: "#ECE7F4", opacity: 1 - loser * 0.45, boxShadow: winner ? `0 0 0 5px ${C.okGlow}, 0 24px 50px -18px rgba(18,166,106,0.7)` : wipe > 0.9 ? "0 20px 40px -20px rgba(30,10,60,0.5)" : undefined }}>
                  {f < generate ? null : <div style={{ position: "absolute", inset: 0, background: `linear-gradient(100deg, transparent ${shimmer - 120}px, rgba(255,255,255,0.9) ${shimmer}px, transparent ${shimmer + 120}px)` }} />}
                  <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 ${(1 - wipe) * 100}% 0)` }}>
                    <Img src={staticFile(`p2/gen/${c.src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${mix(wipe, 1.16, 1)})` }} />
                  </div>
                  {wipe > 0 && wipe < 1 ? <div style={{ position: "absolute", left: 0, right: 0, top: `${wipe * 100}%`, height: 3, background: "#FFFFFF", boxShadow: "0 0 24px 6px rgba(255,255,255,0.9)" }} /> : null}
                  {f < generate ? <div style={{ position: "absolute", inset: 0, borderRadius: 18, border: `2px dashed ${C.line}`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, color: C.dim }}>{c.kind}</div> : null}
                </div>
                {letter && f >= ab + (i ? 3 : 0) ? (
                  <span style={{ position: "absolute", left: -16, bottom: -16, width: 60, height: 60, borderRadius: 30, background: winner ? C.ok : "#15101F", color: "#FFFFFF", fontSize: 32, fontWeight: 750, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 4px #FFFFFF, 0 12px 24px -8px rgba(0,0,0,0.6)", transform: `scale(${Math.min(1.1, lp)})` }}>{letter}</span>
                ) : null}
                {winner ? (
                  <span style={{ position: "absolute", left: "50%", bottom: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 24, fontWeight: 700, color: "#FFFFFF", background: C.ok, padding: "9px 20px", borderRadius: 999, whiteSpace: "nowrap", boxShadow: "0 12px 30px -8px rgba(18,166,106,0.9)", transform: `translateX(-50%) scale(${Math.min(1.08, wp)})` }}>
                    <Trophy size={24} />
                    Winner
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 92, display: "flex", alignItems: "center", gap: 14, padding: "0 28px", borderTop: `1px solid ${C.line}`, background: f >= win ? C.okSoft : "#FBFAFD" }}>
          <span style={{ width: 334, fontFamily: MONO, fontSize: 18, color: C.dim }}>1 click · 3 formats · on brand</span>
          {f >= ab ? <Tick f={f} at={ab + 2} size={34} color={f >= win ? C.ok : "#3B82F6"} /> : null}
          <span style={{ fontSize: 26, fontWeight: 650, letterSpacing: "-0.02em", color: f >= win ? "#0B7A4C" : C.text, opacity: seg(f, ab, ab + 8) }}>{f >= win ? "Budget moved to the winner" : "A/B test running"}</span>
          <span style={{ flex: 1 }} />
          <span style={{ fontFamily: MONO, fontSize: 18, color: C.dim, opacity: seg(f, ab, ab + 8) }}>EXAMPLE</span>
        </div>
      </Panel>
      <Cursor
        f={f}
        pts={[
          { f: designs + 2, x: 1000, y: 780 },
          { f: generate - 3, x: 548, y: 742 },
          { f: generate, x: 548, y: 742, click: true },
          { f: generate + 22, x: 640, y: 860 },
        ]}
        to={ab + 4}
      />
    </Shot>
  );
};

/** Agents 03 and 04 — the two ads agents. */
export const Ads: React.FC = () => (
  <>
    <Google />
    <MetaPlan />
    <MetaCal />
  </>
);
