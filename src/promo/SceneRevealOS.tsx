import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Bot, Brain, Database, Image as ImageIcon, LayoutTemplate, Sparkles, Store, TrendingUp } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { ARC, C, FIRE_X } from "../brand/tokens";
import { Logo } from "../components/Logo";
import { ConcentricRipples, FourPointStar, MetallicSwooshOverlay, PromoBackdrop, ShowcaseBrowser } from "./primitives";

const ENGINES = [
  { num: "01", name: "Catalog Intelligence", tag: "Data & Enrichment", icon: Database, color: C.orange, x: 76, y: 185 },
  { num: "02", name: "Visual Intelligence", tag: "Photo & A+ Studio", icon: ImageIcon, color: "#38BDF8", x: 76, y: 365 },
  { num: "03", name: "Growth Engine", tag: "SEO · AEO · GEO", icon: TrendingUp, color: "#22C55E", x: 76, y: 545 },
  { num: "04", name: "Store Assistant", tag: "Conversational Ops", icon: Bot, color: "#A855F7", x: 1445, y: 255 },
  { num: "05", name: "Website Restructure", tag: "Live Header Builder", icon: LayoutTemplate, color: "#F43F5E", x: 1445, y: 455 },
] as const;

/**
 * Act 2 (os-reveal):
 * Phase A (0..5.4s): 4-point star flare shrinks into the Autommerce Logo + "Welcome to Autommerce OS — The All-in-One AI E-Commerce Operating System"
 * Phase B (5.4..11.5s): 3D Mission Control Dashboard ("captures/p1-os/01-home.png") surrounded by the 5 Intelligence Engines + "One Catalog · One Store · One Memory"
 */
