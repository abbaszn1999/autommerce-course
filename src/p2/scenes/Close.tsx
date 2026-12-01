import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ArrowRight } from "lucide-react";
import { BEAT_S, C, FPS, GRAD, HIT, INOUT, MONO, fr, mix, seg, spr } from "../base";
import { Approve, Box, Cursor, Glass, Panel, Shot, Tick, Words } from "../kit";
import { AT, END, S, SAID, WD } from "../timeline";
import { AGENTS, Lockup } from "./Turn";

// ─── Any store, any industry ────────────────────────────────────────────────

const SHOPS = [
  { src: "perfume.jpg", name: "Beauty" },
  { src: "headphones.jpg", name: "Electronics" },
  { src: "armchair.jpg", name: "Furniture" },
  { src: "ring.jpg", name: "Jewellery" },
  { src: "serum.jpg", name: "Skincare" },
  { src: "handbag.jpg", name: "Fashion" },
] as const;
const TILE = 290;
const TILE_H = 392;

export const Industry: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.any;
  // The six stores land in quick pairs on the cut (a drum hit), and jump together on the next hit.
  const hits = [fr(HIT.any3), fr(HIT.any3) + 5, fr(HIT.any3) + 10];
  const jump = f >= fr(HIT.any4) ? Math.exp(-(f - fr(HIT.any4)) / 4) : 0;
  const swap = AT.a2;
  const yes = WD("a2", "yes");
  const button = swap + 2;
  const cam = seg(f, from, to, (t) => t);
  const bp = spr(f, button, { damping: 16, stiffness: 220 });

  return (
    <Shot from={from} to={to} enter="slide" exit="cut">
      <Box x={0} y={0} w={1920} h={1080} style={{ transform: `scale(${mix(cam, 1, 1.035)})`, transformOrigin: "40% 50%" }}>
        <Box x={110} y={300}>
          <Words f={f} text={"Any store.\nAny industry."} at={[WD("a1", "any"), WD("a1", "store"), WD("a1", "any", 1), WD("a1", "industry")]} size={118} hi={["industry."]} out={swap - 8} track={-0.045} />
        </Box>
        <Box x={110} y={270}>
          <Words f={f} text={"Nothing goes live\nwithout your yes."} at={[WD("a2", "nothing"), WD("a2", "goes"), WD("a2", "live"), WD("a2", "without"), WD("a2", "your"), yes]} size={94} hi={["yes."]} />
        </Box>
        <Box x={110} y={560} style={{ opacity: f >= button ? 1 : 0, transform: `scale(${mix(Math.min(1.04, bp), 0.7, 1)})`, transformOrigin: "0% 50%" }}>
          <Approve f={f} click={yes} w={330} h={96} size={38} label="Approve all" done="Approved" />
        </Box>

        {SHOPS.map((s, i) => {
          const at = hits[Math.floor(i / 2)] + (i % 2) * 4;
          const p = spr(f, at, { damping: 17, stiffness: 210 });
          const col = Math.floor(i / 2);
          const row = i % 2;
          const ok = yes + 2 + i * 2;
          const stamped = f >= ok;
          const sp = spr(f, ok, { damping: 13, stiffness: 260 });
          return (
            <Panel key={s.name} x={930 + col * (TILE + 20)} y={128 + row * (TILE_H + 20) + (col === 1 ? 26 : 0)} w={TILE} h={TILE_H} r={22} style={{ opacity: f >= at ? 1 : 0, transform: `translateY(${(1 - p) * 80 - jump * 14}px) scale(${mix(Math.min(1.02, p), 0.84, 1) + jump * 0.03 + (stamped ? (1 - Math.min(1, sp)) * 0.04 : 0)})`, boxShadow: stamped ? `0 0 0 4px ${C.okGlow}, 0 40px 80px -30px rgba(0,0,0,0.8)` : undefined }}>
              <Img src={staticFile(`p2/${s.src}`)} style={{ width: TILE, height: TILE, objectFit: "cover", display: "block" }} />
              <div style={{ height: TILE_H - TILE, display: "flex", alignItems: "center", padding: "0 20px", gap: 10 }}>
                <span style={{ fontSize: 30, fontWeight: 650, letterSpacing: "-0.025em" }}>{s.name}</span>
                <span style={{ flex: 1 }} />
                {stamped ? <Tick f={f} at={ok} size={40} /> : <span style={{ fontSize: 18, fontWeight: 650, color: "#A9530A", background: "#FFEFD9", padding: "6px 12px", borderRadius: 999, opacity: seg(f, swap, swap + 10) }}>Waiting</span>}
              </div>
            </Panel>
          );
        })}
      </Box>
      <Cursor f={f} pts={[{ f: button + 4, x: 620, y: 820 }, { f: yes - 3, x: 396, y: 640 }, { f: yes, x: 396, y: 640, click: true }]} to={to} size={1.2} />
    </Shot>
  );
};

