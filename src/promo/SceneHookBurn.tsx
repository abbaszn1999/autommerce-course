import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Database, FileText, Globe, Image as ImageIcon, Layers, TrendingUp } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE_X } from "../brand/tokens";
import { ConcentricRipples, FourPointStar, MetallicSwooshOverlay, PromoBackdrop } from "./primitives";

/**
 * Act 1A (os-hook):
 * 0..45f: Stark paper backdrop, huge blur-snap words "Running an online store"
 * 45..114f: Hard polarity flip to deep obsidian + concentric ripple frames ("z-maw-frames"):
 *           "shouldn't take SIX DIFFERENT TEAMS."
 */
export const SceneHook: React.FC<{ voStart?: number }> = ({ voStart = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const flipAt = s(1.22); // right on "shouldn't"
  const isDark = frame >= flipAt;

  // Part 1 words on paper: Running@0 an@0.38 online@0.68 store@0.94
  const w1 = [
    { text: "Running", at: s(0), fire: true },
    { text: "an", at: s(0.32), fire: false },
    { text: "online", at: s(0.62), fire: false },
    { text: "store", at: s(0.88), fire: true },
  ];

  // Part 2 words on obsidian: shouldn't@1.26 take@1.8 six@2.08 different@2.34 teams@2.56
  const cardSpring = spring({
    frame: frame - flipAt,
    fps,
    config: { damping: 14, stiffness: 190, mass: 0.75 },
  });
  const sixSpring = spring({
    frame: frame - s(2.04),
    fps,
    config: { damping: 12, stiffness: 220, mass: 0.7 },
  });

  const pills = [
    "Data Entry Team",
    "SEO Agency",
    "Content Writers",
    "Photo Studio",
    "Web Scrapers",
    "PIM Software",
  ];

  return (
    <PromoBackdrop theme={isDark ? "obsidian" : "paper"}>
      <MetallicSwooshOverlay triggerFrame={flipAt - 4} duration={14} />

      {!isDark ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 100px" }}>
          <div
            style={{
              marginBottom: 26,
              padding: "8px 22px",
              borderRadius: 999,
              background: "rgba(64,0,149,0.08)",
              border: "1.5px solid rgba(64,0,149,0.18)",
              fontFamily: BRAND_FONT,
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: C.violet,
            }}
          >
            THE MODERN E-COMMERCE TRAP
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              columnGap: 32,
              fontFamily: BRAND_FONT,
              fontSize: 124,
              fontWeight: 800,
              letterSpacing: -3.2,
              lineHeight: 1.02,
            }}
          >
            {w1.map((w, i) => {
              const local = frame - w.at;
              const sp = spring({ frame: local, fps, config: { damping: 14, stiffness: 220, mass: 0.65 } });
              const scale = interpolate(sp, [0, 1], [2.4, 1]);
              const blur = interpolate(local, [0, 7], [22, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              const op = interpolate(local, [-2, 3], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    opacity: op,
                    transform: `scale(${scale})`,
                    filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined,
                    ...(w.fire
                      ? {
                          backgroundImage: FIRE_X,
                          WebkitBackgroundClip: "text",
                          backgroundClip: "text",
                          color: "transparent",
                        }
                      : { color: C.ink }),
                  }}
                >
                  {w.text}
                </span>
              );
            })}
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <ConcentricRipples triggerFrame={flipAt} width={1180} height={420} color={C.orange} count={5} />
          <ConcentricRipples triggerFrame={s(2.04)} width={1260} height={460} color={C.violet} count={4} />

          {/* Central kinetic impact card */}
          <div
            style={{
              width: 1240,
              padding: "56px 68px",
              borderRadius: 36,
              background: "linear-gradient(145deg, rgba(22,18,38,0.96) 0%, rgba(12,10,22,0.96) 100%)",
              border: "2px solid rgba(247,109,1,0.55)",
              boxShadow: "0 45px 120px rgba(0,0,0,0.75), 0 0 80px rgba(247,109,1,0.22)",
              transform: `scale(${0.82 + 0.18 * cardSpring})`,
              textAlign: "center",
              zIndex: 10,
            }}
          >
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 64,
                fontWeight: 600,
                letterSpacing: -1,
                color: "rgba(255,255,255,0.86)",
                marginBottom: 8,
              }}
            >
              shouldn&apos;t take
            </div>

            {frame >= s(1.98) && (
              <div
                style={{
                  fontFamily: BRAND_FONT,
                  fontSize: 118,
                  fontWeight: 800,
                  letterSpacing: -3,
                  lineHeight: 0.98,
                  backgroundImage: FIRE_X,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                  transform: `scale(${0.7 + 0.3 * sixSpring})`,
                }}
              >
                SIX DIFFERENT TEAMS.
              </div>
            )}

            {/* 6 orbiting team pills popping in rapidly */}
            <div
              style={{
                marginTop: 34,
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 14,
              }}
            >
              {pills.map((label, idx) => {
                const pillAt = s(2.05) + idx * 3;
                const p = spring({ frame: frame - pillAt, fps, config: { damping: 14, stiffness: 220 } });
                if (frame < pillAt) return null;
                return (
                  <div
                    key={label}
                    style={{
                      padding: "10px 22px",
                      borderRadius: 999,
                      background: "rgba(196,0,0,0.18)",
                      border: "1.5px solid rgba(247,109,1,0.5)",
                      fontFamily: BRAND_FONT,
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#FFD5B8",
                      transform: `scale(${p})`,
                    }}
                  >
                    0{idx + 1} · {label}
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};

const BURN_CARDS = [
  {
    title: "Data Entry Team",
    sub: "Manual spreadsheets, SKU mapping & cleanup",
    cost: 4500,
    atSec: 0.0,
    icon: Database,
    color: "#F97316",
  },
  {
    title: "SEO Agency",
    sub: "Slow keyword sheets, audits & monthly retainers",
    cost: 6500,
    atSec: 1.65,
    icon: TrendingUp,
    color: "#EC4899",
  },
  {
    title: "Content Writers",
    sub: "Product descriptions, HTML specs, FAQs & blogs",
    cost: 4200,
    atSec: 3.3,
    icon: FileText,
    color: "#A855F7",
  },
  {
    title: "Photoshop & Studio",
    sub: "Product shoots, retouching & A+ lifestyle visuals",
    cost: 5500,
    atSec: 4.55,
    icon: ImageIcon,
    color: "#38BDF8",
  },
  {
    title: "Scrapers & Proxies",
    sub: "Hunting manufacturer URLs & gallery images",
    cost: 1900,
    atSec: 5.68,
    icon: Globe,
    color: "#FACC15",
  },
  {
    title: "PIM & SEO Software",
    sub: "6 disconnected SaaS tools & seat licenses",
    cost: 2400,
    atSec: 6.02,
    icon: Layers,
    color: "#FB7185",
  },
] as const;

/**
 * Act 1B (os-burn):
 * 6 expense cards slam in on exact spoken words, live counter climbs to $25,000/MONTH,
 * "Say goodbye to all of them" slashes all 6 cards and implodes them into the 4-point AI star!
 */
export const SceneBurn: React.FC<{ voStart?: number }> = ({ voStart = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const totalAt = s(7.14); // "Over 25,000 a month. Gone."
  const goodbyeAt = s(10.35); // "Say goodbye to all of them."
  const implodeAt = s(11.35);

  // Compute live burn total up to current frame
  let runningTotal = 0;
  for (const card of BURN_CARDS) {
    const start = s(card.atSec);
    if (frame >= start) {
      const prog = interpolate(frame, [start, start + 14], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      runningTotal += Math.round(card.cost * prog);
    }
  }
  if (frame >= totalAt) runningTotal = 25000;

  const implodeProg = interpolate(frame, [implodeAt, implodeAt + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.in(Easing.cubic),
  });

  const totalPulse = spring({
    frame: frame - totalAt,
    fps,
    config: { damping: 12, stiffness: 200 },
  });

  return (
    <PromoBackdrop theme="obsidian">
      <ConcentricRipples triggerFrame={totalAt} width={1400} height={220} color={C.red} count={4} />
      <MetallicSwooshOverlay triggerFrame={goodbyeAt} duration={16} />

      <AbsoluteFill style={{ padding: "54px 88px", justifyContent: "space-between" }}>
        {/* Top Header + Live $25,000/mo Burn Counter */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "24px 40px",
            borderRadius: 28,
            background:
              frame >= totalAt
                ? "linear-gradient(90deg, rgba(196,0,0,0.32) 0%, rgba(247,109,1,0.26) 100%)"
                : "rgba(22,19,36,0.88)",
            border: `2px solid ${frame >= totalAt ? C.orange : "rgba(255,255,255,0.14)"}`,
            boxShadow: frame >= totalAt ? "0 24px 70px rgba(196,0,0,0.42)" : "0 18px 45px rgba(0,0,0,0.45)",
            transform: `scale(${frame >= totalAt ? 1 + 0.03 * Math.sin((frame - totalAt) * 0.35) : 1})`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: 3.5,
                textTransform: "uppercase",
                color: frame >= goodbyeAt ? "#86EFAC" : "#FCA5A5",
              }}
            >
              {frame >= goodbyeAt ? "REPLACED BY ONE OPERATING SYSTEM" : "LEGACY E-COMMERCE PAYROLL & STACK"}
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 48,
                fontWeight: 800,
                letterSpacing: -1.2,
                color: C.white,
              }}
            >
              {frame >= goodbyeAt ? (
                <span>
                  Say <span style={{ color: C.orange }}>goodbye</span> to all of them.
                </span>
              ) : frame >= totalAt ? (
                <span>
                  Over <span style={{ color: C.orange }}>$25,000 every month</span> — gone.
                </span>
              ) : (
                "What your store is burning every month"
              )}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
            {frame >= totalAt && (
              <div
                style={{
                  padding: "10px 20px",
                  borderRadius: 16,
                  background: "rgba(196,0,0,0.38)",
                  border: "1.5px solid rgba(255,120,120,0.55)",
                  fontFamily: BRAND_FONT,
                  fontSize: 22,
                  fontWeight: 800,
                  color: "#FECACA",
                  transform: `scale(${totalPulse})`,
                }}
              >
                $300,000 / YR
              </div>
            )}
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 78,
                fontWeight: 800,
                letterSpacing: -2.5,
                lineHeight: 1,
                backgroundImage: FIRE_X,
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
                textDecoration: frame >= goodbyeAt ? "line-through" : "none",
                textDecorationColor: "#22C55E",
              }}
            >
              -${runningTotal.toLocaleString()}
              <span style={{ fontSize: 32, color: "rgba(255,255,255,0.65)", fontWeight: 600 }}>/mo</span>
            </div>
          </div>
        </div>

        {/* 3x2 Grid of Expense Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 26,
            marginTop: 24,
            marginBottom: 12,
          }}
        >
          {BURN_CARDS.map((card, i) => {
            const appearAt = s(card.atSec);
            const enter = spring({
              frame: frame - appearAt,
              fps,
              config: { damping: 14, stiffness: 190, mass: 0.72 },
            });
            const slashProg = interpolate(frame, [goodbyeAt + i * 2, goodbyeAt + i * 2 + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            // Vector toward center for implosion at the end of SceneBurn
            const col = i % 3;
            const row = Math.floor(i / 3);
            const dx = (1 - col) * 520 * implodeProg;
            const dy = (0.5 - row) * 280 * implodeProg;
            const scale = (0.76 + 0.24 * enter) * (1 - 0.85 * implodeProg);
            const opacity = interpolate(frame, [appearAt - 2, appearAt + 4], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }) * (1 - implodeProg);

            const Icon = card.icon;

            return (
              <div
                key={card.title}
                style={{
                  position: "relative",
                  padding: "30px 32px",
                  borderRadius: 28,
                  background:
                    slashProg > 0
                      ? "linear-gradient(145deg, rgba(40,12,24,0.92) 0%, rgba(18,14,28,0.92) 100%)"
                      : "linear-gradient(145deg, rgba(25,21,42,0.95) 0%, rgba(15,13,26,0.95) 100%)",
                  border: `2px solid ${slashProg > 0 ? C.red : `${card.color}66`}`,
                  boxShadow: "0 28px 65px rgba(0,0,0,0.55)",
                  opacity,
                  transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
                  overflow: "hidden",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
                  <div
                    style={{
                      width: 60,
                      height: 60,
                      borderRadius: 18,
                      background: `${card.color}22`,
                      border: `1.5px solid ${card.color}66`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon size={30} color={card.color} />
                  </div>
                  <div
                    style={{
                      padding: "6px 16px",
                      borderRadius: 999,
                      background: "rgba(196,0,0,0.22)",
                      border: "1px solid rgba(255,100,100,0.45)",
                      fontFamily: BRAND_FONT,
                      fontSize: 28,
                      fontWeight: 800,
                      color: "#FCA5A5",
                    }}
                  >
                    -${card.cost.toLocaleString()}/mo
                  </div>
                </div>

                <div
                  style={{
                    fontFamily: BRAND_FONT,
                    fontSize: 34,
                    fontWeight: 800,
                    letterSpacing: -0.6,
                    color: C.white,
                    marginBottom: 6,
                  }}
                >
                  {card.title}
                </div>
                <div
                  style={{
                    fontFamily: BRAND_FONT,
                    fontSize: 20,
                    fontWeight: 400,
                    lineHeight: 1.32,
                    color: "rgba(255,255,255,0.68)",
                  }}
                >
                  {card.sub}
                </div>

                {/* Neon Goodbye Slash + Eliminated Stamp */}
                {slashProg > 0 && (
                  <>
                    <div
                      style={{
                        position: "absolute",
                        left: -40,
                        top: "48%",
                        width: `${slashProg * 125}%`,
                        height: 6,
                        backgroundImage: FIRE_X,
                        boxShadow: `0 0 24px ${C.orange}`,
                        transform: "rotate(-14deg)",
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        right: 22,
                        bottom: 20,
                        padding: "5px 14px",
                        borderRadius: 8,
                        background: C.red,
                        fontFamily: BRAND_FONT,
                        fontSize: 16,
                        fontWeight: 800,
                        letterSpacing: 2,
                        color: C.white,
                        transform: `scale(${slashProg}) rotate(-6deg)`,
                        boxShadow: "0 8px 24px rgba(196,0,0,0.6)",
                      }}
                    >
                      SAY GOODBYE
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>

      {/* Center 4-point spark ignition during implosion (Supahub / NeuraFlow transition) */}
      {implodeProg > 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", pointerEvents: "none", zIndex: 80 }}>
          <FourPointStar
            size={interpolate(implodeProg, [0, 0.7, 1], [40, 420, 2600])}
            color="#FFFFFF"
            glowColor={C.orange}
            rotate={implodeProg * 90}
          />
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};
