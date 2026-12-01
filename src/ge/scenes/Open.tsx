import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Crown, Search } from "lucide-react";
import { FONT, P, fr } from "../../os/base";
import { DarkSpace } from "../../os/look";
import { Counter, SlamWord, SpokenLine } from "../../os/kinetic";
import { EASE, EASE_IN, EASE_IO, Flash, Ripples, Star, clamp, ramp } from "../../os/ui";
import { LogoMark } from "../../components/Logo";
import { AT, SLAM, W } from "../timeline";
import { GEIcon } from "../parts";

const NICHES = [
  "Smartwatches", "Drones", "Speakers", "Monitors", "Keyboards", "Webcams", "Routers",
  "Gaming", "Cameras", "Earbuds", "Chargers", "Tablets", "Microphones", "Projectors",
  "Laptops", "Power banks", "Cases", "Headphones", "Cables", "Smart home", "Phones",
  "Lenses", "Controllers", "Mice", "Soundbars", "Trackers", "Hubs", "VR",
  "Printers", "Storage", "Lighting", "Wearables", "Docks", "E-readers", "Audio",
];
const COLS = 7;
const TW = 236;
const TH = 124;
const GAP = 16;

/** A perspective floor of niches; yours lights up, then the long tail around it follows. */
const Territory: React.FC<{ dominate: number }> = ({ dominate }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spin = interpolate(frame, [0, SLAM], [-6, 4]);
  return (
    <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 30%" }}>
      <div
        style={{
          position: "absolute",
          left: 960 - (COLS * TW + (COLS - 1) * GAP) / 2,
          top: 700 - (5 * TH + 4 * GAP) / 2,
          display: "grid",
          gridTemplateColumns: `repeat(${COLS}, ${TW}px)`,
          gap: GAP,
          transform: `rotateX(57deg) rotateZ(${spin}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        {NICHES.map((n, i) => {
          const r = Math.floor(i / COLS);
          const c = i % COLS;
          const d = Math.hypot(r - 2, c - 3);
          const hero = d === 0;
          const at = dominate + 3 + d * 4;
          const on = d <= 2.3 && frame >= at ? spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 220 } }) : 0;
          return (
            <div
              key={n}
              style={{
                height: TH,
                borderRadius: 20,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT,
                fontSize: hero ? 30 : 25,
                fontWeight: hero ? 800 : 600,
                color: hero && on > 0 ? "#052E16" : on > 0 ? "white" : "rgba(255,255,255,0.4)",
                background: hero && on > 0 ? "linear-gradient(100deg, #BEF264 0%, #4ADE80 45%, #10B981 100%)" : on > 0 ? `rgba(74,222,128,${0.1 + 0.12 * on})` : "rgba(255,255,255,0.035)",
                border: `1.5px solid ${on > 0 ? `rgba(74,222,128,${0.4 + 0.5 * on})` : "rgba(200,168,210,0.16)"}`,
                boxShadow: hero && on > 0 ? `0 0 ${60 * on}px rgba(74,222,128,0.7)` : undefined,
                transform: `translateZ(${hero ? on * 34 : on * 8}px)`,
              }}
            >
              {n}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** The traffic curve shooting up over the map, with visitors flowing along it. */
const Traffic: React.FC = () => {
  const frame = useCurrentFrame();
  const at = AT.traffic;
  if (frame < at - 2) return null;
  const draw = ramp(frame, at, W("traffic", "traffic") + 10, EASE_IO);
  const pts = [
    [180, 980],
    [900, 965],
    [1340, 720],
    [1750, 300],
  ];
  const bez = (t: number) => {
    const m = 1 - t;
    const k = [m * m * m, 3 * m * m * t, 3 * m * t * t, t * t * t];
    return [k.reduce((a, w, i) => a + w * pts[i][0], 0), k.reduce((a, w, i) => a + w * pts[i][1], 0)];
  };
  const d = `M ${pts[0][0]} ${pts[0][1]} C ${pts[1][0]} ${pts[1][1]}, ${pts[2][0]} ${pts[2][1]}, ${pts[3][0]} ${pts[3][1]}`;
  const tip = bez(draw);
  const label = ramp(frame, W("traffic", "massive"), W("traffic", "massive") + 10);
  return (
    <AbsoluteFill style={{ zIndex: 30 }}>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="ge-line" x1="0" x2="1">
            <stop offset="0" stopColor="#10B981" stopOpacity="0.3" />
            <stop offset="0.6" stopColor="#4ADE80" />
            <stop offset="1" stopColor="#BEF264" />
          </linearGradient>
          <linearGradient id="ge-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#4ADE80" stopOpacity="0.32" />
            <stop offset="1" stopColor="#4ADE80" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={`${d} L 1750 1080 L 180 1080 Z`} fill="url(#ge-area)" opacity={draw * draw} />
        <path d={d} fill="none" stroke="#4ADE80" strokeOpacity={0.25} strokeWidth={26} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        <path d={d} fill="none" stroke="url(#ge-line)" strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        {Array.from({ length: 16 }, (_, i) => {
          const t = ((frame - at) * 0.014 + i / 16) % 1;
          if (t > draw) return null;
          const [x, y] = bez(t);
          return <circle key={i} cx={x} cy={y} r={7} fill="white" opacity={0.85 * Math.sin(t * Math.PI)} />;
        })}
        {draw > 0.02 && <circle cx={tip[0]} cy={tip[1]} r={14} fill="#BEF264" />}
      </svg>
      <div style={{ position: "absolute", right: 300, top: 330, textAlign: "right", opacity: label, transform: `translateY(${(1 - label) * 20}px)` }}>
        <Counter from={0} to={248000} start={W("traffic", "massive")} end={W("traffic", "traffic") + 14} prefix="+" size={92} paint="grow" weight={900} />
        <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.75)", marginTop: 6 }}>new visitors / month</div>
      </div>
    </AbsoluteFill>
  );
};

export const HOOK = { from: 0, to: SLAM + 2 };

/**
 * 0–4.5 s, over the music's intro build: "Want to dominate your niche?" lights your
 * niche on a map of the market, "Capture massive new traffic?" fires a traffic curve up,
 * then the whole frame is pulled into a point for the slam.
 */
export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const dominate = W("hook", "dominate");
  const swap = ramp(frame, AT.traffic - 6, AT.traffic + 2, EASE_IO);
  const suck = ramp(frame, fr(4.02), SLAM, EASE_IN);
  const push = interpolate(frame, [0, SLAM], [1.02, 1.14]);
  const crown = frame >= dominate + 3 ? spring({ frame: frame - dominate - 3, fps: 30, config: { damping: 11, stiffness: 240 } }) : 0;
  return (
    <DarkSpace horizon={1120} glow={0.8 * (1 - suck)} beam={1 - suck}>
      <AbsoluteFill style={{ transform: `scale(${push * (1 + suck * 0.35)})`, opacity: 1 - suck, filter: suck > 0.05 ? `blur(${(suck * 10).toFixed(1)}px)` : undefined }}>
        <AbsoluteFill style={{ opacity: 1 - 0.55 * swap }}>
          <Territory dominate={dominate} />
          {crown > 0 && (
            <div style={{ position: "absolute", left: 960 - 46, top: 560, transform: `translateY(${(1 - crown) * -60}px) scale(${crown})`, zIndex: 20 }}>
              <div style={{ width: 92, height: 92, borderRadius: 26, background: "linear-gradient(140deg, #FDE68A, #F59E0B)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 18px 50px rgba(245,158,11,0.55)" }}>
                <Crown size={54} color="#5B3A00" strokeWidth={2.4} />
              </div>
            </div>
          )}
          <div style={{ position: "absolute", left: 960 - 120, top: 640 - 120, zIndex: 10 }}>
            <Ripples at={dominate + 3} size={240} color="rgba(74,222,128,0.7)" count={3} spread={2.6} />
          </div>
        </AbsoluteFill>
        <Traffic />
        <div style={{ position: "absolute", left: 0, right: 0, top: 130, zIndex: 50, opacity: 1 - swap, transform: `translateY(${-swap * 60}px)` }}>
          <SpokenLine
            size={104}
            weight={800}
            words={[
              { text: "Want", at: W("hook", "Want") },
              { text: "to", at: W("hook", "to") },
              { text: "dominate", at: dominate, paint: "grow" },
              { text: "your", at: W("hook", "your") },
              { text: "niche?", at: W("hook", "niche") },
            ]}
          />
        </div>
        {frame >= AT.traffic - 2 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 130, zIndex: 50 }}>
            <SpokenLine
              size={104}
              weight={800}
              words={[
                { text: "Capture", at: W("traffic", "Capture") },
                { text: "massive", at: W("traffic", "massive"), paint: "grow" },
                { text: "new", at: W("traffic", "new"), paint: "grow" },
                { text: "traffic?", at: W("traffic", "traffic"), paint: "grow" },
              ]}
            />
          </div>
        )}
      </AbsoluteFill>
      {suck > 0.4 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 900 }}>
          <Star size={20 + suck * 70} rotate={suck * 60} glow="rgba(74,222,128,0.7)" />
        </AbsoluteFill>
      )}
    </DarkSpace>
  );
};

/** Queries stream into the engine from the left; revenue streams out to the right. */
const SearchToRevenue: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const t = frame - at;
  const show = ramp(frame, at, at + 10);
  const QUERIES = ["noise cancelling headphones for flights", "65w usb c charger for macbook", "best earbuds for running", "kids headphones volume limit", "magsafe power bank"];
  const MONEY = ["+$349", "+$129", "+$86", "+$249", "+$59", "+$199"];
  return (
    <AbsoluteFill style={{ opacity: show, zIndex: 20 }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 808, height: 2, background: "linear-gradient(90deg, transparent 0%, rgba(200,168,210,0.35) 20%, rgba(74,222,128,0.6) 50%, rgba(74,222,128,0.35) 80%, transparent 100%)" }} />
      {QUERIES.map((q, i) => {
        const p = ((t * 0.011 + i / QUERIES.length) % 1);
        const x = -420 + p * 1380;
        const fade = Math.min(1, p * 6) * (1 - ramp(p, 0.78, 0.98, (v) => v));
        return (
          <div key={q} style={{ position: "absolute", left: x, top: 786, display: "flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 999, background: "rgba(255,255,255,0.94)", fontFamily: FONT, fontSize: 21, fontWeight: 600, color: P.ink, whiteSpace: "nowrap", opacity: fade, transform: `scale(${1 - ramp(p, 0.8, 1, (v) => v) * 0.6})` }}>
            <Search size={20} color="#6D28D9" />
            {q}
          </div>
        );
      })}
      {MONEY.map((m, i) => {
        const p = ((t * 0.013 + i / MONEY.length) % 1);
        const x = 1010 + p * 1000;
        const fade = Math.min(1, p * 8) * (1 - ramp(p, 0.75, 0.95, (v) => v));
        return (
          <div key={m + i} style={{ position: "absolute", left: x, top: 782, padding: "10px 22px", borderRadius: 999, background: "linear-gradient(100deg, #BEF264 0%, #4ADE80 45%, #10B981 100%)", fontFamily: FONT, fontSize: 26, fontWeight: 900, color: "#052E16", opacity: fade, transform: `scale(${0.6 + 0.4 * Math.min(1, p * 5)})` }}>
            {m}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 960 - 56, top: 808 - 56 }}>
        <GEIcon size={112} glow={1.2 + 0.3 * Math.sin(t / 5)} />
      </div>
    </AbsoluteFill>
  );
};

export const REVEAL = { from: SLAM - 1, to: AT.research + 2 };

/**
 * 4.5–10.5 s. The slam: the Growth Engine icon lands with a flash over the horizon,
 * "Meet the Growth Engine." builds, then the lockup lifts for "The AI that turns every
 * search into revenue." as queries flow into the engine and revenue flows out.
 */
export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - SLAM;
  const iconS = spring({ frame: t, fps, config: { damping: 12, stiffness: 170, mass: 0.8 } });
  const lift = ramp(frame, AT.tag - 10, AT.tag + 8, EASE_IO);
  const out = 1 - ramp(frame, REVEAL.to - 10, REVEAL.to, EASE_IN);
  const horizon = interpolate(t, [0, 40], [1180, 990], { ...clamp, easing: EASE });
  const push = interpolate(frame, [SLAM, REVEAL.to], [1, 1.08]);
  const byAt = W("meet", "engine") + 10;
  const byS = frame >= byAt ? spring({ frame: frame - byAt, fps, config: { damping: 16, stiffness: 200 } }) : 0;
  return (
    <DarkSpace horizon={horizon} glow={1.2}>
      <AbsoluteFill
        style={{
          opacity: interpolate(t, [0, 8, 70], [0, 1, 0.5], clamp) * out,
          background: `repeating-conic-gradient(from ${t * 0.2}deg at 50% 38%, rgba(220,255,230,0.06) 0deg 3deg, transparent 3deg 12deg)`,
          WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 50% 38%, black 0%, transparent 70%)",
          maskImage: "radial-gradient(ellipse 60% 70% at 50% 38%, black 0%, transparent 70%)",
        }}
      />
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: out }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 900, transform: `translateY(${-lift * 215}px) scale(${1 - lift * 0.42})`, transformOrigin: "50% 0%" }}>
          <div style={{ position: "absolute", left: 960 - 115, top: 190, transform: `scale(${0.3 + 0.7 * iconS})`, opacity: Math.min(1, iconS * 2) * (1 - lift) }}>
            <Ripples at={SLAM} size={230} color="rgba(74,222,128,0.75)" count={3} spread={2.4} />
            <GEIcon size={230} glow={1.3} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 470, textAlign: "center", opacity: ramp(frame, AT.meet - 2, AT.meet + 8) * (1 - lift), fontFamily: FONT, fontSize: 30, fontWeight: 600, letterSpacing: 16, color: P.lavender, textTransform: "uppercase" }}>
            Meet the
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", justifyContent: "center", gap: 36 }}>
            <SlamWord text="Growth" at={W("meet", "growth")} size={164} origin="right" />
            <SlamWord text="Engine" at={W("meet", "engine")} size={164} paint="grow" origin="left" />
          </div>
          {byS > 0 && (
            <div style={{ position: "absolute", left: 0, right: 0, top: 726, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: byS * (1 - lift), transform: `translateY(${(1 - byS) * 16}px)` }}>
              <span style={{ fontFamily: FONT, fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>by</span>
              <LogoMark height={40} />
              <span style={{ fontFamily: FONT, fontSize: 34, fontWeight: 700, color: "white", letterSpacing: -0.5 }}>Autommerce</span>
            </div>
          )}
        </div>
        {frame >= AT.tag - 1 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 380 }}>
            <SpokenLine
              size={92}
              weight={800}
              words={[
                { text: "The", at: W("tag", "The") },
                { text: "AI", at: W("tag", "AI") },
                { text: "that", at: W("tag", "that") },
                { text: "turns", at: W("tag", "turns") },
              ]}
            />
            <SpokenLine
              size={92}
              weight={800}
              style={{ marginTop: 4 }}
              words={[
                { text: "every", at: W("tag", "every"), paint: "arc" },
                { text: "search", at: W("tag", "search"), paint: "arc" },
                { text: "into", at: W("tag", "into") },
                { text: "revenue.", at: W("tag", "revenue"), paint: "grow" },
              ]}
            />
          </div>
        )}
        <SearchToRevenue at={W("tag", "turns")} />
      </AbsoluteFill>
      <Flash at={SLAM} dur={12} peak={1} />
    </DarkSpace>
  );
};
