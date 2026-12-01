import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { Database, FileQuestion, LayoutGrid, PenLine, Search, Sparkles, Timer } from "lucide-react";
import { C, GRAD, INOUT, MONO, mix, seg, spr } from "../base";
import { AgentTag, Approve, Box, Cursor, Glass, Panel, Rise, Shot, Tick, Tilt, Words } from "../kit";
import { S, SAID, WD } from "../timeline";

const HUES = [0, 190, 95, 300];

// ─── 1. Vera, inside the store ──────────────────────────────────────────────

const JOBS = [
  { ask: "Clean the data", word: "Clean", reply: "46 duplicates merged", Icon: Database, title: "Data" },
  { ask: "Build collections", word: "build", reply: "Black Friday collection is live", Icon: LayoutGrid, title: "Collections" },
  { ask: "Fix the SEO", word: "fix", reply: "148 pages fixed", Icon: Search, title: "SEO" },
  { ask: "Write the blog", word: "write", reply: "Draft ready for review", Icon: PenLine, title: "Blog" },
] as const;
const CARD_W = 499;
const CARD_H = 339;

const VeraFace: React.FC<{ size: number }> = ({ size }) => (
  <span style={{ width: size, height: size, borderRadius: size / 2, background: "linear-gradient(135deg,#B286EC,#6A35D0)", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 6px 16px -6px rgba(106,53,208,0.7)" }}>
    <Sparkles size={size * 0.54} color="#FFFFFF" strokeWidth={2.2} />
  </span>
);

const Stat: React.FC<{ n: string; label: string }> = ({ n, label }) => (
  <div>
    <div style={{ fontSize: 78, fontWeight: 750, letterSpacing: "-0.05em", lineHeight: 1, color: C.text }}>{n}</div>
    <div style={{ fontSize: 23, color: C.sub, marginTop: 8 }}>{label}</div>
  </div>
);

const Result: React.FC<{ i: number; f: number; at: number }> = ({ i, f, at }) => {
  const p = seg(f, at, at + 14);
  const count = (to: number) => Math.round(to * seg(f, at, at + 20));
  if (i === 0) {
    return (
      <div style={{ display: "flex", gap: 46 }}>
        <Stat n={String(count(46))} label="duplicates merged" />
        <Stat n={String(count(23))} label="variant groups" />
      </div>
    );
  }
  if (i === 1) {
    return (
      <div>
        <div style={{ display: "flex", gap: 10 }}>
          {HUES.map((h, k) => (
            <div key={h} style={{ width: 98, height: 98, borderRadius: 14, overflow: "hidden", background: C.soft, border: `1px solid ${C.line}`, opacity: seg(f, at + k * 3, at + k * 3 + 8), transform: `scale(${mix(spr(f, at + k * 3), 0.7, 1)})` }}>
              <Img src={staticFile("p2/gen/viz-slot-2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `hue-rotate(${h}deg)` }} />
            </div>
          ))}
        </div>
        <div style={{ fontSize: 30, fontWeight: 650, letterSpacing: "-0.025em", marginTop: 18, opacity: p }}>Black Friday</div>
        <div style={{ fontSize: 23, color: C.sub, marginTop: 4, opacity: p }}>{count(214)} products matched</div>
      </div>
    );
  }
  if (i === 2) {
    return (
      <div style={{ display: "flex", gap: 40, alignItems: "center" }}>
        <Stat n={String(count(148))} label="pages fixed" />
        <div>
          {["Titles", "Descriptions", "Alt text"].map((t, k) => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 25, fontWeight: 550, marginTop: k ? 12 : 0 }}>
              <Tick f={f} at={at + 6 + k * 4} size={30} />
              {t}
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", gap: 20, alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
      <Img src={staticFile("p2/gen/gal-run.jpg")} style={{ width: 170, height: 170, objectFit: "cover", borderRadius: 16 }} />
      <div>
        <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.14em", color: C.vera }}>DRAFT</div>
        <div style={{ fontSize: 31, fontWeight: 650, letterSpacing: "-0.025em", lineHeight: 1.15, marginTop: 8 }}>How to choose your next running shoe</div>
      </div>
    </div>
  );
};

/** A few of the jobs Vera takes, all inside data, collections, SEO, blog and growth. */
const MORE = [
  "Rewrite product titles",
  "Merge duplicates",
  "Fill missing attributes",
  "Group variants",
  "Tag new arrivals",
  "Build a sale collection",
  "Sort best sellers first",
  "Seasonal collections",
  "Meta titles and descriptions",
  "Alt text for every image",
  "Internal links",
  "Fix thin pages",
  "Write buying guides",
  "Plan the blog calendar",
  "Refresh old posts",
  "Find new keywords",
  "Build landing pages",
] as const;

const Chat: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.chat;
  const at = JOBS.map((j) => WD("v1", j.word));
  const cam = seg(f, from, to, (t) => t);
  const any = WD("v1b", "Anything");
  const minutes = WD("v1b", "minutes");
  const burst = seg(f, any - 4, any + 8);

  return (
    <Shot from={from} to={to} enter="slide">
      <AgentTag f={f} at={from + 3} n="02" name="Vera" color={C.vera} />
      <Box x={110} y={138}>
        <Words f={f} text="Vera works inside your store." at={[WD("v1", "Vera"), WD("v1", "works"), WD("v1", "inside"), WD("v1", "your"), WD("v1", "store")]} size={84} hi={["Vera"]} out={any - 7} />
      </Box>
      <Box x={110} y={142}>
        <Words f={f} text="Anything you can imagine. Done in minutes." at={[any, WD("v1b", "you"), WD("v1b", "can"), WD("v1b", "imagine"), WD("v1b", "done"), WD("v1b", "in"), minutes]} size={78} hi={["Anything", "minutes."]} />
      </Box>

      <Tilt rx={mix(cam, 5, 1.5)} s={mix(cam, 0.985, 1.025)} origin="50% 60%">
        <Panel x={110} y={290} w={640} h={700} style={{ opacity: seg(f, from + 2, from + 14), transform: `translateY(${(1 - seg(f, from + 2, from + 20)) * 50}px)` }}>
          <div style={{ position: "relative", zIndex: 2, background: "#FFFFFF", height: 86, display: "flex", alignItems: "center", gap: 16, padding: "0 26px", borderBottom: `1px solid ${C.line}` }}>
            <VeraFace size={50} />
            <div>
              <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>Vera</div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 19, color: C.sub }}>
                <span style={{ width: 9, height: 9, borderRadius: 5, background: C.ok }} />
                Connected to your store
              </div>
            </div>
          </div>
          {/* The thread scrolls up as it fills, as a chat does. */}
          <div style={{ padding: "20px 24px", transform: `translateY(${-seg(f, at[3] - 8, at[3] + 8, INOUT) * 96}px)` }}>
            <Rise f={f} at={from + 20} dy={14} blur={0}>
              <div style={{ display: "inline-block", fontSize: 24, padding: "13px 20px", borderRadius: "6px 20px 20px 20px", background: C.soft, border: `1px solid ${C.line}` }}>What should I do in your store today?</div>
            </Rise>
            {JOBS.map((j, i) => (
              <div key={j.ask} style={{ marginTop: 16 }}>
                <Rise f={f} at={at[i] - 4} dy={14} blur={0} style={{ display: "flex", justifyContent: "flex-end" }}>
                  <div style={{ fontSize: 25, fontWeight: 600, color: "#FFFFFF", padding: "12px 22px", borderRadius: "20px 20px 6px 20px", background: `linear-gradient(180deg,#6A35D0,${C.violet})` }}>{j.ask}</div>
                </Rise>
                <Rise f={f} at={at[i] + 12} dy={14} blur={0} style={{ display: "flex", marginTop: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 24, padding: "11px 20px 11px 12px", borderRadius: "6px 20px 20px 20px", background: C.okSoft, border: "1px solid #BDEBD5", color: "#0B5E3C", fontWeight: 550 }}>
                    <Tick f={f} at={at[i] + 14} size={30} />
                    {j.reply}
                  </div>
                </Rise>
              </div>
            ))}
          </div>
        </Panel>

        {JOBS.map((j, i) => {
          const x = 790 + (i % 2) * (CARD_W + 22);
          const y = 290 + Math.floor(i / 2) * (CARD_H + 22);
          const arrive = seg(f, from + 4 + i * 3, from + 22 + i * 3);
          const on = at[i] + 10;
          const lit = seg(f, on, on + 10);
          const glow = seg(f, on, on + 6) * (1 - seg(f, on + 6, on + 34));
          return (
            <Box key={j.title} x={x} y={y} w={CARD_W} h={CARD_H} style={{ opacity: arrive * mix(burst, 1, 0.34), transform: `translateY(${(1 - arrive) * 50}px) scale(${mix(burst, 1, 0.97)})`, filter: burst > 0.02 ? `blur(${burst * 5}px)` : undefined }}>
              {/* Waiting: dark glass. Done: the card turns to paper and fills in. */}
              <Glass x={0} y={0} w={CARD_W} h={CARD_H} style={{ opacity: 1 - lit }}>
                <div style={{ height: 70, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: `1px solid ${C.hair}` }}>
                  <span style={{ width: 42, height: 42, borderRadius: 12, background: "rgba(178,134,236,0.16)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <j.Icon size={24} color={C.vera} />
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em" }}>{j.title}</span>
                </div>
                <div style={{ padding: "30px 30px 0" }}>
                  {[78, 56, 66].map((w) => (
                    <div key={w} style={{ height: 22, width: `${w}%`, borderRadius: 11, background: "rgba(255,255,255,0.07)", marginBottom: 20 }} />
                  ))}
                </div>
              </Glass>
              <Panel x={0} y={0} w={CARD_W} h={CARD_H} r={22} style={{ opacity: lit, transform: `scale(${mix(lit, 0.95, 1) + glow * 0.025})`, boxShadow: `0 0 0 ${2 + glow * 5}px rgba(178,134,236,${0.1 + glow * 0.8}), 0 40px 80px -30px rgba(0,0,0,0.8)` }}>
                <div style={{ height: 70, display: "flex", alignItems: "center", gap: 14, padding: "0 26px", borderBottom: `1px solid ${C.line}` }}>
                  <span style={{ width: 42, height: 42, borderRadius: 12, background: "#F1EAFE", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <j.Icon size={24} color={C.violet} />
                  </span>
                  <span style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em" }}>{j.title}</span>
                  <span style={{ flex: 1 }} />
                  <span style={{ fontSize: 20, fontWeight: 650, color: "#0B7A4C", background: C.okSoft, padding: "6px 14px", borderRadius: 999 }}>Done</span>
                </div>
                <div style={{ padding: "30px 30px 0" }}>{f >= on ? <Result i={i} f={f} at={on} /> : null}</div>
              </Panel>
            </Box>
          );
        })}
        {/* "Anything you can imagine": the jobs pour in, and each one is ticked off. */}
        <Box x={790} y={300} w={1020} h={690} style={{ display: "flex", flexWrap: "wrap", alignContent: "center", justifyContent: "center", gap: "16px 14px" }}>
          {MORE.map((m, i) => {
            const t = any + 1 + i * 2;
            const p = spr(f, t, { damping: 17, stiffness: 250, mass: 0.7 });
            return (
              <span key={m} style={{ display: "inline-flex", alignItems: "center", gap: 12, height: 70, padding: "0 26px 0 14px", borderRadius: 35, background: "#FFFFFF", color: C.text, fontSize: 27, fontWeight: 600, letterSpacing: "-0.02em", whiteSpace: "nowrap", boxShadow: "0 0 0 1.5px rgba(178,134,236,0.55), 0 18px 40px -18px rgba(0,0,0,0.8)", opacity: f >= t ? 1 : 0, transform: `translateY(${(1 - p) * 44}px) scale(${mix(Math.min(1.04, p), 0.6, 1)})` }}>
                <Tick f={f} at={t + 7} size={40} />
                {m}
              </span>
            );
          })}
          <span style={{ display: "inline-flex", alignItems: "center", gap: 14, height: 86, padding: "0 38px 0 28px", borderRadius: 43, margin: "6px 200px 0", background: GRAD, color: "#FFFFFF", fontSize: 36, fontWeight: 700, letterSpacing: "-0.02em", whiteSpace: "nowrap", boxShadow: "0 18px 50px -14px rgba(247,109,1,0.8)", opacity: f >= minutes ? 1 : 0, transform: `scale(${mix(Math.min(1.06, spr(f, minutes, { damping: 13, stiffness: 240 })), 0.5, 1)})` }}>
            <Timer size={30} strokeWidth={2.6} />
            Done in minutes
          </span>
        </Box>
      </Tilt>
      <Box x={1510} y={1010} w={300} style={{ textAlign: "right", fontFamily: MONO, fontSize: 19, letterSpacing: "0.12em", color: C.faint, opacity: seg(f, at[0], at[0] + 12) }}>EXAMPLE SESSION</Box>
    </Shot>
  );
};

// ─── 2. Growth Engine ───────────────────────────────────────────────────────

const QUERIES = [
  { q: "running shoes for flat feet", n: "12,100", w: 1 },
  { q: "best shoes for marathon training", n: "8,400", w: 0.7 },
  { q: "lightweight running shoes women", n: "6,600", w: 0.55 },
  { q: "waterproof trail running shoes", n: "5,400", w: 0.45 },
  { q: "wide fit running shoes", n: "4,900", w: 0.41 },
] as const;

const Growth: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.growth;
  const name = WD("v2", "growth");
  const finds = WD("v2", "finds");
  const builds = WD("v2", "builds");
  const click = SAID("v2") + 4;
  const cam = seg(f, from, to, (t) => t);
  const build = (k: number) => seg(f, builds + k * 3, builds + k * 3 + 10);
  const live = f >= click;
  const pageOn = seg(f, builds - 8, builds + 4);

  return (
    <Shot from={from} to={to} exit="slide">
      <AgentTag f={f} at={from + 2} n="02" name="Vera · Growth Engine" color={C.vera} />
      <Box x={110} y={138} style={{ display: "flex", alignItems: "baseline", gap: 36 }}>
        <Words f={f} text="Growth Engine" at={[name, name + 4]} size={84} hi={["Growth", "Engine"]} />
        <Words f={f} text="finds the demand, builds the page." at={[finds, finds + 3, finds + 6, builds, builds + 3, builds + 6]} size={56} weight={550} color={C.mute} track={-0.03} />
      </Box>

      <Tilt rx={mix(cam, 5, 1.5)} s={mix(cam, 0.985, 1.025)} origin="50% 60%">
        <Panel x={110} y={300} w={780} h={690} style={{ opacity: seg(f, from + 4, from + 18), transform: `translateY(${(1 - seg(f, from + 4, from + 22)) * 50}px)` }}>
          <div style={{ height: 76, display: "flex", alignItems: "center", gap: 14, padding: "0 28px", borderBottom: `1px solid ${C.line}` }}>
            <Search size={28} color={C.violet} />
            <span style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em" }}>What shoppers search for</span>
            <span style={{ flex: 1 }} />
            <span style={{ fontFamily: MONO, fontSize: 18, color: C.dim }}>searches / month</span>
          </div>
          {QUERIES.map((q, i) => {
            const at = finds - 6 + i * 4;
            const p = seg(f, at, at + 12);
            const pick = i === 0 ? seg(f, builds - 6, builds + 6) : 0;
            return (
              <div key={q.q} style={{ height: 106, padding: "0 28px", display: "flex", flexDirection: "column", justifyContent: "center", borderBottom: `1px solid ${C.line}`, opacity: p, transform: `translateX(${(1 - p) * -24}px)`, background: `rgba(178,134,236,${pick * 0.16})`, boxShadow: pick ? `inset 5px 0 0 ${C.vera}` : undefined }}>
                <div style={{ display: "flex", alignItems: "center" }}>
                  <span style={{ fontSize: 27, fontWeight: 600, letterSpacing: "-0.015em" }}>{q.q}</span>
                  <span style={{ flex: 1 }} />
                  <span style={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, color: C.text }}>{q.n}</span>
                </div>
                <div style={{ height: 10, borderRadius: 5, background: "#EEEAF4", marginTop: 14, overflow: "hidden" }}>
                  <div style={{ height: "100%", width: `${q.w * 100 * seg(f, at + 4, at + 26)}%`, borderRadius: 5, background: i === 0 ? GRAD : "#CDB6F2" }} />
                </div>
              </div>
            );
          })}
          <div style={{ padding: "18px 28px", fontFamily: MONO, fontSize: 18, letterSpacing: "0.12em", color: C.dim }}>EXAMPLE DATA</div>
        </Panel>

        <Glass x={930} y={300} w={880} h={690} r={24} style={{ opacity: seg(f, from + 8, from + 22) * (1 - pageOn), transform: `translateY(${(1 - seg(f, from + 8, from + 26)) * 50}px)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
          <div style={{ position: "absolute", inset: 22, borderRadius: 16, border: "2px dashed rgba(255,255,255,0.16)" }} />
          <FileQuestion size={64} color={C.faint} strokeWidth={1.6} />
          <div style={{ fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em", color: C.mute }}>No page for this search yet</div>
        </Glass>
        <Panel x={930} y={300} w={880} h={690} style={{ opacity: pageOn, transform: `scale(${mix(pageOn, 0.95, 1)})` }}>
          <div style={{ height: 54, display: "flex", alignItems: "center", gap: 9, padding: "0 20px", background: "#F3F0F8", borderBottom: `1px solid ${C.line}` }}>
            {["#F0605A", "#F5BD4F", "#5FCB5A"].map((c) => (
              <span key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />
            ))}
            <span style={{ flex: 1, margin: "0 30px 0 16px", height: 32, borderRadius: 16, background: "#FFFFFF", border: `1px solid ${C.line}`, fontFamily: MONO, fontSize: 17, color: C.sub, display: "flex", alignItems: "center", justifyContent: "center" }}>stride.store/running-shoes-for-flat-feet</span>
          </div>
          <div style={{ padding: "30px 36px 0" }}>
            <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: "0.16em", color: C.vera, opacity: build(0) }}>NEW PAGE</div>
            <div style={{ fontSize: 50, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05, marginTop: 8, opacity: build(0), transform: `translateY(${(1 - build(0)) * 16}px)` }}>Running shoes for flat feet</div>
            <div style={{ marginTop: 18, opacity: build(1) }}>
              {[100, 86].map((w) => (
                <div key={w} style={{ height: 14, width: `${w * build(1)}%`, borderRadius: 7, background: "#E6E1EF", marginBottom: 12 }} />
              ))}
            </div>
            <div style={{ display: "flex", gap: 16, marginTop: 22 }}>
              {HUES.map((h, k) => (
                <div key={h} style={{ flex: 1, opacity: build(2 + k), transform: `translateY(${(1 - build(2 + k)) * 26}px)` }}>
                  <div style={{ height: 176, borderRadius: 16, overflow: "hidden", background: C.soft, border: `1px solid ${C.line}` }}>
                    <Img src={staticFile("p2/gen/viz-slot-2.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `hue-rotate(${h}deg)` }} />
                  </div>
                  <div style={{ height: 13, width: "82%", borderRadius: 7, background: "#E6E1EF", marginTop: 12 }} />
                  <div style={{ height: 13, width: "44%", borderRadius: 7, background: "#EEEAF4", marginTop: 8 }} />
                </div>
              ))}
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 112, display: "flex", alignItems: "center", padding: "0 36px", borderTop: `1px solid ${C.line}`, background: live ? C.okSoft : "#FBFAFD", opacity: build(5) }}>
            <span style={{ fontSize: 28, fontWeight: 650, letterSpacing: "-0.02em", color: live ? "#0B7A4C" : C.text }}>{live ? "Published to your store" : "Ready for your approval"}</span>
            <span style={{ flex: 1 }} />
            <Approve f={f} click={click} w={220} h={66} size={26} />
          </div>
        </Panel>
      </Tilt>
      <Cursor f={f} pts={[{ f: builds + 8, x: 1500, y: 760 }, { f: click - 3, x: 1740, y: 962 }, { f: click, x: 1740, y: 962, click: true }]} to={to} />
    </Shot>
  );
};

/** 0:39 — Vera: four jobs inside the store, then Growth Engine. */
export const Vera: React.FC = () => (
  <>
    <Chat />
    <Growth />
  </>
);
