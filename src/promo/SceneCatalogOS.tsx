import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CheckCircle2, Eye, FileSpreadsheet, FolderTree, Globe, Image as ImageIcon, Sparkles, Wand2 } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE_X } from "../brand/tokens";
import {
  ConcentricRipples,
  FloatingCalloutCard,
  MetallicSwooshOverlay,
  PillarHeader,
  PromoBackdrop,
  ShowcaseBrowser,
} from "./primitives";

/**
 * Act 3A (os-ci-intro):
 * "First: Catalog Intelligence. Drop in any messy supplier spreadsheet, and auto-match every product in seconds."
 */
export const SceneCatalogIntro: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const dropAt = s(2.35); // "Drop in any messy supplier spreadsheet"
  const matchAt = s(4.55); // "and auto-match every product in seconds"

  const titleSpring = spring({ frame: frame - s(0.1), fps, config: { damping: 14, stiffness: 190 } });
  const browserSpring = spring({ frame: frame - dropAt, fps, config: { damping: 15, stiffness: 165 } });

  const activeFile =
    frame >= matchAt ? "captures/b-matching/06-review-existing.png" : "captures/a-new-project/05-uploaded.png";

  return (
    <PromoBackdrop theme="obsidian">
      <PillarHeader number="01" title="Catalog Intelligence" replaces="Data Entry Teams & PIM Software" />
      <ConcentricRipples triggerFrame={s(0.8)} width={1100} height={340} color={C.orange} count={4} />
      <MetallicSwooshOverlay triggerFrame={dropAt - 3} duration={15} />
      <MetallicSwooshOverlay triggerFrame={matchAt - 3} duration={15} />

      {frame < dropAt ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              textAlign: "center",
              transform: `scale(${0.8 + 0.2 * titleSpring})`,
              opacity: titleSpring,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 26px",
                borderRadius: 999,
                background: "rgba(247,109,1,0.16)",
                border: `1.5px solid ${C.orange}`,
                fontFamily: BRAND_FONT,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 3,
                color: C.orange,
                marginBottom: 22,
              }}
            >
              <FileSpreadsheet size={24} color={C.orange} />
              PILLAR 01 · DATA FOUNDATION
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 116,
                fontWeight: 800,
                letterSpacing: -3,
                lineHeight: 0.98,
                color: C.white,
              }}
            >
              Catalog{" "}
              <span
                style={{
                  backgroundImage: FIRE_X,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Intelligence
              </span>
            </div>
            <div
              style={{
                marginTop: 20,
                fontFamily: BRAND_FONT,
                fontSize: 34,
                fontWeight: 500,
                color: "rgba(255,255,255,0.78)",
              }}
            >
              Turn raw supplier chaos into a verified, store-ready catalog.
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 48 }}>
          <div
            style={{
              transform: `scale(${0.86 + 0.14 * browserSpring}) translateX(${frame >= matchAt ? -110 : 90}px)`,
            }}
          >
            <ShowcaseBrowser
              file={activeFile}
              width={1260}
              tiltX={5}
              tiltY={frame >= matchAt ? 6 : -6}
              zoom={1.04}
              label={
                frame >= matchAt
                  ? "app.autommerce.ai / catalog-intelligence / review-matches"
                  : "app.autommerce.ai / catalog-intelligence / upload"
              }
            />
          </div>

          {/* Left Callout on Upload */}
          {frame < matchAt && (
            <FloatingCalloutCard
              enterFrame={dropAt + 4}
              badge="STEP 1 · RAW UPLOAD"
              title="Drop Any Supplier Sheet"
              subtitle="Excel or CSV with messy headers, missing specs & empty image cells."
              accent={C.orange}
              style={{ position: "absolute", left: 78, bottom: 92, width: 470, zIndex: 40 }}
            />
          )}

          {/* Right Callout on Auto-Match */}
          {frame >= matchAt && (
            <FloatingCalloutCard
              enterFrame={matchAt + 2}
              badge="STEP 2 · INSTANT DEDUPE"
              title="Auto-Matched in Seconds"
              subtitle="Splits Existing vs. New SKUs against your master catalog automatically."
              accent="#22C55E"
              style={{ position: "absolute", right: 74, bottom: 88, width: 490, zIndex: 40 }}
            />
          )}
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};