export const SceneRevealOS: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const phaseBAt = s(5.45); // right before "Five specialized intelligence engines"
  const inPhaseB = frame >= phaseBAt;

  // Star flare opening wipe (frames 0..24)
  const flareDecay = interpolate(frame, [0, 22], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const osSnap = spring({
    frame: frame - s(0.95),
    fps,
    config: { damping: 14, stiffness: 180, mass: 0.75 },
  });

  const subSnap = spring({
    frame: frame - s(2.55),
    fps,
    config: { damping: 16, stiffness: 170 },
  });

  const dashEnter = spring({
    frame: frame - phaseBAt,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.85 },
  });

  const sharedPills = [
    { label: "ONE CATALOG", sub: "997+ SKUs unified", at: s(7.72), icon: Database, color: C.orange },
    { label: "ONE STORE", sub: "Shopify & Woo live sync", at: s(8.98), icon: Store, color: "#22C55E" },
    { label: "ONE MEMORY", sub: "Shared AI context", at: s(9.86), icon: Brain, color: "#A855F7" },
  ];

  return (
    <PromoBackdrop theme="royal">
      <MetallicSwooshOverlay triggerFrame={phaseBAt - 4} duration={16} />
      <ConcentricRipples triggerFrame={s(1.04)} width={1040} height={380} color={C.orange} count={4} />

      {!inPhaseB ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {/* Golden/Fire Lens Flare Glow behind Logo (inspired by MuLP19z_3Z8-04 & NeuraFlow) */}
          <div
            style={{
              position: "absolute",
              width: 920,
              height: 520,
              borderRadius: "50%",
              background: `radial-gradient(ellipse, ${C.orange}55 0%, ${C.violet}44 42%, transparent 72%)`,
              transform: `scale(${0.85 + 0.25 * osSnap})`,
            }}
          />

          {/* Real Autommerce Logo building in inverted white + fire */}
          <div style={{ transform: `translateY(-115px) scale(${0.88 + 0.12 * osSnap})` }}>
            <Logo size={420} frame={frame + 16} inverted showTagline={false} />
          </div>

          {/* "Welcome to Autommerce OS" */}
          <div
            style={{
              marginTop: 225,
              textAlign: "center",
              transform: `scale(${0.82 + 0.18 * osSnap})`,
              opacity: interpolate(frame, [s(0.1), s(0.5)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            }}
          >
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: 6,
                textTransform: "uppercase",
                color: C.lavender,
                marginBottom: 8,
              }}
            >
              WELCOME TO
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 108,
                fontWeight: 800,
                letterSpacing: -3,
                lineHeight: 0.98,
                color: C.white,
              }}
            >
              Autommerce{" "}
              <span
                style={{
                  padding: "2px 24px 6px",
                  borderRadius: 24,
                  backgroundImage: FIRE_X,
                  color: C.white,
                  boxShadow: "0 18px 50px rgba(247,109,1,0.45)",
                }}
              >
                OS
              </span>
            </div>
          </div>

          {/* Subtitle: The All-in-One AI E-Commerce Operating System */}
          {frame >= s(2.5) && (
            <div
              style={{
                marginTop: 28,
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "16px 34px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                border: "1.5px solid rgba(255,255,255,0.22)",
                boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
                transform: `scale(${0.85 + 0.15 * subSnap}) translateY(${(1 - subSnap) * 24}px)`,
                opacity: subSnap,
              }}
            >
              <Sparkles size={28} color={C.orange} />
              <span
                style={{
                  fontFamily: BRAND_FONT,
                  fontSize: 34,
                  fontWeight: 700,
                  letterSpacing: -0.5,
                  color: C.white,
                }}
              >
                The All-in-One AI E-Commerce Operating System
              </span>
              <span
                style={{
                  padding: "6px 18px",
                  borderRadius: 999,
                  background: "rgba(34,197,94,0.22)",
                  border: "1px solid #22C55E",
                  fontFamily: BRAND_FONT,
                  fontSize: 20,
                  fontWeight: 800,
                  color: "#86EFAC",
                }}
              >
                SAVE $25,000 / MO
              </span>
            </div>
          )}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {/* Top Headline for Phase B */}
          <div
            style={{
              position: "absolute",
              top: 38,
              textAlign: "center",
              zIndex: 30,
              opacity: dashEnter,
              transform: `translateY(${(1 - dashEnter) * -20}px)`,
            }}
          >
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 4,
                textTransform: "uppercase",
                color: C.orange,
              }}
            >
              COMMAND INTELLIGENCE · MISSION CONTROL
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 52,
                fontWeight: 800,
                letterSpacing: -1.4,
                color: C.white,
              }}
            >
              Five Specialized Intelligence Engines.{" "}
              <span
                style={{
                  backgroundImage: ARC,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                One Unified OS.
              </span>
            </div>
          </div>

          {/* Center 3D Mission Control Dashboard */}
          <div
            style={{
              marginTop: 22,
              transform: `scale(${0.86 + 0.14 * dashEnter})`,
              opacity: dashEnter,
            }}
          >
            <ShowcaseBrowser
              file="captures/p1-os/01-home.png"
              width={1060}
              tiltX={6}
              tiltY={-4}
              zoom={1.02}
              label="app.autommerce.ai / mission-control"
            />
          </div>

          {/* 5 Orbiting Engine Cards around the 3D Browser */}
          {ENGINES.map((eng, idx) => {
            const engAt = phaseBAt + 6 + idx * 5;
            const p = spring({ frame: frame - engAt, fps, config: { damping: 14, stiffness: 185 } });
            if (frame < engAt - 2) return null;
            const Icon = eng.icon;
            return (
              <div
                key={eng.name}
                style={{
                  position: "absolute",
                  left: eng.x,
                  top: eng.y,
                  width: 395,
                  padding: "16px 20px",
                  borderRadius: 22,
                  background: "linear-gradient(145deg, rgba(19,16,34,0.95) 0%, rgba(30,22,52,0.94) 100%)",
                  border: `1.5px solid ${eng.color}88`,
                  boxShadow: `0 24px 60px rgba(0,0,0,0.58), 0 0 28px ${eng.color}28`,
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  transform: `scale(${0.78 + 0.22 * p}) translateY(${(1 - p) * 24}px)`,
                  opacity: p,
                  zIndex: 35,
                }}
              >
                <div
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: 15,
                    background: `${eng.color}24`,
                    border: `1.5px solid ${eng.color}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={26} color={eng.color} />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: BRAND_FONT,
                      fontSize: 14,
                      fontWeight: 800,
                      letterSpacing: 1.8,
                      color: eng.color,
                    }}
                  >
                    ENGINE {eng.num} · {eng.tag.toUpperCase()}
                  </div>
                  <div
                    style={{
                      fontFamily: BRAND_FONT,
                      fontSize: 25,
                      fontWeight: 800,
                      letterSpacing: -0.4,
                      color: C.white,
                    }}
                  >
                    {eng.name}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Bottom 3 Shared Core Nodes: ONE CATALOG · ONE STORE · ONE MEMORY */}
          <div
            style={{
              position: "absolute",
              bottom: 36,
              display: "flex",
              alignItems: "center",
              gap: 28,
              zIndex: 40,
            }}
          >
            {sharedPills.map((sp) => {
              const p = spring({ frame: frame - sp.at, fps, config: { damping: 13, stiffness: 200 } });
              if (frame < sp.at - 2) return null;
              const Icon = sp.icon;
              return (
                <div
                  key={sp.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    padding: "16px 30px",
                    borderRadius: 22,
                    background: "linear-gradient(135deg, rgba(22,18,40,0.96) 0%, rgba(38,24,68,0.96) 100%)",
                    border: `2px solid ${sp.color}`,
                    boxShadow: `0 22px 55px rgba(0,0,0,0.6), 0 0 36px ${sp.color}44`,
                    transform: `scale(${0.75 + 0.25 * p}) translateY(${(1 - p) * 28}px)`,
                    opacity: p,
                  }}
                >
                  <Icon size={32} color={sp.color} />
                  <div>
                    <div
                      style={{
                        fontFamily: BRAND_FONT,
                        fontSize: 28,
                        fontWeight: 800,
                        letterSpacing: -0.4,
                        color: C.white,
                        lineHeight: 1.05,
                      }}
                    >
                      {sp.label}
                    </div>
                    <div
                      style={{
                        fontFamily: BRAND_FONT,
                        fontSize: 17,
                        fontWeight: 500,
                        color: "rgba(255,255,255,0.72)",
                      }}
                    >
                      {sp.sub}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}

      {/* Opening Starburst Flash from SceneBurn implosion */}
      {flareDecay > 0.01 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 95,
            background: `rgba(255,248,240,${flareDecay * 0.75})`,
          }}
        >
          <FourPointStar size={2400 * flareDecay} color="#FFFFFF" glowColor={C.orange} />
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};
