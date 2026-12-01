import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowRight, Boxes, Camera, Check, Globe, Keyboard, PenLine, Search, Sparkles, type LucideIcon } from "lucide-react";
import { FIRE, FONT, P } from "../base";
import { Logo } from "../../components/Logo";
import { DarkSpace } from "../look";
import { Counter, SlamWord, SpokenLine } from "../kinetic";
import { AT, END, W } from "../timeline";
import { EASE, EASE_IN, EASE_IO, Flash, Ripples, clamp, ramp } from "../ui";
import { AppIcon, ENGINES } from "./Drop";

export const FIN = { from: AT.end1 - 6, to: END };
export const FIN_T = {
  one: AT.end1,
  system: W("end1", "system"),
  bill: W("end1", "25"),
  month: W("end1", "month"),
  saved: W("end1", "saved"),
  bye: AT.end2,
  busy: W("end2", "busy"),
  welcome: W("end2", "Welcome"),
  os: W("end2", "OS"),
};

const TEAMS: Array<{ t: string; icon: LucideIcon; tint: string }> = [
  { t: "Data entry", icon: Keyboard, tint: "#F97316" },
  { t: "SEO agency", icon: Search, tint: "#EC4899" },
  { t: "Copywriters", icon: PenLine, tint: "#A855F7" },
  { t: "Photo studio", icon: Camera, tint: "#38BDF8" },
  { t: "Scrapers", icon: Globe, tint: "#FACC15" },
  { t: "PIM tools", icon: Boxes, tint: "#FB7185" },
];

/** "One operating system": the five engines pour into one icon. */
const OneOS: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame > FIN_T.bye + 4) return null;
  const merge = ramp(frame, FIN_T.one + 8, FIN_T.system + 2, EASE_IN);
  const burst = frame >= FIN_T.system ? spring({ frame: frame - FIN_T.system, fps, config: { damping: 11, stiffness: 200 } }) : 0;
  const up = ramp(frame, FIN_T.bill - 10, FIN_T.bill + 6, EASE_IO);
  const out = 1 - ramp(frame, FIN_T.bye - 8, FIN_T.bye + 2);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 96, opacity: 1 - up }}>
        <SpokenLine
          size={100}
          words={[
            { text: "One", at: FIN_T.one },
            { text: "operating", at: W("end1", "operating"), paint: "fire" },
            { text: "system.", at: FIN_T.system, paint: "fire" },
          ]}
        />
      </div>
      {ENGINES.map((e, i) => {
        const a = (e.angle * Math.PI) / 180;
        const r = 1 - merge;
        const x = 960 + 570 * Math.cos(a) * r;
        const y = 575 + 300 * Math.sin(a) * r;
        const Icon = e.icon;
        return (
          <div key={e.name} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${0.4 + 0.6 * r})`, opacity: r > 0.02 ? 1 : 0, display: "flex", alignItems: "center", gap: 14, padding: "14px 22px 14px 14px", borderRadius: 24, background: "rgba(30,20,52,0.95)", border: `1.5px solid ${e.tint}88`, fontFamily: FONT, whiteSpace: "nowrap", zIndex: 5, filter: merge > 0.2 ? `blur(${(merge * 6).toFixed(1)}px)` : undefined }}>
            <div style={{ width: 54, height: 54, borderRadius: 16, background: `${e.tint}24`, border: `1.5px solid ${e.tint}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={28} color={e.tint} />
            </div>
            <span style={{ fontSize: 28, fontWeight: 700, color: "white" }}>{e.name}</span>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 960 - 130, top: 575 - 130 - up * 250, zIndex: 10, transform: `scale(${(1 + burst * 0.12) * (1 - up * 0.35)})` }}>
        <Ripples at={FIN_T.system} size={260} color="rgba(247,109,1,0.8)" count={4} spread={2.6} />
        <AppIcon size={260} glow={1 + burst} />
      </div>
    </AbsoluteFill>
  );
};

