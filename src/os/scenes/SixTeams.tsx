import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Boxes, Camera, Globe, Keyboard, PenLine, Search, Store, X, type LucideIcon } from "lucide-react";
import { FONT, P, fr, onHit } from "../base";
import { DarkSpace } from "../look";
import { Counter, SlamWord, SpokenLine } from "../kinetic";
import { AT, DROP, FB, W } from "../timeline";
import { EASE_IN, EASE_IO, Star, clamp, ramp } from "../ui";

/** Global frames for this act. */
const SIXTH = [0, 1, 2, 3, 4, 5];
export const SIX = {
  from: onHit(4.783) - 3,
  // "six" is spoken at ~7.37 s; the cards land on the eighth-notes after it, then each gets its price.
  cards: SIXTH.map((i) => FB(-19 + i / 2)),
  pills: SIXTH.map((i) => FB(-16 + i / 2)),
  say: AT.bye,
  // One team crossed out per eighth-note after "goodbye", the last on the first hit of the drum fill.
  kills: SIXTH.map((i) => FB(-6 + i / 2)),
  implode: FB(-3.5) + 4,
  point: DROP - 6,
};
const COSTS = [4500, 6500, 4200, 5500, 1900, 2400];
/** What is left of the bill after `n` teams are gone. */
const billAfter = (n: number) => 25000 - COSTS.slice(0, n).reduce((a, b) => a + b, 0);

const TEAMS: Array<{ title: string; sub: string; icon: LucideIcon; tint: string; cost: string }> = [
  { title: "Data entry team", sub: "Spreadsheets & SKU cleanup", icon: Keyboard, tint: "#F97316", cost: "$4,500" },
  { title: "SEO agency", sub: "Keywords & monthly retainers", icon: Search, tint: "#EC4899", cost: "$6,500" },
  { title: "Content writers", sub: "Descriptions, specs & FAQs", icon: PenLine, tint: "#A855F7", cost: "$4,200" },
  { title: "Photo studio", sub: "Shoots, retouching, lifestyle", icon: Camera, tint: "#38BDF8", cost: "$5,500" },
  { title: "Scraping tools", sub: "Proxies & image hunting", icon: Globe, tint: "#FACC15", cost: "$1,900" },
  { title: "PIM software", sub: "Seats, plugins & integrations", icon: Boxes, tint: "#FB7185", cost: "$2,400" },
];

const CX = 960;
const CY = 615;
const RX = 680;
const RY = 236;
const CARD_W = 404;
const CARD_H = 132;

/** Orbit angle (degrees): a slow drift, then everything spins in at the implosion. */
const spin = (frame: number) => {
  const t = frame - SIX.cards[0];
  const b = Math.max(0, frame - SIX.implode);
  return t * 0.22 + 0.5 * 0.5 * b * b;
};
/** 1 → 0 as everything is pulled into the centre. */
const pull = (frame: number) => 1 - ramp(frame, SIX.implode, SIX.point, EASE_IN);

