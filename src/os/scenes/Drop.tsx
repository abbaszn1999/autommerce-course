import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Bot, Database, Images, LayoutTemplate, TrendingUp, type LucideIcon } from "lucide-react";
import { FIRE, FONT, P } from "../base";
import { Logo, LogoMark } from "../../components/Logo";
import { DarkSpace } from "../look";
import { SlamWord, SpokenLine } from "../kinetic";
import { AT, DROP, W } from "../timeline";
import { EASE, EASE_IN, EASE_IO, Flash, Ripples, Star, clamp, ramp } from "../ui";

export const REVEAL = { from: DROP, to: AT.hub + 8 };
export const HUB = { from: AT.hub - 8, to: AT.ci + 4, dive: AT.ci - 14 };

/** Light rays fanning out behind the logo, slowly turning. */
const Rays: React.FC<{ opacity: number; turn: number; y?: number }> = ({ opacity, turn, y = 44 }) => (
  <AbsoluteFill
    style={{
      opacity,
      background: `repeating-conic-gradient(from ${turn}deg at 50% ${y}%, rgba(255,236,220,0.07) 0deg 3deg, transparent 3deg 12deg)`,
      WebkitMaskImage: `radial-gradient(ellipse 60% 70% at 50% ${y}%, black 0%, transparent 70%)`,
      maskImage: `radial-gradient(ellipse 60% 70% at 50% ${y}%, black 0%, transparent 70%)`,
    }}
  />
);

/**
 * The drop (16 s): a white flash and starburst, light rays and a rising horizon, then the
 * real Autommerce logo builds from its pieces as "Meet Autommerce OS" is spoken; the OS
 * chip slams in on "OS", and the tagline builds word by word.
 */
export const Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - DROP;
  const horizon = interpolate(frame, [DROP, DROP + 45], [1180, 930], { ...clamp, easing: EASE });
  const glow = interpolate(frame, [DROP, DROP + 20, DROP + 60], [0.3, 1.5, 1.15], clamp);
  const burst = interpolate(t, [0, 12], [0, 1], clamp);
  const os = W("meet", "OS");
  const osS = frame >= os ? spring({ frame: frame - os, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } }) : 0;
  const lift = ramp(frame, AT.tag - 16, AT.tag + 6, EASE_IO);
  const out = interpolate(frame, [REVEAL.to - 14, REVEAL.to], [1, 0], clamp);
  const push = interpolate(frame, [DROP, REVEAL.to], [1, 1.12]);
  const float = lift * Math.sin((frame - AT.tag) / 20) * 8;
  const meetIn = ramp(frame, AT.meet - 2, AT.meet + 12);
  return (
    <DarkSpace horizon={horizon} glow={glow}>
      <Rays opacity={interpolate(t, [0, 10, 60], [0, 1, 0.55], clamp) * out} turn={t * 0.12} y={40 - lift * 14} />
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: out }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 78 - lift * 60, textAlign: "center", opacity: meetIn * (1 - lift), transform: `translateY(${(1 - meetIn) * 14}px)` }}>
          <span style={{ fontFamily: FONT, fontSize: 32, fontWeight: 600, letterSpacing: 20 - meetIn * 6, color: P.lavender, textTransform: "uppercase" }}>Meet</span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 620 - osS * 76,
            top: 128,
            width: 680,
            height: 680,
            transform: `translateY(${-lift * 205 + float}px) scale(${1 - lift * 0.36})`,
            transformOrigin: "50% 50%",
          }}
        >
          <Logo size={680} frame={t * 1.15 - 2} inverted showTagline={false} />
          {osS > 0 && (
            <div
              style={{
                position: "absolute",
                left: 652,
                top: 512,
                height: 100,
                padding: "0 26px",
                borderRadius: 24,
                backgroundImage: FIRE,
                display: "flex",
                alignItems: "center",
                fontFamily: FONT,
                fontSize: 72,
                fontWeight: 900,
                letterSpacing: 1,
                color: "white",
                boxShadow: "0 18px 50px rgba(247,109,1,0.55)",
                transform: `scale(${0.4 + 0.6 * osS}) rotate(${(1 - osS) * -12}deg)`,
                transformOrigin: "0% 50%",
              }}
            >
              OS
            </div>
          )}
        </div>
        {frame >= AT.tag - 1 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 640 }}>
            <SpokenLine
              size={86}
              words={[
                { text: "The", at: W("tag", "the") },
                { text: "all-in-one", at: W("tag", "all") },
                { text: "AI", at: W("tag", "AI") },
              ]}
            />
            <SpokenLine
              size={86}
              style={{ marginTop: 4 }}
              words={[
                { text: "operating", at: W("tag", "operating"), paint: "fire" },
                { text: "system", at: W("tag", "system"), paint: "fire" },
                { text: "for", at: W("tag", "for") },
                { text: "e-commerce.", at: W("tag", "e") },
              ]}
            />
          </div>
        )}
      </AbsoluteFill>
      {t < 16 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 900 }}>
          <Star size={80 + burst * 2400} rotate={burst * 60} glow="rgba(255,190,120,0.8)" style={{ opacity: 1 - burst }} />
        </AbsoluteFill>
      )}
      <Flash at={DROP} dur={12} peak={1} />
    </DarkSpace>
  );
};