/**
 * Act 3B (os-ci-magic):
 * "Ask for any column. Instruct any column in plain English. It finds official sources,
 *  pulls product images, runs Google Lens, categorizes your taxonomy, and writes specs
 *  and FAQs with one hundred percent data accuracy."
 */
export const SceneCatalogMagic: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  // Key spoken beats from Whisper:
  // Ask@0 for@0.36 any@0.68 column@1
  // Instruct@2.28 any@2.28 column@2.62 in@2.78 plain@3.22 English@3.48
  // finds@4.68 official@4.86 sources@5.22
  // pulls@6.2 product@6.26 images@6.6
  // runs@7.5 Google@7.5 Lens@7.8
  // categorizes@8.82 your@9.12 taxonomy@9.44
  // writes@10.4 specs@10.64 and@10.92 FAQs@11.12
  // with@11.82 100@11.98 data@12.8 accuracy@13.18

  const sourcesAt = s(4.5);
  const imagesAt = s(6.05);
  const lensAt = s(7.35);
  const catAt = s(8.68);
  const specsAt = s(10.2);
  const accuracyAt = s(11.75);

  let mainScreen = "captures/c3-enrich/19-custom-instructed.png";
  let urlLabel = "app.autommerce.ai / catalog-intelligence / custom-columns";
  if (frame >= accuracyAt) {
    mainScreen = "captures/c3-enrich/39-enrich-results-end.png";
    urlLabel = "app.autommerce.ai / catalog-intelligence / verified-output";
  } else if (frame >= specsAt) {
    mainScreen = "captures/c6-html/22-specs-preview.png";
    urlLabel = "app.autommerce.ai / catalog-intelligence / html-specs-faq";
  } else if (frame >= catAt) {
    mainScreen = "captures/c4-categorize/10-categorize-results.png";
    urlLabel = "app.autommerce.ai / catalog-intelligence / categorize";
  } else if (frame >= lensAt) {
    mainScreen = "captures/c2-lens/13-lens-results.png";
    urlLabel = "app.autommerce.ai / catalog-intelligence / google-lens";
  } else if (frame >= imagesAt) {
    mainScreen = "captures/c1-finder/41-images-done.png";
    urlLabel = "app.autommerce.ai / catalog-intelligence / image-finder";
  } else if (frame >= sourcesAt) {
    mainScreen = "captures/c1-finder/18-sources-done.png";
    urlLabel = "app.autommerce.ai / catalog-intelligence / source-finder";
  }

  const featureBadges = [
    { label: "Official Sources", at: sourcesAt, icon: Globe, color: "#38BDF8" },
    { label: "Product Images", at: imagesAt, icon: ImageIcon, color: C.orange },
    { label: "Google Lens Match", at: lensAt, icon: Eye, color: "#A855F7" },
    { label: "Smart Taxonomy", at: catAt, icon: FolderTree, color: "#22C55E" },
    { label: "HTML Specs & FAQs", at: specsAt, icon: Sparkles, color: "#F43F5E" },
  ];

  const accSpring = spring({
    frame: frame - accuracyAt,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.75 },
  });

  return (
    <PromoBackdrop theme="obsidian">
      <PillarHeader number="01" title="Catalog Intelligence" replaces="Manual Research & Copywriting" />
      <MetallicSwooshOverlay triggerFrame={sourcesAt - 3} duration={14} />
      <MetallicSwooshOverlay triggerFrame={specsAt - 3} duration={14} />
      <ConcentricRipples triggerFrame={accuracyAt} width={1180} height={380} color="#22C55E" count={5} />

      <AbsoluteFill style={{ padding: "118px 72px 48px", display: "flex", flexDirection: "row", gap: 36 }}>
        {/* Left Column: Kinetic Command Stack & Capability Checklist */}
        <div style={{ width: 560, display: "flex", flexDirection: "column", justifyContent: "space-between", zIndex: 30 }}>
          {/* Kinetic Prompt Card */}
          <div
            style={{
              padding: "28px 30px",
              borderRadius: 28,
              background: "linear-gradient(145deg, rgba(24,19,42,0.96) 0%, rgba(15,12,28,0.96) 100%)",
              border: `2px solid ${C.orange}88`,
              boxShadow: "0 28px 65px rgba(0,0,0,0.55)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <Wand2 size={22} color={C.orange} />
              <span
                style={{
                  fontFamily: BRAND_FONT,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: 2.5,
                  color: C.orange,
                }}
              >
                CUSTOM AI COLUMNS
              </span>
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: -1,
                lineHeight: 1.04,
                color: C.white,
              }}
            >
              Ask for{" "}
              <span
                style={{
                  backgroundImage: FIRE_X,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                any column.
              </span>
            </div>
            {frame >= s(2.15) && (
              <div
                style={{
                  marginTop: 8,
                  fontFamily: BRAND_FONT,
                  fontSize: 34,
                  fontWeight: 700,
                  letterSpacing: -0.6,
                  lineHeight: 1.1,
                  color: C.lavender,
                }}
              >
                Instruct any column in plain English.
              </div>
            )}
          </div>

          {/* 5 Capability Pills lighting up in real time */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {featureBadges.map((b) => {
              const active = frame >= b.at;
              const p = spring({ frame: frame - b.at, fps, config: { damping: 14, stiffness: 200 } });
              const Icon = b.icon;
              return (
                <div
                  key={b.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "14px 22px",
                    borderRadius: 18,
                    background: active ? "rgba(28,23,50,0.95)" : "rgba(255,255,255,0.04)",
                    border: `1.5px solid ${active ? b.color : "rgba(255,255,255,0.08)"}`,
                    transform: `scale(${active ? 0.94 + 0.06 * p : 0.94}) translateX(${active ? (1 - p) * -20 : 0}px)`,
                    opacity: active ? 1 : 0.38,
                    boxShadow: active ? `0 14px 34px rgba(0,0,0,0.4), 0 0 22px ${b.color}33` : "none",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <Icon size={24} color={active ? b.color : "rgba(255,255,255,0.4)"} />
                    <span
                      style={{
                        fontFamily: BRAND_FONT,
                        fontSize: 24,
                        fontWeight: 700,
                        color: C.white,
                      }}
                    >
                      {b.label}
                    </span>
                  </div>
                  {active && (
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: 999,
                        background: `${b.color}28`,
                        fontFamily: BRAND_FONT,
                        fontSize: 14,
                        fontWeight: 800,
                        color: b.color,
                        letterSpacing: 1.2,
                      }}
                    >
                      VERIFIED
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: 3D Live Browser Switching Modes */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <ShowcaseBrowser
            file={mainScreen}
            width={1140}
            tiltX={4}
            tiltY={-6}
            zoom={1.03}
            label={urlLabel}
          />

          {/* Secondary Picture-in-Picture preview card during Specs/FAQ */}
          {frame >= specsAt && frame < accuracyAt && (
            <div
              style={{
                position: "absolute",
                right: 12,
                bottom: 18,
                width: 440,
                borderRadius: 20,
                overflow: "hidden",
                border: `2px solid ${C.orange}`,
                boxShadow: "0 30px 70px rgba(0,0,0,0.65)",
              }}
            >
              <Img src={staticFile("captures/c6-html/24-faq-popup.png")} style={{ width: "100%", display: "block" }} />
            </div>
          )}

          {/* 100% DATA ACCURACY HERO STAMP at 11.8s */}
          {frame >= accuracyAt && (
            <div
              style={{
                position: "absolute",
                right: 36,
                bottom: 32,
                padding: "26px 38px",
                borderRadius: 28,
                background: "linear-gradient(135deg, #062819 0%, #0D3B26 100%)",
                border: "2.5px solid #22C55E",
                boxShadow: "0 35px 90px rgba(0,0,0,0.75), 0 0 60px rgba(34,197,94,0.45)",
                display: "flex",
                alignItems: "center",
                gap: 22,
                transform: `scale(${0.75 + 0.25 * accSpring})`,
                zIndex: 50,
              }}
            >
              <CheckCircle2 size={64} color="#4ADE80" />
              <div>
                <div
                  style={{
                    fontFamily: BRAND_FONT,
                    fontSize: 18,
                    fontWeight: 800,
                    letterSpacing: 3,
                    color: "#86EFAC",
                  }}
                >
                  GROUNDED IN OFFICIAL SOURCES
                </div>
                <div
                  style={{
                    fontFamily: BRAND_FONT,
                    fontSize: 56,
                    fontWeight: 800,
                    letterSpacing: -1.5,
                    lineHeight: 1,
                    color: C.white,
                  }}
                >
                  100% Data Accuracy
                </div>
              </div>
            </div>
          )}
        </div>
      </AbsoluteFill>
    </PromoBackdrop>
  );
};
