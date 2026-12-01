import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Camera, Image as ImageIcon, LayoutGrid, Sparkles } from "lucide-react";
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
 * Act 4A (os-vi-studio):
 * "Second: Visual Intelligence. Drop raw supplier photos to match every SKU,
 *  then scrape or generate full studio and lifestyle galleries automatically."
 */
export const SceneVisualStudio: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const classifyAt = s(2.5); // "Drop raw supplier photos to match every SKU"
  const galleryAt = s(5.3); // "then scrape or generate full studio and lifestyle galleries"

  const titleSpring = spring({ frame: frame - s(0.1), fps, config: { damping: 14, stiffness: 190 } });

  const mainFile =
    frame >= galleryAt
      ? "captures/v2b-generate/31-gen-results.png"
      : frame >= s(3.75)
        ? "captures/v1b-result/01-result.png"
        : "captures/v1-classify/10-dropped.png";

  const galleryShots = [
    { file: "captures/v2b-generate/32-gen-mouse-1.png", tag: "Hero Angle", delay: 4 },
    { file: "captures/v2b-generate/34-gen-mouse-3.png", tag: "Lifestyle Desk", delay: 9 },
    { file: "captures/v2b-generate/36-gen-dualsense-1.png", tag: "Studio Lighting", delay: 14 },
    { file: "captures/v2b-generate/38-gen-dualsense-3.png", tag: "In-Action Shot", delay: 19 },
  ];

  return (
    <PromoBackdrop theme="royal">
      <PillarHeader number="02" title="Visual Intelligence" replaces="Photoshop & Product Studios" accent="#38BDF8" />
      <ConcentricRipples triggerFrame={s(0.8)} width={1100} height={340} color="#38BDF8" count={4} />
      <MetallicSwooshOverlay triggerFrame={classifyAt - 3} duration={15} />
      <MetallicSwooshOverlay triggerFrame={galleryAt - 3} duration={15} />

      {frame < classifyAt ? (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center", transform: `scale(${0.8 + 0.2 * titleSpring})`, opacity: titleSpring }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                padding: "10px 26px",
                borderRadius: 999,
                background: "rgba(56,189,248,0.16)",
                border: "1.5px solid #38BDF8",
                fontFamily: BRAND_FONT,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 3,
                color: "#7DD3FC",
                marginBottom: 22,
              }}
            >
              <Camera size={24} color="#38BDF8" />
              PILLAR 02 · CREATIVE STUDIO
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
              Visual{" "}
              <span
                style={{
                  backgroundImage: ARC,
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
                color: "rgba(255,255,255,0.8)",
              }}
            >
              Classify raw supplier dumps. Scrape or generate studio galleries at scale.
            </div>
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingTop: 48 }}>
          <div style={{ transform: `translateX(${frame >= galleryAt ? 140 : -90}px)` }}>
            <ShowcaseBrowser
              file={mainFile}
              width={1220}
              tiltX={5}
              tiltY={frame >= galleryAt ? -6 : 6}
              zoom={1.03}
              label={
                frame >= galleryAt
                  ? "app.autommerce.ai / products-gallery / studio-generator"
                  : "app.autommerce.ai / image-classify / sku-groups"
              }
            />
          </div>

          {frame < galleryAt ? (
            <FloatingCalloutCard
              enterFrame={classifyAt + 3}
              badge="IMAGE CLASSIFICATION"
              title="Raw Photo Dump → Matched SKUs"
              subtitle="Drops a folder of unlabelled supplier photos and groups every angle by product."
              accent="#38BDF8"
              style={{ position: "absolute", right: 72, bottom: 86, width: 490, zIndex: 40 }}
            />
          ) : (
            <div
              style={{
                position: "absolute",
                left: 68,
                top: 152,
                width: 520,
                display: "flex",
                flexDirection: "column",
                gap: 18,
                zIndex: 45,
              }}
            >
              <FloatingCalloutCard
                enterFrame={galleryAt + 2}
                badge="PRODUCTS GALLERY · SCRAPE + AI"
                title="Full Multi-Angle Galleries"
                subtitle="Scrapes missing angles from the web or generates studio & lifestyle shots with your brand logo."
                accent={C.orange}
              />

              {/* 2x2 Fan of Generated Studio & Lifestyle Shots */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                {galleryShots.map((shot) => {
                  const p = spring({
                    frame: frame - (galleryAt + shot.delay),
                    fps,
                    config: { damping: 14, stiffness: 190 },
                  });
                  if (frame < galleryAt + shot.delay) return null;
                  return (
                    <div
                      key={shot.file}
                      style={{
                        position: "relative",
                        height: 175,
                        borderRadius: 18,
                        overflow: "hidden",
                        border: "2px solid rgba(255,255,255,0.25)",
                        boxShadow: "0 22px 45px rgba(0,0,0,0.55)",
                        transform: `scale(${0.75 + 0.25 * p})`,
                        opacity: p,
                        background: "#12101B",
                      }}
                    >
                      <Img
                        src={staticFile(shot.file)}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          left: 10,
                          bottom: 10,
                          padding: "4px 12px",
                          borderRadius: 999,
                          background: "rgba(12,10,22,0.86)",
                          border: `1px solid ${C.orange}`,
                          fontFamily: BRAND_FONT,
                          fontSize: 13,
                          fontWeight: 700,
                          color: C.white,
                        }}
                      >
                        {shot.tag}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </PromoBackdrop>
  );
};

/**
 * Act 4B (os-vi-story):
 * "And with Products Visualizer, turn any row into rich A-plus visual storytelling
 *  sections, ready to embed on your storefront."
 */
export const SceneVisualStory: React.FC<{ voStart?: number }> = ({ voStart = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (sec: number) => voStart + Math.round(sec * fps);

  const heroAt = s(1.9); // "turn any row into rich A-plus visual storytelling sections"
  const embedAt = s(4.8); // "ready to embed on your storefront"

  const mainFile =
    frame >= embedAt
      ? "captures/v3b-showcase/10-kitchen-hero.png"
      : frame >= heroAt
        ? "captures/v3b-showcase/02-robot-hero.png"
        : "captures/v3-visualizer/29-results.png";

  const layouts = [
    { name: "Zigzag Feature Story", at: s(0.6) },
    { name: "Bento Feature Grid", at: s(1.8) },
    { name: "Interactive Carousel", at: s(3.1) },
    { name: "Full-Bleed Showcase", at: s(4.3) },
  ];

  return (
    <PromoBackdrop theme="obsidian">
      <PillarHeader number="02" title="Products Visualizer" replaces="A+ Content Agencies & Designers" accent={C.orange} />
      <MetallicSwooshOverlay triggerFrame={heroAt - 3} duration={14} />
      <MetallicSwooshOverlay triggerFrame={embedAt - 3} duration={14} />

      <AbsoluteFill style={{ padding: "118px 72px 48px", display: "flex", flexDirection: "row", gap: 36 }}>
        {/* Left 3D Browser showing real Visualizer output */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
          <ShowcaseBrowser
            file={mainFile}
            width={1140}
            tiltX={5}
            tiltY={6}
            zoom={1.03}
            label="app.autommerce.ai / products-visualizer / a-plus-storytelling"
          />

          {/* Secondary floating card showing scrolled interactive layout */}
          {frame >= heroAt && (
            <div
              style={{
                position: "absolute",
                left: 16,
                bottom: 18,
                width: 470,
                borderRadius: 20,
                overflow: "hidden",
                border: `2px solid ${C.orange}`,
                boxShadow: "0 30px 75px rgba(0,0,0,0.7)",
              }}
            >
              <Img
                src={staticFile(
                  frame >= embedAt
                    ? "captures/v3b-showcase/14-kitchen-carousel.png"
                    : "captures/v3b-showcase/04-robot-scroll-2.png"
                )}
                style={{ width: "100%", display: "block" }}
              />
            </div>
          )}
        </div>

        {/* Right Column: Visual Storytelling Controls & Layouts */}
        <div style={{ width: 540, display: "flex", flexDirection: "column", justifyContent: "space-between", zIndex: 35 }}>
          <div
            style={{
              padding: "28px 30px",
              borderRadius: 28,
              background: "linear-gradient(145deg, rgba(25,19,44,0.96) 0%, rgba(16,13,30,0.96) 100%)",
              border: `2px solid ${C.orange}88`,
              boxShadow: "0 28px 65px rgba(0,0,0,0.55)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <LayoutGrid size={22} color={C.orange} />
              <span
                style={{
                  fontFamily: BRAND_FONT,
                  fontSize: 16,
                  fontWeight: 800,
                  letterSpacing: 2.5,
                  color: C.orange,
                }}
              >
                A+ VISUAL STORYTELLING
              </span>
            </div>
            <div
              style={{
                fontFamily: BRAND_FONT,
                fontSize: 44,
                fontWeight: 800,
                letterSpacing: -1,
                lineHeight: 1.05,
                color: C.white,
              }}
            >
              Turn Any Row Into a{" "}
              <span
                style={{
                  backgroundImage: FIRE_X,
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                Storefront Landing Page.
              </span>
            </div>
            <div
              style={{
                marginTop: 12,
                fontFamily: BRAND_FONT,
                fontSize: 21,
                color: "rgba(255,255,255,0.76)",
                lineHeight: 1.35,
              }}
            >
              Bespoke lifestyle visuals paired with conversion copy—ready to embed on Shopify or WooCommerce.
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {layouts.map((l, idx) => {
              const active = frame >= l.at;
              const p = spring({ frame: frame - l.at, fps, config: { damping: 14, stiffness: 195 } });
              return (
                <div
                  key={l.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "16px 24px",
                    borderRadius: 18,
                    background: active ? "rgba(32,24,58,0.95)" : "rgba(255,255,255,0.04)",
                    border: `1.5px solid ${active ? C.orange : "rgba(255,255,255,0.08)"}`,
                    transform: `scale(${active ? 0.94 + 0.06 * p : 0.94})`,
                    opacity: active ? 1 : 0.4,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <Sparkles size={22} color={active ? C.orange : "rgba(255,255,255,0.4)"} />
                    <span style={{ fontFamily: BRAND_FONT, fontSize: 24, fontWeight: 700, color: C.white }}>
                      0{idx + 1} · {l.name}
                    </span>
                  </div>
                  {active && (
                    <span
                      style={{
                        padding: "4px 12px",
                        borderRadius: 999,
                        background: "rgba(34,197,94,0.22)",
                        fontFamily: BRAND_FONT,
                        fontSize: 14,
                        fontWeight: 800,
                        color: "#86EFAC",
                      }}
                    >
                      EMBED READY
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </PromoBackdrop>
  );
};