// ─── Four teams of work, one subscription ───────────────────────────────────

export const Money: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.money;
  const slam = from;
  const one = fr(HIT.one);
  // The price keeps time with the track until the end card.
  const pulse = [1, 2, 3, 4].reduce((m, n) => {
    const at = one + Math.round(n * BEAT_S * FPS);
    return m + (f >= at ? Math.exp(-(f - at) / 4) : 0);
  }, 0);
  const a = spr(f, slam, { damping: 15, stiffness: 200 });
  const shrink = seg(f, one - 8, one + 6, INOUT);
  const b = spr(f, one, { damping: 14, stiffness: 190 });
  const strike = seg(f, one - 10, one + 2);

  return (
    <Shot from={from} to={to} enter="cut" exit="slide">
      <Box x={0} y={mix(shrink, 300, 14)} w={1920} style={{ textAlign: "center", opacity: f >= slam ? mix(shrink, 1, 0.5) : 0, transform: `scale(${mix(Math.min(1.03, a), 1.5, 1) * mix(shrink, 1, 0.42)})`, filter: a < 0.9 ? `blur(${(1 - a) * 12}px)` : undefined }}>
        <div style={{ fontFamily: MONO, fontSize: 38, letterSpacing: "0.24em", color: "rgba(255,255,255,0.78)" }}>FOUR TEAMS OF WORK</div>
        <div style={{ position: "relative", display: "inline-block", fontSize: 250, fontWeight: 750, letterSpacing: "-0.06em", lineHeight: 1.1, color: C.white }}>
          $25K–60K
          <span style={{ position: "absolute", left: "-3%", top: "53%", width: `${106 * strike}%`, height: 14, borderRadius: 7, background: C.red }} />
        </div>
        <div style={{ fontFamily: MONO, fontSize: 38, letterSpacing: "0.24em", color: "rgba(255,255,255,0.78)" }}>A MONTH · TYPICAL</div>
      </Box>

      <Box x={0} y={330} w={1920} style={{ textAlign: "center", opacity: f >= one ? 1 : 0, transform: `scale(${mix(Math.min(1.03, b), 1.6, 1) + pulse * 0.018})`, filter: b < 0.9 ? `blur(${(1 - b) * 14}px)` : undefined }}>
        <div style={{ fontFamily: MONO, fontSize: 38, letterSpacing: "0.24em", color: C.amber }}>ONE SUBSCRIPTION</div>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 26 }}>
          <span style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.03em", color: C.mute }}>from</span>
          <span style={{ fontSize: 330, fontWeight: 750, letterSpacing: "-0.065em", lineHeight: 1.12, padding: "0 10px", background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>$399</span>
          <span style={{ fontSize: 64, fontWeight: 600, letterSpacing: "-0.03em", color: C.mute }}>a month</span>
        </div>
        <div style={{ fontSize: 50, fontWeight: 600, letterSpacing: "-0.03em", color: C.white, opacity: seg(f, one + 8, one + 18), transform: `translateY(${(1 - seg(f, one + 8, one + 20)) * 18}px)` }}>All four agents.</div>
      </Box>
      <Box x={0} y={868} w={1920} style={{ display: "flex", justifyContent: "center", gap: 16 }}>
        {AGENTS.map((a, i) => {
          const at = one + Math.round((i + 1) * 0.5 * BEAT_S * FPS) + 8;
          const p = spr(f, at, { damping: 16, stiffness: 240 });
          return (
            <Glass key={a.n} h={84} r={42} style={{ display: "flex", alignItems: "center", gap: 14, padding: "0 30px 0 20px", opacity: f >= at ? 1 : 0, transform: `translateY(${(1 - p) * 40}px) scale(${mix(Math.min(1.04, p), 0.7, 1)})` }}>
              <span style={{ width: 48, height: 48, borderRadius: 14, background: `${a.color}26`, boxShadow: `inset 0 0 0 1.5px ${a.color}77`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <a.Icon size={26} color={a.color} />
              </span>
              <span style={{ fontSize: 31, fontWeight: 650, letterSpacing: "-0.025em", whiteSpace: "nowrap" }}>{a.name}</span>
            </Glass>
          );
        })}
      </Box>
    </Shot>
  );
};

// ─── End card ───────────────────────────────────────────────────────────────

export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const [from] = S.end;
  const cta = AT.e3;
  const click = SAID("e3") + 6;
  const cp = spr(f, cta, { damping: 16, stiffness: 200 });
  const press = seg(f, click - 3, click, (t) => t) * (1 - seg(f, click, click + 8, (t) => t));
  const ring = seg(f, click, click + 26);
  const cam = seg(f, from, END, (t) => t);
  const on = f >= click;
  const lift = seg(f, WD("e2", "Your") - 16, WD("e2", "Your") + 6, INOUT);

  return (
    <Shot from={from} to={END + 20} enter="slide" exit="cut">
      <Box x={0} y={0} w={1920} h={1080} style={{ transform: `scale(${mix(cam, 1, 1.04)})` }}>
        <Box x={0} y={mix(lift, 430, 168)} w={1920} style={{ transform: `scale(${mix(seg(f, from, from + 18), 1.12, 1.04) * mix(lift, 1, 0.77)})` }}>
          <Lockup reveal={seg(f, from + 2, from + 20)} />
        </Box>
        <Box x={0} y={408} w={1920}>
          <Words
            f={f}
            text={"Your whole ecommerce team.\nAs software."}
            at={[WD("e2", "Your"), WD("e2", "whole"), WD("e2", "e"), WD("e2", "team"), WD("e2", "as"), WD("e2", "software")]}
            size={112}
            align="center"
            hi={["As", "software."]}
            track={-0.045}
            lh={1.1}
          />
        </Box>
        <Box x={0} y={752} w={1920} style={{ display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", opacity: f >= cta ? 1 : 0, transform: `scale(${mix(Math.min(1.04, cp), 0.7, 1) * (1 - press * 0.06)})` }}>
            {on && ring < 1 ? <div style={{ position: "absolute", inset: 0, borderRadius: 60, border: "4px solid #FFB06B", opacity: (1 - ring) * 0.85, transform: `scale(${mix(ring, 1, 1.35)}, ${mix(ring, 1, 2.1)})` }} /> : null}
            <div style={{ height: 116, padding: "0 56px", borderRadius: 58, display: "flex", alignItems: "center", gap: 18, fontSize: 46, fontWeight: 650, letterSpacing: "-0.03em", color: on ? "#FFFFFF" : C.ink, background: on ? GRAD : "#FFFFFF", boxShadow: on ? "0 24px 70px -16px rgba(247,109,1,0.75)" : "0 24px 60px -20px rgba(255,255,255,0.35)" }}>
              Try it free for 14 days
              <ArrowRight size={44} strokeWidth={2.6} />
            </div>
          </div>
        </Box>
        <Box x={0} y={910} w={1920} style={{ textAlign: "center", fontFamily: MONO, fontSize: 34, letterSpacing: "0.14em", color: C.mute, opacity: seg(f, cta + 14, cta + 28) }}>autommerce.com</Box>
      </Box>
      <Cursor f={f} pts={[{ f: cta + 16, x: 1420, y: 980 }, { f: click - 3, x: 1216, y: 846 }, { f: click, x: 1216, y: 846, click: true }]} to={click + 34} size={1.2} />
      <AbsoluteFill style={{ background: "#09050F", opacity: seg(f, END - 14, END - 1, (t) => t) }} />
    </Shot>
  );
};
