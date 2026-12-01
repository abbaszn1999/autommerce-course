import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowRight, Bot, CheckCircle2, LayoutTemplate, RefreshCw, Sparkles } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { ARC, C, FIRE_X } from "../brand/tokens";
import { Logo } from "../components/Logo";
import {
  ConcentricRipples,
  FloatingCalloutCard,
  FourPointStar,
  MetallicSwooshOverlay,
  PillarHeader,
  PromoBackdrop,
  ShowcaseBrowser,
} from "./primitives";

/**
 * Act 6 (os-agents):
 * "Plus Store Assistant to audit, transform, and sync your catalog by chat,
 *  Website Restructure to rebuild your header and mega-menu live,
 *  and Growth Sync running every twenty-four hours."
 */
export const SceneAgentsOS: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const tableAt = s(3.1); // "transform, and sync your catalog by chat"
  const restructureAt = s(6.0); // "Website Restructure to rebuild your header and mega-menu live"
  const syncAt = s(9.9); // "and Growth Sync running every twenty-four hours"

  let mainFile = "captures/p2-agents/01-assistant-typed.png";
  let label = "app.autommerce.ai / store-assistant / prompt";
  let headerTitle = "Store Assistant";
  let replaces = "Manual Store Edits & Audits";
  let accent = "#A855F7";

  if (frame >= syncAt) {
    mainFile = "captures/g4-tools/09-sync.png";
    label = "app.autommerce.ai / growth-sync / auto-24h";
    headerTitle = "Growth Sync · Auto 24h";
    replaces = "Daily Manual Categorization";
    accent = "#22C55E";
  } else if (frame >= restructureAt) {
    mainFile = "captures/p2-agents/08-restructure-test1-open.png";
    label = "app.autommerce.ai / website-restructure / live-header-builder";
    headerTitle = "Website Restructure";
    replaces = "Frontend Dev Bottlenecks";
    accent = C.orange;
  } else if (frame >= tableAt) {
    mainFile = "captures/p2-agents/13-assistant-table.png";
    label = "app.autommerce.ai / store-assistant / shopify-bulk-sync";
  }

  return (
    <PromoBackdrop theme="obsidian">
      <PillarHeader number="04" title={headerTitle} replaces={replaces} accent={accent} />
      <MetallicSwooshOverlay triggerFrame={tableAt - 3} duration={14} />
      <MetallicSwooshOverlay triggerFrame={restructureAt - 3} duration={15} />
      <MetallicSwooshOverlay triggerFrame={syncAt - 3} duration={15} />

      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 48 }}>
        <div
          style={{
            transform: `translateX(${frame >= restructureAt && frame < syncAt ? -130 : 110}px)`,
          }}
        >
          <ShowcaseBrowser
            file={mainFile}
            width={1220}
            tiltX={5}
            tiltY={frame >= restructureAt && frame < syncAt ? 6 : -6}
            zoom={1.03}
            label={label}
          />
        </div>

        {/* Store Assistant Callout */}
        {frame < restructureAt && (
          <FloatingCalloutCard
            enterFrame={s(0.4)}
            badge="STORE ASSISTANT · CONVERSATIONAL OPS"
            title="Audit, Transform & Sync by Chat"
            subtitle="Loads your live Shopify or WooCommerce catalog, finds missing SEO or images, and syncs bulk updates."
            accent="#A855F7"
            style={{ position: "absolute", left: 68, bottom: 78, width: 500, zIndex: 45 }}
          >
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "rgba(168,85,247,0.22)",
                  fontFamily: BRAND_FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#E9D5FF",
                }}
              >
                ✓ Shopify Bulk API
              </span>
              <span
                style={{
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "rgba(34,197,94,0.22)",
                  fontFamily: BRAND_FONT,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#86EFAC",
                }}
              >
                ✓ 36 Products Synced
              </span>
            </div>
          </FloatingCalloutCard>
        )}

        {/* Website Restructure Callout + Mobile Preview */}
        {frame >= restructureAt && frame < syncAt && (
          <>
            <FloatingCalloutCard
              enterFrame={restructureAt + 2}
              badge="WEBSITE RESTRUCTURE · LIVE BUILDER"
              title="Rebuild Your Header & Mega-Menu"
              subtitle="Describe changes or paste a screenshot. Preview desktop, mobile & dark mode live, then export clean code."
              accent={C.orange}
              style={{ position: "absolute", right: 64, bottom: 68, width: 500, zIndex: 45 }}
            />
            <div
              style={{
                position: "absolute",
                right: 78,
                top: 138,
                width: 440,
                borderRadius: 20,
                overflow: "hidden",
                border: `2px solid ${C.orange}`,
                boxShadow: "0 30px 75px rgba(0,0,0,0.7)",
                zIndex: 42,
              }}
            >
              <Img src={staticFile("captures/p2-agents/11-restructure-autommerce-open.png")} style={{ width: "100%", display: "block" }} />
            </div>
          </>
        )}

        {/* Growth Sync Callout */}
        {frame >= syncAt && (
          <FloatingCalloutCard
            enterFrame={syncAt + 2}
            badge="GROWTH SYNC · AUTOPILOT"
            title="Runs Every 24 Hours Automatically"
            subtitle="Watches your store for new products and classifies them into the right collections on autopilot."
            accent="#22C55E"
            style={{ position: "absolute", left: 68, bottom: 82, width: 510, zIndex: 45 }}
          />
        )}
      </AbsoluteFill>
    </PromoBackdrop>
  );
};

