import React from "react";
import { Img, staticFile, useCurrentFrame } from "remotion";
import { Megaphone, Search, Sparkles, Table2 } from "lucide-react";
import { BEAT, C, GRAD, INOUT, MONO, mix, seg, spr } from "../base";
import { Box, Glass, Shot, Words } from "../kit";
import { S, WD } from "../timeline";

export const AGENTS = [
  { n: "01", name: "Catalog Intelligence", role: "Product data, galleries and landing pages", Icon: Table2, color: C.cat },
  { n: "02", name: "Vera", role: "Data, collections, SEO and blog, in your store", Icon: Sparkles, color: C.vera },
  { n: "03", name: "Google Ads", role: "Research, campaigns and optimisation", Icon: Search, color: C.google },
  { n: "04", name: "Meta Ads", role: "Calendar, creatives and campaigns", Icon: Megaphone, color: C.meta },
] as const;
const CARD_W = 420;
const GAP = 22;
const X0 = (1920 - (CARD_W * 4 + GAP * 3)) / 2;

/** The wordmark as type: mark, name and a gradient "OS". */
export const Lockup: React.FC<{ reveal?: number; size?: number }> = ({ reveal = 1, size = 1 }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${size})` }}>
    <Img src={staticFile("p2/autommerce-natural.png")} style={{ height: 168, filter: "drop-shadow(0 0 50px rgba(247,109,1,0.45))" }} />
    <div style={{ maxWidth: reveal * 1100, overflow: "hidden", opacity: Math.min(1, reveal * 2), whiteSpace: "nowrap", display: "flex", alignItems: "baseline" }}>
      <span style={{ fontSize: 132, fontWeight: 700, letterSpacing: "-0.05em", color: C.white, paddingLeft: 38, lineHeight: 1.25 }}>Autommerce</span>
      <span style={{ fontSize: 132, fontWeight: 700, letterSpacing: "-0.05em", paddingLeft: 30, paddingRight: 8, lineHeight: 1.25, background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>OS</span>
    </div>
  </div>
);

/** 0:16 — the drop. The logo lands, then the four agents arrive on the beat. */
export const Turn: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.turn;
  const hit = spr(f, from, { damping: 13, stiffness: 170, mass: 0.9 });
  const flash = 1 - seg(f, from, from + 12);
  const ring = seg(f, from, from + 34);
  const reveal = seg(f, from + 9, from + 30);
  const four = WD("t2", "Four");
  const lift = seg(f, four - 14, four + 8, INOUT);
  const push = seg(f, from, to, (t) => t);

  return (
    <Shot from={from} to={to} enter="cut" exit="slide">
      <Box x={0} y={0} w={1920} h={1080} style={{ transform: `scale(${mix(push, 1, 1.03)})`, transformOrigin: "50% 50%" }}>
        {ring < 1 ? <Box x={960 - 500} y={540 - 500} w={1000} h={1000} style={{ borderRadius: 500, border: "4px solid #FFB06B", opacity: (1 - ring) * 0.7, transform: `scale(${mix(ring, 0.1, 1.7)})` }} /> : null}
        <Box x={0} y={mix(lift, 430, 96)} w={1920} style={{ transform: `scale(${mix(hit, 1.7, 1) * mix(lift, 1, 0.56)})`, opacity: Math.min(1, hit * 3) }}>
          <Lockup reveal={reveal} />
        </Box>

        <Box x={0} y={330} w={1920}>
          <Words
            f={f}
            text="Four AI agents that run your entire store."
            at={[four, WD("t2", "AI"), WD("t2", "agents"), WD("t2", "that"), WD("t2", "run"), WD("t2", "your"), WD("t2", "entire"), WD("t2", "store")]}
            size={80}
            align="center"
            hi={["Four", "AI", "agents"]}
          />
        </Box>

        {AGENTS.map((a, i) => {
          const at = BEAT(4 + i);
          const p = spr(f, at, { damping: 17, stiffness: 200 });
          return (
            <Box key={a.n} x={X0 + i * (CARD_W + GAP)} y={520} w={CARD_W} h={330} style={{ opacity: seg(f, at, at + 6, (t) => t), transform: `translateY(${(1 - p) * 70}px) scale(${mix(Math.min(p, 1), 0.9, 1)})` }}>
              <Glass w={CARD_W} h={330} style={{ padding: 32, boxSizing: "border-box", overflow: "hidden" }}>
                <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 4, background: a.color, boxShadow: `0 0 40px 6px ${a.color}` }} />
                <div style={{ position: "absolute", left: -60, top: -120, width: 320, height: 260, background: `radial-gradient(circle, ${a.color}33 0%, transparent 70%)` }} />
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ width: 72, height: 72, borderRadius: 20, background: `${a.color}26`, boxShadow: `inset 0 0 0 1.5px ${a.color}66`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <a.Icon size={38} color={a.color} strokeWidth={2.1} />
                  </span>
                  <span style={{ fontFamily: MONO, fontSize: 22, letterSpacing: "0.2em", color: C.faint }}>AGENT {a.n}</span>
                </div>
                <div style={{ fontSize: 36, fontWeight: 650, letterSpacing: "-0.03em", marginTop: 34, whiteSpace: "nowrap" }}>{a.name}</div>
                <div style={{ fontSize: 26, lineHeight: 1.3, color: C.mute, marginTop: 12 }}>{a.role}</div>
              </Glass>
            </Box>
          );
        })}
      </Box>
      <Box x={0} y={0} w={1920} h={1080} style={{ background: "radial-gradient(circle at 50% 50%, #FFFFFF 0%, #FFB06B 30%, rgba(247,109,1,0.4) 60%, transparent 85%)", opacity: flash * 0.9, mixBlendMode: "screen" }} />
    </Shot>
  );
};
