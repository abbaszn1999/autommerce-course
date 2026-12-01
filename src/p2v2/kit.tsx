import React from "react";
import { AbsoluteFill, Img, interpolateColors, staticFile, useCurrentFrame } from "remotion";
import { Check } from "lucide-react";
import { C, FONT, GRAD, H, IN, INOUT, MONO, OUT, W, mix, rand, seg, spr } from "./base";
import { S } from "./timeline";

// ─── The stage: one dark room for the whole film ────────────────────────────

/** Glow colours through the film: each agent brings its own light. */
const TINT_AT = [0, S.teams[0], S.turn[0] - 8, S.turn[0] + 6, S.enrich[0], S.chat[0], S.google[0], S.metaPlan[0], S.any[0], S.money[0], S.end[0]];
const WARM = ["#3A0B10", "#5C1A08", "#5C1A08", "#F76D01", "#E0660C", "#7C3FE0", "#E8463C", "#C99AE6", "#F76D01", "#F0413A", "#F76D01"];
const COOL = ["#150A30", "#2A0F5C", "#2A0F5C", "#5A27C9", "#3A1A80", "#3A1A80", "#3A1466", "#4A1D96", "#4A1D96", "#3A1A80", "#5A27C9"];
const GLOW = [0.34, 0.42, 0.3, 0.7, 0.5, 0.5, 0.5, 0.5, 0.5, 0.55, 0.62];