/**
 * Act 7 (os-outro):
 * "One operating system. Twenty-five thousand dollars saved every month.
 *  Say goodbye to busywork. Welcome to Autommerce OS."
 */
export const SceneOutroOS: React.FC<{ voStart?: number }> = ({ voStart = 8 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const line1At = s(0.0); // "One operating system."
  const line2At = s(1.9); // "Twenty-five thousand dollars saved every month."
  const line3At = s(4.8); // "Say goodbye to busywork."
  const finalAt = s(6.3); // "Welcome to Autommerce OS."

  const inFinal = frame >= finalAt;
  const finalSpring = spring({ frame: frame - finalAt, fps, config: { damping: 14, stiffness: 175 } });

  const flare = interpolate(frame, [finalAt - 2, finalAt + 4, finalAt + 22], [0, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  const bars = [
    {
      kicker: "ALL-IN-ONE ARCHITECTURE",
      headline: "One Operating System.",
      right: "5 AI Engines · 1 Shared Memory",
      at: line1At,
      color: C.violet,
      grad: ARC,
    },
    {
      kicker: "IMMEDIATE ROI",
      headline: "$25,000 Saved Every Month.",
      right: "Replaces 6 Teams & Legacy Stack",
      at: line2At,
      color: "#22C55E",
      grad: "linear-gradient(90deg, #22C55E 0%, #10B981 100%)",
    },
    {
      kicker: "ZERO MANUAL BOTTLENECKS",
      headline: "Say Goodbye to Busywork.",
      right: "100% Accuracy · #1 on SEO, AEO & GEO",
      at: line3At,
      color: C.orange,
      grad: FIRE_X,
    },
  ];

  const pillars = [
    "Catalog Intelligence",
    "Visual Intelligence",
    "Growth Engine",
    "Store Assistant",
    "Website Restructure",
  ];

  return (
    <PromoBackdrop theme={inFinal ? "royal" : "obsidian"}>
      <ConcentricRipples triggerFrame={finalAt + 3} width={1180} height={420} color={C.orange} count={5} />

      {!inFinal ? (
        <AbsoluteFill style={{ padding: "88px 100px", justifyContent: "center", gap: 28 }}>
          {bars.map((b) => {
            const p = spring({ frame: frame - b.at, fps, config: { damping: 14, stiffness: 205 } });
            if (frame < b.at - 2) return null;
            return (
              <div
                key={b.headline}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "34px 46px",
                  borderRadius: 30,
                  background: "linear-gradient(135deg, rgba(24,19,44,0.96) 0%, rgba(14,12,26,0.96) 100%)",
                  border: `2.5px solid ${b.color}`,
                  boxShadow: `0 30px 75px rgba(0,0,0,0.6), 0 0 45px ${b.color}38`,
                  transform: `scale(${0.82 + 0.18 * p}) translateY(${(1 - p) * 32}px)`,
                  opacity: p,
                }}
              >
                <div>
                  <div
                    style={{
                      fontFamily: BRAND_FONT,
                      fontSize: 17,
                      fontWeight: 800,
                      letterSpacing: 3.2,
                      color: b.color === C.violet ? C.lavender : b.color,
                      marginBottom: 6,
                    }}
                  >
                    {b.kicker}
                  </div>
                  <div
                    style={{
                      fontFamily: BRAND_FONT,
                      fontSize: 68,
                      fontWeight: 800,
                      letterSpacing: -2,
                      lineHeight: 1,
                      color: C.white,
                    }}
                  >
                    {b.headline}
                  </div>
                </div>

                <div
                  style={{
                    padding: "14px 28px",
                    borderRadius: 999,
                    backgroundImage: b.grad,
                    fontFamily: BRAND_FONT,
                    fontSize: 24,
                    fontWeight: 800,
                    color: C.white,
                    boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
                  }}
                >
                  {b.right}
                </div>
              </div>
            );
          })}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {/* Warm fire-violet halo behind final logo */}
          <div
            style={{
              position: "absolute",
              width: 1050,
              height: 600,
              borderRadius: "50%",
              background: `radial-gradient(ellipse, ${C.orange}55 0%, ${C.violet}44 45%, transparent 72%)`,
              transform: `scale(${0.85 + 0.2 * finalSpring})`,
            }}
          />

          <div style={{ transform: `translateY(-170px) scale(${0.86 + 0.14 * finalSpring})` }}>
            <Logo size={390} frame={999} inverted showTagline={false} />
          </div>

          <div
            style={{
              marginTop: 155,
              textAlign: "center",
              transform: `scale(${0.84 + 0.16 * finalSpring})`,
            }}
          >
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 104,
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
            <div
              style={{
                marginTop: 14,
                fontFamily: BRAND_FONT,
                fontSize: 30,
                fontWeight: 500,
                color: C.lavender,
              }}
            >
              The All-in-One AI E-Commerce Operating System
            </div>

            {/* 5 Pillar Badges */}
            <div style={{ display: "flex", justifyContent: "center", gap: 14, marginTop: 26 }}>
              {pillars.map((pName) => (
                <div
                  key={pName}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "9px 20px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    fontFamily: BRAND_FONT,
                    fontSize: 19,
                    fontWeight: 700,
                    color: C.white,
                  }}
                >
                  <CheckCircle2 size={18} color={C.orange} />
                  {pName}
                </div>
              ))}
            </div>

            {/* Final CTA Button */}
            <div
              style={{
                marginTop: 34,
                display: "inline-flex",
                alignItems: "center",
                gap: 18,
                padding: "20px 44px",
                borderRadius: 999,
                backgroundImage: FIRE_X,
                boxShadow: "0 24px 65px rgba(247,109,1,0.55), 0 0 0 2px rgba(255,255,255,0.28)",
                fontFamily: BRAND_FONT,
                fontSize: 32,
                fontWeight: 800,
                color: C.white,
              }}
            >
              <Sparkles size={30} color={C.white} />
              Command Your Store Today
              <ArrowRight size={30} color={C.white} />
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Starburst Flare Wipe into Final Resolve */}
      {flare > 0.01 && (
        <AbsoluteFill
          style={{
            alignItems: "center",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 95,
            background: `rgba(255,248,240,${flare * 0.65})`,
          }}
        >
          <FourPointStar size={2200 * flare} color="#FFFFFF" glowColor={C.orange} />
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};
