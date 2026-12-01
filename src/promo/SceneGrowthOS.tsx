import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Bot, Compass, FileText, Globe, HelpCircle, Link2, Newspaper, Search, Sparkles, TrendingUp } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { ARC, C, FIRE_X } from "../brand/tokens";
import {
  ConcentricRipples,
  FloatingCalloutCard,
  MetallicSwooshOverlay,
  PillarHeader,
  PromoBackdrop,
  ShowcaseBrowser,
} from "./primitives";

/**
 * Act 5A (os-ge-discover):
 * "Third: the Growth Engine. It reads your niches and catalog, extracts tens of thousands
 *  of real buyer searches, and builds vector-matched collections with an instant revenue forecast."
 */
export const SceneGrowthDiscover: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const nichesAt = s(2.2);
  const extractAt = s(4.1);
  const collectionsAt = s(6.45);
  const forecastAt = s(8.2);

  const titleSpring = spring({ frame: frame - s(0.1), fps, config: { damping: 14, stiffness: 190 } });

  let mainFile = "captures/g1-discover/04-niches.png";
  let label = "app.autommerce.ai / growth-engine / 01-niches-and-seeds";
  let badge = "STAGES 1–3 · NICHES, CATALOG & SEEDS";
  let cardTitle = "Reads Your Store & Seeds Demand";
  let cardSub = "Maps your taxonomy, enforces SKU depth, and prices seed terms upfront.";
  let cardAccent = "#22C55E";

  if (frame >= forecastAt) {
    mainFile = "captures/g2-build/09-proposal.png";
    label = "app.autommerce.ai / growth-engine / roi-revenue-forecast";
    badge = "INSTANT ROI PROPOSAL";
    cardTitle = "5% · 12% · 25% Capture Scenarios";
    cardSub = "Calculates monthly search demand, AOV, and projected revenue before you publish.";
    cardAccent = C.orange;
  } else if (frame >= collectionsAt) {
    mainFile = "captures/g2-build/07-matched-5.png";
    label = "app.autommerce.ai / growth-engine / 05-vector-collections";
    badge = "STAGE 5 · AI + VECTOR COLLECTIONS";
    cardTitle = "A Dedicated Page for Every Search";
    cardSub = "Matches products by vector cosine similarity + 4-rule AI exclusion checks.";
    cardAccent = "#A855F7";
  } else if (frame >= extractAt) {
    mainFile = "captures/g2-build/02-extract-suitable.png";
    label = "app.autommerce.ai / growth-engine / 04-keyword-extraction";
    badge = "STAGE 4 · MASS INTENT EXTRACTION";
    cardTitle = "Tens of Thousands of Buyer Searches";
    cardSub = "Separates commercial collection terms from informational blog topics automatically.";
    cardAccent = "#38BDF8";
  }

  return (
    <PromoBackdrop theme="obsidian">
      <PillarHeader number="03" title="Growth Engine" replaces="SEO Agencies & Keyword Tools" accent="#22C55E" />
      <ConcentricRipples triggerFrame={s(0.8)} width={1100} height={340} color="#22C55E" count={4} />
      <MetallicSwooshOverlay triggerFrame={nichesAt - 3} duration={14} />
      <MetallicSwooshOverlay triggerFrame={extractAt - 3} duration={14} />
      <MetallicSwooshOverlay triggerFrame={collectionsAt - 3} duration={14} />
      <MetallicSwooshOverlay triggerFrame={forecastAt - 3} duration={14} />

      {frame < nichesAt ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", transform: `scale(${0.8 + 0.2 * titleSpring})`, opacity: titleSpring }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 26px",
                borderRadius: 999,
                background: "rgba(34,197,94,0.16)",
                border: "1.5px solid #22C55E",
                fontFamily: BRAND_FONT,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 3,
                color: "#86EFAC",
                marginBottom: 22,
              }}
            >
              <Compass size={24} color="#22C55E" />
              PILLAR 03 · 7-STAGE DEMAND ENGINE
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 118,
                fontWeight: 800,
                letterSpacing: -3,
                lineHeight: 0.98,
                color: C.white,
              }}
            >
              Growth{" "}
              <span
                style={{
                  backgroundImage: FIRE_X,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Engine
              </span>
            </div>
            <div
              style={{
                marginTop: 20,
                fontFamily: BRAND_FONT,
                fontSize: 34,
                fontWeight: 500,
                color: "rgba(255,255,255,0.8)",
              }}
            >
              Dominate every niche. Build a high-converting collection for every buyer search.
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 48 }}>
          <div style={{ transform: "translateX(-115px)" }}>
            <ShowcaseBrowser
              file={mainFile}
              width={1220}
              tiltX={5}
              tiltY={5}
              zoom={1.03}
              label={label}
            />
          </div>

          <FloatingCalloutCard
            key={badge}
            enterFrame={
              frame >= forecastAt
                ? forecastAt
                : frame >= collectionsAt
                  ? collectionsAt
                  : frame >= extractAt
                    ? extractAt
                    : nichesAt
            }
            badge={badge}
            title={cardTitle}
            subtitle={cardSub}
            accent={cardAccent}
            style={{ position: "absolute", right: 64, bottom: 78, width: 510, zIndex: 45 }}
          />
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};