export const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const warm = interpolateColors(f, TINT_AT, WARM);
  const cool = interpolateColors(f, TINT_AT, COOL);
  let glow = GLOW[GLOW.length - 1];
  for (let i = 0; i < TINT_AT.length - 1; i++) {
    if (f < TINT_AT[i + 1]) {
      glow = mix(seg(f, TINT_AT[i], TINT_AT[i + 1], (t) => t), GLOW[i], GLOW[i + 1]);
      break;
    }
  }
  const ax = 1420 + 110 * Math.sin(f / 97);
  const ay = 250 + 70 * Math.cos(f / 131);
  const bx = 420 + 120 * Math.cos(f / 113);
  const by = 830 + 60 * Math.sin(f / 89);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: glow, background: `radial-gradient(900px 700px at ${ax}px ${ay}px, ${warm} 0%, transparent 70%)` }} />
      <AbsoluteFill style={{ opacity: glow * 0.95, background: `radial-gradient(1000px 760px at ${bx}px ${by}px, ${cool} 0%, transparent 72%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.085) 1.2px, transparent 1.6px)",
          backgroundSize: "40px 40px",
          backgroundPosition: `${(f * 0.12) % 40}px ${(f * 0.07) % 40}px`,
          WebkitMaskImage: "radial-gradient(1100px 620px at 50% 50%, black 0%, transparent 100%)",
          maskImage: "radial-gradient(1100px 620px at 50% 50%, black 0%, transparent 100%)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(1500px 900px at 50% 50%, transparent 55%, rgba(0,0,0,0.55) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Moving film grain over everything: it stops flat gradients banding. */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.07 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile("promo/grain.png")})`,
        backgroundSize: "512px 512px",
        backgroundPosition: `${Math.floor(rand(f) * 512)}px ${Math.floor(rand(f + 99) * 512)}px`,
        mixBlendMode: "overlay",
        opacity,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── Shots and transitions ──────────────────────────────────────────────────

type Edge = "push" | "slide" | "cut" | "fade";
/** Frames a shot keeps moving after its cut, while the next one is already arriving. */
const TAIL = 5;
/**
 * A shot on screen from `from` to `to`. Inside a chapter the cut is a push through: the outgoing
 * shot flies past the camera while the next settles in from behind. Between chapters it is a slide:
 * the old shot leaves to the left as the new one arrives from the right. Both are over in a third of a second.
 */
export const Shot: React.FC<{ from: number; to: number; enter?: Edge; exit?: Edge; children: React.ReactNode }> = ({ from, to, enter = "push", exit = "push", children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + (exit === "cut" ? 0 : TAIL)) return null;
  const pin = enter === "cut" ? 1 : seg(f, from, from + (enter === "push" ? 10 : 9));
  const pout = exit === "cut" ? 0 : seg(f, to - 2, to + TAIL, IN);
  const scale = (enter === "push" ? mix(pin, 0.93, 1) : 1) * (exit === "push" ? mix(pout, 1, 1.14) : 1);
  const x = (enter === "slide" ? (1 - pin) * 150 : 0) - (exit === "slide" ? pout * 190 : 0);
  const blur = (enter === "push" || enter === "slide" ? (1 - pin) * 12 : 0) + (exit === "push" || exit === "slide" ? pout * 16 : 0);
  const fadeIn = enter === "cut" ? 1 : Math.min(1, pin * 1.6);
  return (
    <AbsoluteFill style={{ opacity: fadeIn * (1 - pout), transform: `translateX(${x}px) scale(${scale})`, filter: blur > 0.2 ? `blur(${blur}px)` : undefined, fontFamily: FONT }}>{children}</AbsoluteFill>
  );
};

/** Absolutely placed box in 1920 × 1080 space. */
export const Box: React.FC<{ x: number; y: number; w?: number; h?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, style, children }) => (
  <div style={{ position: "absolute", left: x, top: y, width: w, height: h, ...style }}>{children}</div>
);

/** Rise into place: a short travel, a blur that clears, and an optional exit. */
export const Rise: React.FC<{
  f: number;
  at: number;
  dur?: number;
  dx?: number;
  dy?: number;
  from?: number;
  blur?: number;
  out?: number;
  spring?: boolean;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ f, at, dur = 16, dx = 0, dy = 26, from = 0.97, blur = 8, out, spring = false, style, children }) => {
  const p = spring ? spr(f, at) : seg(f, at, at + dur);
  const o = out === undefined ? 0 : seg(f, out, out + 8, IN);
  const vis = Math.min(1, seg(f, at, at + Math.min(dur, 10), (t) => t)) * (1 - o);
  return (
    <div
      style={{
        opacity: vis,
        transform: `translate(${dx * (1 - p)}px, ${dy * (1 - p) - o * 14}px) scale(${mix(p, from, 1)})`,
        filter: blur && p < 0.98 ? `blur(${(1 - Math.min(1, p)) * blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Headline that arrives word by word from behind a mask. `at` is one frame (words follow
 * `step` frames apart) or a frame per word, to land each word as it is spoken.
 */
export const Words: React.FC<{
  f: number;
  text: string;
  at: number | number[];
  step?: number;
  size: number;
  weight?: number;
  color?: string;
  hi?: string[];
  lh?: number;
  track?: number;
  out?: number;
  align?: "left" | "center";
  style?: React.CSSProperties;
}> = ({ f, text, at, step = 3, size, weight = 650, color = C.white, hi = [], lh = 1.04, track = -0.035, out, align = "left", style }) => {
  let n = 0;
  const o = out === undefined ? 0 : seg(f, out, out + 7, IN);
  return (
    <div style={{ fontSize: size, fontWeight: weight, lineHeight: lh, letterSpacing: `${track}em`, color, textAlign: align, opacity: 1 - o, transform: `translateY(${-o * 16}px)`, filter: o > 0.02 ? `blur(${o * 8}px)` : undefined, ...style }}>
      {text.split("\n").map((line, li) => (
        <div key={li} style={{ whiteSpace: "nowrap" }}>
          {line.split(" ").map((word, wi) => {
            const t = Array.isArray(at) ? at[Math.min(n, at.length - 1)] : at + n * step;
            n += 1;
            const p = seg(f, t, t + 15);
            const lit = hi.includes(word.replace(/[.,?!]/g, "")) || hi.includes(word);
            return (
              <span key={wi} style={{ display: "inline-block", overflow: "hidden", padding: "0.1em 0.04em 0.16em", margin: "-0.1em -0.04em -0.16em", verticalAlign: "top" }}>
                <span
                  style={{
                    display: "inline-block",
                    transform: `translateY(${(1 - p) * 82}%)`,
                    opacity: Math.min(1, p * 1.6),
                    filter: p < 0.96 ? `blur(${(1 - p) * 6}px)` : undefined,
                    ...(lit ? { background: GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent" } : {}),
                  }}
                >
                  {word}
                </span>
                {wi < line.split(" ").length - 1 ? <span style={{ display: "inline-block", width: "0.26em" }} /> : null}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Small mono label with a rule: the film's eyebrow. */
export const Eyebrow: React.FC<{ f: number; at: number; text: string; color?: string; out?: number; style?: React.CSSProperties }> = ({ f, at, text, color = C.amber, out, style }) => {
  const p = seg(f, at, at + 16);
  const o = out === undefined ? 0 : seg(f, out, out + 7, IN);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: p * (1 - o), fontFamily: MONO, fontSize: 21, letterSpacing: "0.24em", textTransform: "uppercase", color: C.mute, ...style }}>
      <span style={{ width: mix(p, 0, 44), height: 2, background: color, borderRadius: 2 }} />
      <span style={{ transform: `translateX(${(1 - p) * -10}px)` }}>{text}</span>
    </div>
  );
};

/** A light product panel: the real app is light, so it glows on the dark stage. */
export const Panel: React.FC<{ x: number; y: number; w: number; h: number; r?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, r = 24, style, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: r,
      background: C.paper,
      color: C.text,
      overflow: "hidden",
      boxShadow: "0 0 0 1px rgba(255,255,255,0.10), 0 2px 4px rgba(0,0,0,0.25), 0 30px 60px -18px rgba(0,0,0,0.55), 0 70px 140px -40px rgba(0,0,0,0.8)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** A dark glass card that sits on the stage itself. */
export const Glass: React.FC<{ x?: number; y?: number; w?: number; h?: number; r?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ x, y, w, h, r = 22, style, children }) => (
  <div
    style={{
      position: x === undefined ? "relative" : "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: r,
      background: "linear-gradient(180deg, rgba(255,255,255,0.085) 0%, rgba(255,255,255,0.03) 100%)",
      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.11), inset 0 1px 0 rgba(255,255,255,0.14), 0 30px 70px -30px rgba(0,0,0,0.8)",
      color: C.white,
      ...style,
    }}
  >
    {children}
  </div>
);

/** The app's top bar, as in the real product. */
export const AppBar: React.FC<{ store?: string; section: string; color?: string; right?: React.ReactNode }> = ({ store = "Stride", section, color = C.violet, right }) => (
  <div style={{ height: 62, display: "flex", alignItems: "center", gap: 14, padding: "0 22px", borderBottom: `1px solid ${C.line}`, background: "linear-gradient(180deg,#FFFFFF,#FBFAFD)" }}>
    <Img src={staticFile("p2/autommerce-natural.png")} style={{ height: 26 }} />
    <span style={{ fontWeight: 700, fontSize: 19, letterSpacing: "-0.02em" }}>Autommerce</span>
    <span style={{ width: 1, height: 22, background: C.line, margin: "0 4px" }} />
    <span style={{ fontSize: 15, fontWeight: 600, color: C.sub, padding: "5px 12px", borderRadius: 9, background: C.soft, border: `1px solid ${C.line}` }}>{store}</span>
    <span style={{ fontSize: 15, fontWeight: 600, color, display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ width: 8, height: 8, borderRadius: 4, background: color }} />
      {section}
    </span>
    <span style={{ flex: 1 }} />
    {right}
  </div>
);

/** "Agent 01 · Catalog Intelligence": names the agent on the stage. */
export const AgentTag: React.FC<{ f: number; at: number; n: string; name: string; color: string; out?: number; x?: number; y?: number }> = ({ f, at, n, name, color, out, x = 110, y = 88 }) => {
  const p = seg(f, at, at + 16);
  const o = out === undefined ? 0 : seg(f, out, out + 7, IN);
  return (
    <div style={{ position: "absolute", left: x, top: y, display: "flex", alignItems: "center", gap: 14, opacity: p * (1 - o), transform: `translateX(${(1 - p) * -18}px)`, fontFamily: MONO, fontSize: 20, letterSpacing: "0.22em", textTransform: "uppercase", color: C.mute }}>
      <span style={{ width: 10, height: 10, borderRadius: 5, background: color, boxShadow: `0 0 18px ${color}` }} />
      <span style={{ color }}>Agent {n}</span>
      <span style={{ opacity: 0.5 }}>·</span>
      <span>{name}</span>
    </div>
  );
};

// ─── Cursor and the Approve button: the film's signature ────────────────────

export type Pt = { f: number; x: number; y: number; click?: boolean };
/** A pointer that travels between points and clicks: each click sends a ring out. */
export const Cursor: React.FC<{ f: number; pts: Pt[]; from?: number; to?: number; size?: number }> = ({ f, pts, from = pts[0].f - 6, to = pts[pts.length - 1].f + 14, size = 1 }) => {
  if (f < from || f > to) return null;
  let x = pts[0].x;
  let y = pts[0].y;
  for (let i = 0; i < pts.length - 1; i++) {
    if (f >= pts[i].f) {
      const p = seg(f, pts[i].f, pts[i + 1].f, INOUT);
      x = mix(p, pts[i].x, pts[i + 1].x);
      // A slight arc, as a hand moves.
      y = mix(p, pts[i].y, pts[i + 1].y) - Math.sin(p * Math.PI) * Math.min(40, Math.abs(pts[i + 1].x - pts[i].x) * 0.08);
    }
  }
  if (f >= pts[pts.length - 1].f) {
    x = pts[pts.length - 1].x;
    y = pts[pts.length - 1].y;
  }
  const clicks = pts.filter((p) => p.click);
  const press = clicks.reduce((m, c) => Math.max(m, seg(f, c.f - 3, c.f, (t) => t) * (1 - seg(f, c.f, c.f + 7, (t) => t))), 0);
  const vis = seg(f, from, from + 6, (t) => t) * (1 - seg(f, to - 6, to, (t) => t));
  return (
    <>
      {clicks.map((c, i) => {
        const q = seg(f, c.f, c.f + 20);
        return q > 0 && q < 1 ? (
          <div key={i} style={{ position: "absolute", left: c.x - 40, top: c.y - 40, width: 80, height: 80, borderRadius: 40, border: `3px solid ${C.orange}`, opacity: (1 - q) * 0.9, transform: `scale(${mix(q, 0.25, 1.5)})` }} />
        ) : null;
      })}
      <svg width={44 * size} height={56 * size} viewBox="0 0 22 28" style={{ position: "absolute", left: x - 4 * size, top: y - 3 * size, opacity: vis, transform: `scale(${1 - press * 0.16})`, transformOrigin: "20% 12%", filter: "drop-shadow(0 6px 10px rgba(0,0,0,0.45))" }}>
        <path d="M3 2 L3 21 L8.2 16.4 L11.6 24.4 L14.6 23.1 L11.3 15.3 L18.2 15.3 Z" fill="#15101F" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
    </>
  );
};

/** The Approve button. On `click` it presses, sends out a ring and turns into a green "Approved". */
export const Approve: React.FC<{ f: number; click: number; w?: number; h?: number; size?: number; label?: string; done?: string; style?: React.CSSProperties }> = ({ f, click, w = 190, h = 56, size = 22, label = "Approve", done = "Approved", style }) => {
  const p = spr(f, click, { damping: 18, stiffness: 240 });
  const on = f >= click;
  const press = seg(f, click - 3, click, (t) => t) * (1 - seg(f, click, click + 8, (t) => t));
  const ring = seg(f, click, click + 22);
  return (
    <div style={{ position: "relative", width: w, height: h, ...style }}>
      {on && ring < 1 ? <div style={{ position: "absolute", inset: 0, borderRadius: h / 2, border: `3px solid ${C.okGlow}`, opacity: (1 - ring) * 0.8, transform: `scale(${mix(ring, 1, 1.5)}, ${mix(ring, 1, 2)})` }} /> : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: h / 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: size * 0.4,
          fontSize: size,
          fontWeight: 650,
          letterSpacing: "-0.01em",
          color: "#FFFFFF",
          background: on ? `linear-gradient(180deg,#19B877,${C.ok})` : `linear-gradient(180deg,#6A35D0,${C.violet})`,
          boxShadow: on ? `0 10px 30px -8px rgba(18,166,106,${0.6 * p}), inset 0 1px 0 rgba(255,255,255,0.3)` : "0 10px 26px -10px rgba(74,29,150,0.7), inset 0 1px 0 rgba(255,255,255,0.25)",
          transform: `scale(${1 - press * 0.07 + (on ? (1 - Math.min(1, p)) * 0.05 : 0)})`,
        }}
      >
        {on ? <Check size={size * 1.05} strokeWidth={3.2} style={{ transform: `scale(${Math.min(1.15, p)})` }} /> : null}
        {on ? done : label}
      </div>
    </div>
  );
};

/** A green tick in a circle that pops in. */
export const Tick: React.FC<{ f: number; at: number; size?: number; color?: string }> = ({ f, at, size = 30, color = C.ok }) => {
  const p = spr(f, at, { damping: 15, stiffness: 260 });
  return (
    <span style={{ width: size, height: size, borderRadius: size / 2, background: color, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transform: `scale(${p})`, boxShadow: `0 6px 16px -6px ${color}` }}>
      <Check size={size * 0.62} strokeWidth={3.4} color="#FFFFFF" />
    </span>
  );
};

/** 3D camera on a group of panels: tilt, position and zoom are plain numbers so shots can drift. */
export const Tilt: React.FC<{ rx?: number; ry?: number; rz?: number; x?: number; y?: number; s?: number; origin?: string; children: React.ReactNode }> = ({ rx = 0, ry = 0, rz = 0, x = 0, y = 0, s = 1, origin = "50% 50%", children }) => (
  <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: "50% 45%" }}>
    <AbsoluteFill style={{ transformStyle: "preserve-3d", transformOrigin: origin, transform: `translate3d(${x}px, ${y}px, 0) scale(${s}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` }}>{children}</AbsoluteFill>
  </AbsoluteFill>
);

export { W, H, OUT };