const TeamCard: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const team = TEAMS[i];
  const land = SIX.cards[i];
  if (frame < land - 1) return null;
  const s = spring({ frame: frame - land, fps, config: { damping: 15, stiffness: 190, mass: 0.7 } });
  const theta = ((-90 + i * 60 + spin(frame)) * Math.PI) / 180;
  const depth = Math.sin(theta);
  const k = pull(frame);
  // On "Say goodbye" the orbit opens up and drops so the words and the bill have a clear band.
  const open = ramp(frame, SIX.say - 4, SIX.say + 10, EASE_IO);
  const ox = CX + RX * (1 + 0.12 * open) * k * Math.cos(theta);
  const oy = CY + 40 * open + RY * (1 + 0.26 * open) * k * depth;
  const fly = 1 - s;
  const x = ox + (ox - CX) * 1.6 * fly;
  const y = oy + (oy - CY) * 1.6 * fly - 220 * fly;
  const scale = (0.84 + 0.16 * (depth + 1) / 2) * (1 + 0.5 * fly) * (0.15 + 0.85 * k);
  const blur = Math.min(14, fly * 40 + (1 - k) * 10);
  const pill = frame - SIX.pills[i];
  const pillS = pill >= 0 ? spring({ frame: pill, fps, config: { damping: 11, stiffness: 320, mass: 0.5 } }) : 0;
  const kill = SIX.kills[i];
  const dead = frame >= kill ? spring({ frame: frame - kill, fps, config: { damping: 12, stiffness: 300 } }) : 0;
  const gone = ramp(frame, kill + 5, kill + 17, EASE_IN);
  if (gone >= 1) return null;
  const side = Math.cos(theta) < 0 ? -1 : 1;
  const Icon = team.icon;
  return (
    <div
      style={{
        position: "absolute",
        left: x - CARD_W / 2,
        top: y - CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        zIndex: Math.round(depth * 100) + 200,
        transform: `translate(${side * gone * 120}px, ${gone * 340}px) rotate(${side * gone * 24}deg) scale(${scale * (1 + 0.1 * dead - 0.25 * gone)})`,
        opacity: interpolate(s, [0, 0.3], [0, 1], clamp) * (0.72 + 0.28 * (depth + 1) / 2) * interpolate(k, [0, 0.15], [0, 1], clamp) * (1 - gone),
        filter: blur > 0.5 || gone > 0.05 ? `blur(${Math.max(blur, gone * 12).toFixed(1)}px)` : undefined,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 22,
          background: dead > 0 ? "linear-gradient(160deg, rgba(70,16,24,0.95) 0%, rgba(28,8,14,0.95) 100%)" : "linear-gradient(160deg, rgba(43,30,70,0.92) 0%, rgba(18,12,32,0.94) 100%)",
          border: `1.5px solid ${dead > 0 ? "rgba(255,77,77,0.7)" : `${team.tint}55`}`,
          boxShadow: `0 24px 50px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.08)`,
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "0 22px",
          fontFamily: FONT,
        }}
      >
        <div style={{ width: 64, height: 64, borderRadius: 18, flexShrink: 0, background: `${team.tint}22`, border: `1.5px solid ${team.tint}88`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={32} color={team.tint} strokeWidth={2} />
        </div>
        <div>
          <div style={{ fontSize: 31, fontWeight: 700, color: P.white, letterSpacing: -0.5 }}>{team.title}</div>
          <div style={{ fontSize: 19, fontWeight: 400, color: P.mute, marginTop: 3 }}>{team.sub}</div>
        </div>
      </div>
      {pillS > 0 && (
        <div
          style={{
            position: "absolute",
            right: -14,
            top: -18,
            padding: "7px 16px",
            borderRadius: 999,
            background: "linear-gradient(100deg, #FF4D2E 0%, #C40000 100%)",
            boxShadow: "0 10px 26px rgba(196,0,0,0.55)",
            fontFamily: FONT,
            fontSize: 21,
            fontWeight: 800,
            color: "white",
            transform: `scale(${pillS})`,
            whiteSpace: "nowrap",
          }}
        >
          −{team.cost}/mo
        </div>
      )}
      {dead > 0 && (
        <div style={{ position: "absolute", left: -18, top: "50%", marginTop: -26, width: 52, height: 52, borderRadius: "50%", background: P.red, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${dead})`, boxShadow: "0 8px 24px rgba(196,0,0,0.6)" }}>
          <X size={30} color="white" strokeWidth={3.2} />
        </div>
      )}
    </div>
  );
};

/** The store at the centre of it all; it gives way to the bill when the cost is named. */
const StoreOrb: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = W("hook", "store");
  if (frame < at - 1 || frame > AT.cost + 10) return null;
  const s = spring({ frame: frame - at, fps, config: { damping: 13, stiffness: 200, mass: 0.7 } });
  const leave = interpolate(frame, [AT.cost - 4, AT.cost + 8], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: CX - 120, top: CY - 120, width: 240, height: 240, transform: `scale(${s * (0.4 + 0.6 * leave)})`, opacity: leave, zIndex: 150 }}>
      {[0, 1, 2].map((r) => {
        const t = frame - at - r * 5;
        if (t < 0) return null;
        const p = interpolate(t, [0, 30], [0, 1], clamp);
        return <div key={r} style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid rgba(200,168,210,0.7)", transform: `scale(${1 + p * 1.4})`, opacity: (1 - p) * 0.7 }} />;
      })}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: "50%",
          background: "radial-gradient(circle at 34% 28%, #5B2BA8 0%, #2A1356 45%, #12082A 80%)",
          border: "1.5px solid rgba(200,168,210,0.45)",
          boxShadow: "0 0 90px rgba(124,58,237,0.5), inset 0 2px 0 rgba(255,255,255,0.15)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        }}
      >
        <Store size={84} color="white" strokeWidth={1.6} />
        <span style={{ fontFamily: FONT, fontSize: 24, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>Your store</span>
      </div>
    </div>
  );
};

/**
 * The bill: it rolls to $25,000 a month. On "Say goodbye" it rises out of the way and
 * drops by each team's price as that team is crossed out, down to $0, then is pulled in.
 */
const Bill: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = W("cost", "25");
  if (frame < at - 1) return null;
  const inS = spring({ frame: frame - at, fps, config: { damping: 14, stiffness: 210, mass: 0.7 } });
  const month = W("cost", "month");
  const unitS = spring({ frame: frame - month, fps, config: { damping: 14, stiffness: 240 } });
  const up = ramp(frame, SIX.say - 4, SIX.say + 10, EASE_IO);
  const k = pull(frame);
  let n = 0;
  SIX.kills.forEach((kf) => {
    if (frame >= kf) n++;
  });
  const hitS = n > 0 ? spring({ frame: frame - SIX.kills[n - 1], fps, config: { damping: 10, stiffness: 320, mass: 0.5 } }) : 1;
  const zero = n === 6 ? hitS : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: CY - 100, zIndex: 160, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${-up * 390 * k - (1 - k) * 95}px) scale(${(0.6 + 0.4 * inS) * (1 - up * 0.32) * (1 + (n > 0 ? 0.06 * (1 - hitS) : 0)) * (0.1 + 0.9 * k)})`, opacity: inS * interpolate(k, [0, 0.25], [0, 1], clamp) }}>
      <div style={{ position: "absolute", top: -80, width: 900, height: 360, background: `radial-gradient(ellipse at center, rgba(${zero > 0 ? "74,222,128" : "247,109,1"},0.32) 0%, transparent 65%)` }} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, position: "relative" }}>
        {n === 0 ? (
          <Counter from={0} to={25000} start={at} end={W("cost", "000") + 12} prefix="$" size={176} paint="fire" weight={900} />
        ) : (
          <Counter from={billAfter(n - 1)} to={billAfter(n)} start={SIX.kills[n - 1]} end={SIX.kills[n - 1] + 5} prefix="$" size={176} paint={zero > 0 ? undefined : "fire"} color={zero > 0 ? "#4ADE80" : undefined} weight={900} />
        )}
        <span style={{ fontFamily: FONT, fontSize: 64, fontWeight: 700, color: P.white, opacity: unitS, transform: `translateX(${(1 - unitS) * 30}px)`, display: "inline-block" }}>
          /month
        </span>
      </div>
      <div style={{ marginTop: 14, fontFamily: FONT, fontSize: 24, fontWeight: 600, letterSpacing: 6, color: "rgba(255,255,255,0.55)", textTransform: "uppercase", opacity: unitS * (1 - up) }}>
        just to keep the store running
      </div>
    </div>
  );
};