/**
 * Act 5B (os-ge-rank):
 * "Every page gets SEO copy, FAQs, internal links, and authority articles—ranking you
 *  number one for every long-tail query on Google SEO, AEO, and GEO."
 */
export const SceneGrowthRank: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const faqAt = s(2.75);
  const linksAt = s(3.95);
  const articlesAt = s(4.75);
  const rankFlipAt = s(6.35); // "ranking you number one for every long-tail query on Google SEO, AEO, and GEO"
  const seoAt = s(9.35);
  const aeoAt = s(10.65);
  const geoAt = s(11.45);

  let mainFile = "captures/g3-optimize/03-seo-text.png";
  if (frame >= articlesAt) mainFile = "captures/g3-optimize/12-strategy.png";
  else if (frame >= linksAt) mainFile = "captures/g4b-links/01-links-image-tiles.png";
  else if (frame >= faqAt) mainFile = "captures/g3-optimize/06-preview.png";

  const onPageStack = [
    { label: "On-Page SEO Copy", at: s(0.4), icon: FileText, color: C.orange },
    { label: "FAQ Schema Blocks", at: faqAt, icon: HelpCircle, color: "#38BDF8" },
    { label: "Internal Link Widgets", at: linksAt, icon: Link2, color: "#A855F7" },
    { label: "Authority Blog Articles", at: articlesAt, icon: Newspaper, color: "#22C55E" },
  ];

  const engines = [
    {
      code: "GOOGLE SEO",
      title: "Search Engine Dominance",
      desc: "Every long-tail collection & authority article interlinked with live XML sitemaps.",
      at: seoAt,
      color: "#22C55E",
      icon: Search,
    },
    {
      code: "AEO",
      title: "Answer Engine Optimization",
      desc: "Structured FAQ blocks & verified product specs built for instant Featured Snippets.",
      at: aeoAt,
      color: C.orange,
      icon: Sparkles,
    },
    {
      code: "GEO",
      title: "Generative Engine Optimization",
      desc: "Semantic authority designed to be cited first by ChatGPT, Perplexity & AI Overviews.",
      at: geoAt,
      color: "#A855F7",
      icon: Globe,
    },
  ];

  const rankHeaderSpring = spring({ frame: frame - rankFlipAt, fps, config: { damping: 14, stiffness: 190 } });

  return (
    <PromoBackdrop theme={frame >= rankFlipAt ? "royal" : "obsidian"}>
      <PillarHeader number="03" title="Growth Engine · Stages 6 & 7" replaces="SEO Copywriters & Content Teams" accent="#22C55E" />
      <MetallicSwooshOverlay triggerFrame={rankFlipAt - 3} duration={16} />
      <ConcentricRipples triggerFrame={rankFlipAt + 4} width={1320} height={320} color={C.orange} count={4} />

      {frame < rankFlipAt ? (
        <AbsoluteFill style={{ padding: "118px 72px 48px", display: "flex", flexDirection: "row", gap: 36 }}>
          {/* Left Column: 4 On-Page + Content Authority Layers */}
          <div style={{ width: 520, display: "flex", flexDirection: "column", justifyContent: "space-between", zIndex: 35 }}>
            <div
              style={{
                padding: "26px 28px",
                borderRadius: 26,
                background: "rgba(22,18,40,0.95)",
                border: "2px solid rgba(34,197,94,0.65)",
              }}
            >
              <div style={{ fontFamily: BRAND_FONT, fontSize: 16, fontWeight: 800, letterSpacing: 2.5, color: "#86EFAC" }}>
                STAGES 6 & 7 · ON-PAGE & STRATEGY
              </div>
              <div style={{ fontFamily: BRAND_FONT, fontSize: 42, fontWeight: 800, letterSpacing: -1, lineHeight: 1.05, color: C.white, marginTop: 6 }}>
                Every Collection Page,{" "}
                <span style={{ backgroundImage: FIRE_X, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
                  Built to Rank #1.
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {onPageStack.map((item) => {
                const active = frame >= item.at;
                const p = spring({ frame: frame - item.at, fps, config: { damping: 14, stiffness: 200 } });
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "16px 22px",
                      borderRadius: 18,
                      background: active ? "rgba(28,23,52,0.95)" : "rgba(255,255,255,0.04)",
                      border: `1.5px solid ${active ? item.color : "rgba(255,255,255,0.08)"}`,
                      transform: `scale(${active ? 0.94 + 0.06 * p : 0.94})`,
                      opacity: active ? 1 : 0.38,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <Icon size={24} color={active ? item.color : "rgba(255,255,255,0.4)"} />
                      <span style={{ fontFamily: BRAND_FONT, fontSize: 24, fontWeight: 700, color: C.white }}>
                        {item.label}
                      </span>
                    </div>
                    {active && (
                      <span
                        style={{
                          padding: "4px 12px",
                          borderRadius: 999,
                          background: `${item.color}28`,
                          fontFamily: BRAND_FONT,
                          fontSize: 13,
                          fontWeight: 800,
                          color: item.color,
                        }}
                      >
                        PUBLISHED
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Live 3D Browser */}
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
            <ShowcaseBrowser
              file={mainFile}
              width={1160}
              tiltX={4}
              tiltY={-6}
              zoom={1.03}
              label="app.autommerce.ai / growth-engine / on-page-and-authority"
            />
            {frame >= articlesAt && (
              <div
                style={{
                  position: "absolute",
                  right: 14,
                  bottom: 14,
                  width: 460,
                  borderRadius: 20,
                  overflow: "hidden",
                  border: "2px solid #22C55E",
                  boxShadow: "0 30px 75px rgba(0,0,0,0.7)",
                }}
              >
                <Img src={staticFile("captures/g4-tools/01-article.png")} style={{ width: "100%", display: "block" }} />
              </div>
            )}
          </div>
        </AbsoluteFill>
      ) : (
        /* Phase 2: Rank #1 on Google SEO, AEO & GEO */
        <AbsoluteFill style={{ padding: "122px 84px 56px", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              textAlign: "center",
              transform: `scale(${0.84 + 0.16 * rankHeaderSpring})`,
              opacity: rankHeaderSpring,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                padding: "8px 24px",
                borderRadius: 999,
                background: "rgba(247,109,1,0.18)",
                border: `1.5px solid ${C.orange}`,
                fontFamily: BRAND_FONT,
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 3,
                color: C.orange,
                marginBottom: 14,
              }}
            >
              <TrendingUp size={22} color={C.orange} />
              DOMINATE EVERY LONG-TAIL BUYER QUERY
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 82,
                fontWeight: 800,
                letterSpacing: -2.4,
                lineHeight: 1.02,
                color: C.white,
              }}
            >
              Rank <span style={{ color: C.orange }}>#1</span> Across Search & AI Engines
            </div>
          </div>

          {/* 3 Hero Pillars: GOOGLE SEO · AEO · GEO */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 30, width: "100%", marginBottom: 14 }}>
            {engines.map((e, idx) => {
              const unlocked = frame >= e.at;
              const p = spring({
                frame: frame - (unlocked ? e.at : rankFlipAt + 8 + idx * 5),
                fps,
                config: { damping: 13, stiffness: 195 },
              });
              const Icon = e.icon;
              return (
                <div
                  key={e.code}
                  style={{
                    padding: "36px 34px",
                    borderRadius: 32,
                    background: unlocked
                      ? "linear-gradient(155deg, rgba(28,21,54,0.98) 0%, rgba(15,12,28,0.98) 100%)"
                      : "rgba(20,16,36,0.75)",
                    border: `2.5px solid ${unlocked ? e.color : "rgba(255,255,255,0.14)"}`,
                    boxShadow: unlocked
                      ? `0 35px 85px rgba(0,0,0,0.65), 0 0 55px ${e.color}44`
                      : "0 20px 45px rgba(0,0,0,0.4)",
                    transform: `scale(${unlocked ? 0.92 + 0.08 * p : 0.92}) translateY(${(1 - p) * 28}px)`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
                    <div
                      style={{
                        padding: "8px 20px",
                        borderRadius: 999,
                        background: unlocked ? e.color : "rgba(255,255,255,0.1)",
                        fontFamily: BRAND_FONT,
                        fontSize: 24,
                        fontWeight: 800,
                        letterSpacing: 1.5,
                        color: C.white,
                      }}
                    >
                      {e.code}
                    </div>
                    <Icon size={38} color={unlocked ? e.color : "rgba(255,255,255,0.4)"} />
                  </div>

                  <div
                    style={{
                      fontFamily: BRAND_FONT,
                      fontSize: 38,
                      fontWeight: 800,
                      letterSpacing: -0.8,
                      lineHeight: 1.08,
                      color: C.white,
                      marginBottom: 14,
                    }}
                  >
                    {e.title}
                  </div>
                  <div
                    style={{
                      fontFamily: BRAND_FONT,
                      fontSize: 22,
                      fontWeight: 400,
                      lineHeight: 1.36,
                      color: "rgba(255,255,255,0.78)",
                    }}
                  >
                    {e.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};
