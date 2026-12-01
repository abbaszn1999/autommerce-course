import React from "react";
import { useCurrentFrame } from "remotion";
import { FileSpreadsheet, Megaphone, Search, TrendingUp, User } from "lucide-react";
import { C, GRAD, IN, MONO, mix, seg, spr } from "../base";
import { Box, Glass, Rise, Shot, Words } from "../kit";
import { AT, S, WD } from "../timeline";

const TEAMS = [
  { name: "Data entry & content", who: "Writers, data clerks, editors", cost: "$6–15K", top: 15, Icon: FileSpreadsheet, color: C.cat },
  { name: "SEO & web agency", who: "SEO lead, developer, copywriter", cost: "$5–12K", top: 12, Icon: TrendingUp, color: C.vera },
  { name: "Google Ads agency", who: "Strategist, analyst, account lead", cost: "$7–16K", top: 16, Icon: Search, color: C.google },
  { name: "Meta Ads agency", who: "Media buyer, designer, planner", cost: "$7–17K", top: 17, Icon: Megaphone, color: C.meta },
] as const;
const CARD_W = 400;
const GAP = 28;
const X0 = (1920 - (CARD_W * 4 + GAP * 3)) / 2;

/** 0:06 — what it takes today: four teams and their monthly bill. Then: "Or, one platform." */
export const Teams: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.teams;
  const four = WD("p1", "four");
  const upTo = WD("p1", "up");
  const sixty = WD("p1", "60");
  const month = WD("p1", "month");
  const or = AT.t1;
  // Each card's bill is added as the voice heads for the total.
  const addAt = TEAMS.map((_, i) => Math.round(mix(i / 3, upTo - 4, sixty + 4)));
  let total = 0;
  TEAMS.forEach((t, i) => {
    total += t.top * seg(f, addAt[i], addAt[i] + 9);
  });
  const collapse = seg(f, or - 7, or + 9, IN);
  const push = seg(f, from, or, (t) => t);
  const point = seg(f, to - 8, to, IN);

  return (
    <Shot from={from} to={to} enter="slide" exit="cut">
      <Box x={0} y={0} w={1920} h={1080} style={{ transform: `scale(${mix(push, 1, 1.035)})`, transformOrigin: "50% 55%" }}>
        <Box x={X0} y={118}>
          <Words f={f} text="Fixing that takes four teams." at={[WD("p1", "Fixing"), WD("p1", "that"), WD("p1", "takes"), four, WD("p1", "teams")]} size={92} hi={["four", "teams"]} out={or - 10} />
        </Box>

        {TEAMS.map((t, i) => {
          const at = from + 5 + i * 4;
          const lit = seg(f, addAt[i], addAt[i] + 8);
          const cx = X0 + i * (CARD_W + GAP);
          const toCentre = 960 - (cx + CARD_W / 2);
          return (
            <Box key={t.name} x={cx} y={300} w={CARD_W} h={330} style={{ opacity: 1 - collapse, transform: `translate(${toCentre * collapse}px, ${collapse * 120}px) scale(${mix(collapse, 1, 0.3)})`, filter: collapse > 0.02 ? `blur(${collapse * 12}px)` : undefined }}>
              <Rise f={f} at={at} dy={46} dur={20}>
                <Glass w={CARD_W} h={330} style={{ padding: 30, boxSizing: "border-box" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ width: 62, height: 62, borderRadius: 16, background: `${t.color}22`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `inset 0 0 0 1.5px ${t.color}55` }}>
                      <t.Icon size={32} color={t.color} strokeWidth={2.1} />
                    </span>
                    <span style={{ display: "flex" }}>
                      {[0, 1, 2].map((k) => (
                        <span key={k} style={{ width: 42, height: 42, borderRadius: 21, marginLeft: k ? -12 : 0, background: "#241A36", boxShadow: "0 0 0 2.5px #150E22, inset 0 0 0 1px rgba(255,255,255,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <User size={22} color="rgba(255,255,255,0.7)" />
                        </span>
                      ))}
                    </span>
                  </div>
                  <div style={{ fontSize: 33, fontWeight: 650, letterSpacing: "-0.025em", marginTop: 26, whiteSpace: "nowrap" }}>{t.name}</div>
                  <div style={{ fontSize: 22, color: C.mute, marginTop: 8, whiteSpace: "nowrap" }}>{t.who}</div>
                  <div style={{ height: 1, background: C.hair, margin: "22px 0 18px" }} />
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                    <span style={{ fontSize: 52, fontWeight: 700, letterSpacing: "-0.04em", color: lit > 0.5 ? C.amber : C.white, transform: `scale(${1 + Math.sin(lit * Math.PI) * 0.08})`, transformOrigin: "0% 80%" }}>{t.cost}</span>
                    <span style={{ fontFamily: MONO, fontSize: 20, color: C.faint }}>/ month</span>
                  </div>
                </Glass>
              </Rise>
            </Box>
          );
        })}

        <Box x={0} y={682} w={1920} style={{ opacity: (1 - collapse) * seg(f, upTo - 6, upTo + 6), transform: `scale(${mix(collapse, 1, 0.4)})`, transformOrigin: "50% 0%", filter: collapse > 0.02 ? `blur(${collapse * 12}px)` : undefined }}>
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 26 }}>
            <span style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.2em", textTransform: "uppercase", color: C.mute }}>up to</span>
            <span style={{ fontSize: 200, fontWeight: 750, letterSpacing: "-0.055em", lineHeight: 1, background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", fontVariantNumeric: "tabular-nums", transform: `scale(${1 + (1 - spr(f, sixty + 6, { damping: 12, stiffness: 200 })) * -0.06})` }}>
              ${Math.round(total)},000
            </span>
            <span style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.2em", textTransform: "uppercase", color: C.mute, opacity: seg(f, month - 14, month - 2) }}>a month</span>
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 26 }}>
            {["4 contracts", "4 invoices", "4 weekly calls"].map((t, i) => (
              <Rise key={t} f={f} at={sixty + 8 + i * 3} dy={16}>
                <span style={{ fontFamily: MONO, fontSize: 24, color: C.mute, padding: "10px 20px", borderRadius: 999, boxShadow: `inset 0 0 0 1.5px ${C.hair}`, background: "rgba(255,255,255,0.04)" }}>{t}</span>
              </Rise>
            ))}
            <Rise f={f} at={sixty + 18} dy={16}>
              <span style={{ fontFamily: MONO, fontSize: 24, color: C.faint, padding: "10px 6px" }}>· typical monthly cost</span>
            </Rise>
          </div>
        </Box>
      </Box>

      <Box x={0} y={430} w={1920} style={{ opacity: 1 - point, transform: `scale(${mix(point, 1, 0.5)})`, filter: point > 0.02 ? `blur(${point * 14}px)` : undefined }}>
        <Words f={f} text="Or, one platform." at={[or, WD("t1", "one"), WD("t1", "platform")]} size={170} align="center" hi={["one"]} track={-0.05} />
      </Box>
      {/* Everything is pulled into one point of light before the drop. */}
      <Box x={960 - 300} y={540 - 300} w={600} h={600} style={{ borderRadius: 300, background: "radial-gradient(circle, #FFE1C2 0%, #F76D01 22%, transparent 62%)", opacity: point, transform: `scale(${mix(point, 0.1, 0.5)})` }} />
    </Shot>
  );
};