/**
 * 4.8–16 s. "Running an online store shouldn't take six teams." builds word by word;
 * the six teams snap into a 3D orbit around the store on the eighth-notes, each gets its
 * price and the bill rolls to $25,000 a month. On "Say goodbye" each team is crossed out
 * on the beat while the bill counts down to $0, then everything spirals into a point of light.
 */
export const SixTeams: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - SIX.from, fps, config: { damping: 20, stiffness: 120 } });
  const flash = interpolate(frame - SIX.from, [0, 7], [0.85, 0], clamp);
  const lineOut = interpolate(frame, [AT.cost - 6, AT.cost + 6], [1, 0], clamp);
  const push = interpolate(frame, [SIX.from, SIX.implode], [1, 1.1], clamp);
  const k = pull(frame);
  const dark = ramp(frame, SIX.implode, SIX.point);
  const pointS = ramp(frame, SIX.point - 10, DROP);
  return (
    <DarkSpace horizon={1010} glow={0.9 * (1 - dark)} beam={1 - dark}>
      <AbsoluteFill style={{ transform: `scale(${push * (1.16 - 0.16 * enter)}) rotate(${(1 - k) * 8}deg)` }}>
        <div style={{ position: "absolute", top: 118, left: 0, right: 0, opacity: lineOut, transform: `translateY(${(1 - lineOut) * -40}px)` }}>
          <SpokenLine
            size={80}
            words={[
              { text: "Running", at: W("hook", "Running") },
              { text: "an", at: W("hook", "an") },
              { text: "online", at: W("hook", "online") },
              { text: "store", at: W("hook", "store") },
            ]}
          />
          <SpokenLine
            size={80}
            color={P.lavender}
            style={{ marginTop: 6 }}
            words={[
              { text: "shouldn't", at: W("hook", "shouldn't") },
              { text: "take", at: W("hook", "take") },
              { text: "six", at: W("hook", "six"), paint: "fire" },
              { text: "teams.", at: W("hook", "teams"), paint: "fire" },
            ]}
          />
        </div>

        <StoreOrb />
        {TEAMS.map((_, i) => (
          <TeamCard key={i} i={i} />
        ))}
        <Bill />

        {frame >= SIX.say && (
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 400, transform: `scale(${0.1 + 0.9 * k})`, opacity: interpolate(k, [0, 0.25], [0, 1], clamp) }}>
            <div style={{ display: "flex", gap: 36 }}>
              <SlamWord text="Say" at={SIX.say} size={170} origin="right" />
              <SlamWord text="goodbye." at={W("bye", "goodbye")} size={170} paint="fire" origin="left" />
            </div>
          </AbsoluteFill>
        )}
      </AbsoluteFill>

      {frame >= SIX.point - 10 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", zIndex: 500 }}>
          <Star size={30 + pointS * 70} rotate={pointS * 45} glow={`rgba(247,109,1,${0.4 + 0.4 * pointS})`} />
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{ background: "white", opacity: flash, pointerEvents: "none" }} />
    </DarkSpace>
  );
};