/** The bill from the opening comes back, struck through, and flips to green: saved. */
const Saved: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < FIN_T.bill - 2 || frame > FIN_T.bye + 4) return null;
  const s = spring({ frame: frame - FIN_T.bill, fps, config: { damping: 14, stiffness: 200 } });
  const strike = ramp(frame, FIN_T.saved - 10, FIN_T.saved, EASE_IO);
  const flip = frame >= FIN_T.saved ? spring({ frame: frame - FIN_T.saved, fps, config: { damping: 11, stiffness: 230 } }) : 0;
  const out = 1 - ramp(frame, FIN_T.bye - 8, FIN_T.bye + 2);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", opacity: s * out, transform: `scale(${0.7 + 0.3 * s})`, zIndex: 20 }}>
      <div style={{ position: "absolute", top: -80, width: 1100, height: 380, background: `radial-gradient(ellipse, rgba(${flip > 0 ? "34,197,94" : "247,109,1"},0.3) 0%, transparent 65%)` }} />
      <div style={{ position: "relative", display: "flex", alignItems: "baseline", gap: 18 }}>
        <Counter from={0} to={25000} start={FIN_T.bill} end={FIN_T.bill + 22} prefix="$" size={190} weight={900} paint={flip > 0.5 ? "#4ADE80" : "fire"} />
        <span style={{ fontFamily: FONT, fontSize: 66, fontWeight: 700, color: "white", opacity: ramp(frame, FIN_T.month - 2, FIN_T.month + 8) }}>/month</span>
        <div style={{ position: "absolute", left: -20, right: -20, top: "52%", height: 10, borderRadius: 5, background: "#FF4D4D", transformOrigin: "0% 50%", transform: `scaleX(${strike * (1 - flip)})`, boxShadow: "0 0 20px rgba(255,77,77,0.7)" }} />
      </div>
      {flip > 0 && (
        <div style={{ position: "relative", marginTop: 26, display: "flex", alignItems: "center", gap: 14, padding: "16px 34px", borderRadius: 999, background: "#16A34A", color: "white", fontFamily: FONT, fontSize: 44, fontWeight: 900, letterSpacing: 4, transform: `scale(${flip})`, boxShadow: "0 20px 60px rgba(22,163,74,0.55)" }}>
          <Check size={40} strokeWidth={3.5} /> SAVED
        </div>
      )}
    </div>
  );
};