type Engine = { name: string; tag: string; icon: LucideIcon; tint: string; angle: number };
export const ENGINES: Engine[] = [
  { name: "Catalog Intelligence", tag: "Data & enrichment", icon: Database, tint: "#F97316", angle: 234 },
  { name: "Visual Intelligence", tag: "Photos & storytelling", icon: Images, tint: "#38BDF8", angle: 306 },
  { name: "Growth Engine", tag: "SEO · AEO · GEO", icon: TrendingUp, tint: "#22C55E", angle: 18 },
  { name: "Store Assistant", tag: "Edits your store by chat", icon: Bot, tint: "#A78BFA", angle: 90 },
  { name: "Website Restructure", tag: "Header & navigation", icon: LayoutTemplate, tint: "#FB7185", angle: 162 },
];
const HX = 960;
const HY = 575;
const HRX = 570;
const HRY = 300;
const enginePos = (e: Engine, frame: number) => {
  const orbit = Math.max(0, frame - HUB.from) * 0.15;
  const a = ((e.angle + orbit + Math.sin(frame / 50) * 2) * Math.PI) / 180;
  return { x: HX + HRX * Math.cos(a), y: HY + HRY * Math.sin(a) + Math.sin(frame / 18 + e.angle) * 5 };
};

/** The OS app icon: the Autommerce mark on a glass tile. */
export const AppIcon: React.FC<{ size: number; glow?: number }> = ({ size, glow = 1 }) => (
  <div style={{ position: "relative", width: size, height: size }}>
    <div style={{ position: "absolute", inset: -size * 0.9, borderRadius: "50%", background: `radial-gradient(circle, rgba(247,109,1,${0.32 * glow}) 0%, rgba(124,58,237,${0.28 * glow}) 35%, transparent 70%)` }} />
    <div
      style={{
        position: "absolute",
        inset: 0,
        borderRadius: size * 0.26,
        background: "linear-gradient(150deg, #34196A 0%, #170A33 60%, #0E0620 100%)",
        border: "1.5px solid rgba(200,168,210,0.5)",
        boxShadow: "0 30px 80px rgba(0,0,0,0.55), inset 0 2px 0 rgba(255,255,255,0.16)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <LogoMark height={size * 0.56} />
    </div>
  </div>
);

const EngineChip: React.FC<{ e: Engine; at: number; scale?: number }> = ({ e, at, scale = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < at - 1) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 200, mass: 0.7 } });
  const { x, y } = enginePos(e, frame);
  const px = HX + (x - HX) * s;
  const py = HY + (y - HY) * s;
  const Icon = e.icon;
  return (
    <div
      style={{
        position: "absolute",
        left: px,
        top: py,
        transform: `translate(-50%, -50%) scale(${(0.3 + 0.7 * s) * scale})`,
        opacity: interpolate(s, [0, 0.3], [0, 1], clamp),
        display: "flex",
        alignItems: "center",
        gap: 16,
        padding: "16px 26px 16px 16px",
        borderRadius: 26,
        background: "linear-gradient(160deg, rgba(46,32,76,0.94) 0%, rgba(20,13,36,0.96) 100%)",
        border: `1.5px solid ${e.tint}77`,
        boxShadow: `0 24px 60px rgba(0,0,0,0.5), 0 0 40px ${e.tint}22, inset 0 1px 0 rgba(255,255,255,0.08)`,
        fontFamily: FONT,
        whiteSpace: "nowrap",
        zIndex: 20,
      }}
    >
      <div style={{ width: 62, height: 62, borderRadius: 18, background: `${e.tint}24`, border: `1.5px solid ${e.tint}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon size={32} color={e.tint} strokeWidth={2} />
      </div>
      <div>
        <div style={{ fontSize: 31, fontWeight: 700, color: "white", letterSpacing: -0.5 }}>{e.name}</div>
        <div style={{ fontSize: 18, fontWeight: 500, color: e.tint, marginTop: 2, letterSpacing: 0.4 }}>{e.tag}</div>
      </div>
    </div>
  );
};

/** Connectors from the icon to each engine, with data pulses flowing into the core. */
const Links: React.FC<{ lands: number[]; bright: number }> = ({ lands, bright }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 5 }}>
      <defs>
        <linearGradient id="link" x1="0" x2="1">
          <stop offset="0" stopColor="#C8A8D2" stopOpacity="0.15" />
          <stop offset="1" stopColor="#F76D01" stopOpacity="0.85" />
        </linearGradient>
      </defs>
      {ENGINES.map((e, i) => {
        const draw = ramp(frame, lands[i] + 4, lands[i] + 18);
        if (draw <= 0) return null;
        const { x, y } = enginePos(e, frame);
        const len = Math.hypot(x - HX, y - HY);
        const pulses = [0, 0.33, 0.66].map((o) => ((frame - lands[i]) / 40 + o) % 1);
        return (
          <g key={e.name}>
            <line x1={x} y1={y} x2={HX} y2={HY} stroke="url(#link)" strokeWidth={2 + bright * 2} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} opacity={0.55 + 0.45 * bright} />
            {draw >= 1 &&
              pulses.map((p, k) => (
                <circle key={k} cx={x + (HX - x) * p} cy={y + (HY - y) * p} r={4 + bright * 3} fill={e.tint} opacity={Math.sin(p * Math.PI)} />
              ))}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * 23.6–28.5 s. The OS hub: the logo becomes the app icon, five engines fly into a
 * pentagon around it with data flowing in. Captions swap on the spoken words:
 * "Five AI engines." / "One catalog." / "One memory." Then the camera dives into
 * Catalog Intelligence, whose chip opens out into the next scene.
 */
export const Hub: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - HUB.from, fps, config: { damping: 18, stiffness: 140 } });
  const fade = ramp(frame, HUB.from, HUB.from + 10);
  const lands = ENGINES.map((_, i) => W("hub", "Five") + 2 + i * 7);
  const catalog = W("hub", "One", 0);
  const memory = W("hub", "One", 1);
  const ring = ramp(frame, catalog, catalog + 20, EASE_IO);
  const memS = frame >= memory ? spring({ frame: frame - memory, fps, config: { damping: 10, stiffness: 200 } }) : 0;
  const dive = ramp(frame, HUB.dive, HUB.to, EASE_IN);
  const ci = enginePos(ENGINES[0], frame);
  const caption =
    frame >= memory ? (
      <div style={{ display: "flex", gap: 30 }}>
        <SlamWord text="One" at={memory} size={104} origin="right" />
        <SlamWord text="memory." at={W("hub", "memory")} size={104} paint="fire" origin="left" />
      </div>
    ) : frame >= catalog ? (
      <div style={{ display: "flex", gap: 30 }}>
        <SlamWord text="One" at={catalog} size={104} origin="right" />
        <SlamWord text="catalog." at={W("hub", "catalog")} size={104} paint="fire" origin="left" />
      </div>
    ) : (
      <SpokenLine
        size={104}
        weight={800}
        words={[
          { text: "Five", at: W("hub", "Five"), paint: "fire" },
          { text: "AI", at: W("hub", "AI") },
          { text: "engines.", at: W("hub", "engines") },
        ]}
      />
    );
  return (
    <DarkSpace horizon={1045} glow={1}>
      <AbsoluteFill style={{ opacity: fade, transform: `scale(${(1 + dive * 2.6) * (1.06 - 0.06 * enter) * (1 + 0.05 * ramp(frame, HUB.from, HUB.dive))})`, transformOrigin: `${(ci.x / 1920) * 100}% ${(ci.y / 1080) * 100}%` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", zIndex: 30, opacity: 1 - dive }}>{caption}</div>
        <Links lands={lands} bright={memS} />
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, zIndex: 6 }}>
          <ellipse cx={HX} cy={HY} rx={190} ry={190} fill="none" stroke="rgba(247,109,1,0.7)" strokeWidth={2.5} strokeDasharray={1200} strokeDashoffset={1200 * (1 - ring)} />
          <ellipse cx={HX} cy={HY} rx={230} ry={230} fill="none" stroke="rgba(200,168,210,0.35)" strokeWidth={1.5} strokeDasharray="6 10" opacity={ring} transform={`rotate(${frame * 0.4} ${HX} ${HY})`} />
        </svg>
        <div style={{ position: "absolute", left: HX - 120, top: HY - 120, zIndex: 10, transform: `scale(${0.6 + 0.4 * enter + memS * 0.08})` }}>
          <Ripples at={memory} size={240} color="rgba(247,109,1,0.75)" count={4} spread={2.4} />
          <AppIcon size={240} glow={1 + memS * 0.6} />
        </div>
        {ENGINES.map((e, i) => (
          <EngineChip key={e.name} e={e} at={lands[i]} scale={i === 0 ? 1 + dive * 0.3 : 1} />
        ))}
      </AbsoluteFill>
      {dive > 0 && (
        <AbsoluteFill
          style={{
            background: P.paper,
            clipPath: `circle(${dive * dive * 2400}px at ${ci.x}px ${ci.y}px)`,
            zIndex: 950,
          }}
        />
      )}
    </DarkSpace>
  );
};