/** "Say goodbye to busywork": the six teams fly off screen. */
const Busywork: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < FIN_T.bye - 2 || frame > FIN_T.welcome + 4) return null;
  const through = ramp(frame, FIN_T.welcome - 4, FIN_T.welcome + 4, EASE_IN);
  return (
    <AbsoluteFill style={{ opacity: 1 - through }}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", transform: `translateY(-120px) scale(${1 + through * 0.6})`, filter: through > 0.05 ? `blur(${(through * 14).toFixed(1)}px)` : undefined }}>
        <div style={{ display: "flex", gap: 34 }}>
          <SlamWord text="Say" at={FIN_T.bye} size={150} origin="right" />
          <SlamWord text="goodbye" at={W("end2", "goodbye")} size={150} origin="left" />
        </div>
        <div style={{ display: "flex", gap: 34, marginTop: 10 }}>
          <SlamWord text="to" at={W("end2", "to")} size={150} origin="right" />
          <SlamWord text="busywork." at={FIN_T.busy} size={150} paint="fire" origin="left" />
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: 800, display: "flex", justifyContent: "center", gap: 20 }}>
        {TEAMS.map((t, i) => {
          const s = spring({ frame: frame - FIN_T.bye - i * 2, fps, config: { damping: 15, stiffness: 220 } });
          const go = ramp(frame, FIN_T.busy + i * 2, FIN_T.busy + i * 2 + 14, EASE_IN);
          const dir = i < 3 ? -1 : 1;
          const Icon = t.icon;
          return (
            <div key={t.t} style={{ display: "flex", alignItems: "center", gap: 14, padding: "18px 26px", borderRadius: 24, background: "rgba(36,26,58,0.95)", border: `1.5px solid ${t.tint}66`, fontFamily: FONT, opacity: s * (1 - go), transform: `translate(${go * dir * (700 + i * 40)}px, ${-go * 300}px) rotate(${go * dir * 30}deg) scale(${0.6 + 0.4 * s})`, filter: go > 0.1 ? `blur(${(go * 10).toFixed(1)}px)` : undefined }}>
              <Icon size={32} color={t.tint} />
              <span style={{ fontSize: 30, fontWeight: 700, color: "white", textDecoration: "line-through", textDecorationColor: "#FF4D4D", textDecorationThickness: 3 }}>{t.t}</span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** "Welcome to Autommerce OS": the logo returns over the horizon, then the call to action. */
const Welcome: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < FIN_T.welcome - 2) return null;
  const t = frame - FIN_T.welcome;
  const osS = frame >= FIN_T.os ? spring({ frame: frame - FIN_T.os, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } }) : 0;
  const tag = ramp(frame, FIN_T.os + 14, FIN_T.os + 30);
  const cta = spring({ frame: frame - FIN_T.os - 28, fps, config: { damping: 14, stiffness: 180 } });
  const push = interpolate(frame, [FIN_T.welcome, END], [1, 1.08]);
  const pulse = 1 + 0.025 * Math.max(0, Math.sin((frame - FIN_T.os - 40) / 9));
  return (
    <AbsoluteFill style={{ transform: `scale(${push})` }}>
      <AbsoluteFill style={{ opacity: ramp(frame, FIN_T.welcome, FIN_T.welcome + 3) }}>
      <AbsoluteFill
        style={{
          opacity: interpolate(t, [0, 10, 60], [0, 1, 0.6], clamp),
          background: `repeating-conic-gradient(from ${t * 0.22}deg at 50% 34%, rgba(255,236,220,0.06) 0deg 3deg, transparent 3deg 12deg)`,
          WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 50% 34%, black 0%, transparent 70%)",
          maskImage: "radial-gradient(ellipse 60% 70% at 50% 34%, black 0%, transparent 70%)",
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: 60, textAlign: "center", opacity: ramp(frame, FIN_T.welcome, FIN_T.welcome + 10), fontFamily: FONT, fontSize: 30, fontWeight: 600, letterSpacing: 14, color: P.lavender, textTransform: "uppercase" }}>
        Welcome to
      </div>
      <div style={{ position: "absolute", left: 660 - osS * 70, top: 92, width: 600, height: 600 }}>
        <Logo size={600} frame={t * 1.6 + 14} inverted showTagline={false} />
        {osS > 0 && (
          <div style={{ position: "absolute", left: 575, top: 452, height: 90, padding: "0 24px", borderRadius: 22, backgroundImage: FIRE, display: "flex", alignItems: "center", fontFamily: FONT, fontSize: 64, fontWeight: 900, color: "white", boxShadow: "0 18px 50px rgba(247,109,1,0.55)", transform: `scale(${0.4 + 0.6 * osS}) rotate(${(1 - osS) * -12}deg)`, transformOrigin: "0% 50%" }}>
            OS
          </div>
        )}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 700, textAlign: "center", fontFamily: FONT, fontSize: 40, fontWeight: 600, color: "rgba(255,255,255,0.9)", opacity: tag, transform: `translateY(${(1 - tag) * 16}px)` }}>
        The all-in-one AI e-commerce operating system
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 772, display: "flex", justifyContent: "center", gap: 14, opacity: tag }}>
        {ENGINES.map((e) => (
          <span key={e.name} style={{ padding: "8px 18px", borderRadius: 999, background: "rgba(255,255,255,0.07)", border: `1px solid ${e.tint}66`, fontFamily: FONT, fontSize: 19, fontWeight: 700, color: "white" }}>{e.name}</span>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 862, display: "flex", justifyContent: "center", opacity: cta, transform: `translateY(${(1 - cta) * 40}px) scale(${(0.85 + 0.15 * cta) * pulse})` }}>
        <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 18, padding: "24px 50px", borderRadius: 999, backgroundImage: FIRE, boxShadow: "0 24px 70px rgba(247,109,1,0.55), 0 0 0 2px rgba(255,255,255,0.25)", fontFamily: FONT, fontSize: 40, fontWeight: 800, color: "white" }}>
          <Sparkles size={34} color="white" /> Book your free demo <ArrowRight size={36} color="white" />
          <div style={{ position: "absolute", top: 0, bottom: 0, width: 120, left: `${((frame - FIN_T.os) % 50) * 3.2 - 20}%`, background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)" }} />
        </div>
      </div>
      </AbsoluteFill>
      <Flash at={FIN_T.welcome} dur={12} peak={0.95} />
    </AbsoluteFill>
  );
};

/** 86.7–100 s: one OS, the bill saved, goodbye to busywork, and the logo with the call to action. */
export const Finale: React.FC = () => {
  const frame = useCurrentFrame();
  const welcome = frame >= FIN_T.welcome;
  const horizon = welcome ? interpolate(frame, [FIN_T.welcome, FIN_T.welcome + 40], [1150, 960], { ...clamp, easing: EASE }) : 1050;
  return (
    <AbsoluteFill style={{ opacity: ramp(frame, FIN.from, FIN.from + 8) }}>
      <DarkSpace horizon={horizon} glow={welcome ? 1.3 : 0.9}>
        <OneOS />
        <Saved />
        <Busywork />
        <Welcome />
      </DarkSpace>
    </AbsoluteFill>
  );
};
