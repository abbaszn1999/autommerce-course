import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FolderOpen, GalleryHorizontalEnd, Image as ImageIcon, LayoutTemplate } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE, FIRE_X } from "../brand/tokens";
import { PaperBackdrop } from "../components/Backdrop";
import { RiseWords } from "../components/Type";

const PHOTOS = [
  "ACM-1001_01", "IMG_4813", "ACM-1002_02", "ACM-1003_01", "IMG_4816", "ACM-1004_02", "ACM-1005_01",
  "IMG_4810", "ACM-1006_02", "ACM-1007_03", "ACM-1008_01", "IMG_4812", "ACM-1004_05", "ACM-1002_03",
];
const NEEDS = [
  { icon: ImageIcon, text: "A clean main shot" },
  { icon: GalleryHorizontalEnd, text: "A full gallery" },
  { icon: LayoutTemplate, text: "A page that sells" },
];

const FOLDER = { x: 560, y: 600 };
/** Deterministic scatter: where each photo lands in the pile, and its tilt. */
const spot = (i: number) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12543.123;
  const r1 = a - Math.floor(a);
  const r2 = b - Math.floor(b);
  const col = i % 5;
  const row = Math.floor(i / 5);
  return { x: 210 + col * 190 + (r1 - 0.5) * 70, y: 390 + row * 175 + (r2 - 0.5) * 60, rot: (r1 - 0.5) * 34 };
};

/**
 * Lesson 02 opening: what every product needs (three images-shaped needs), then
 * the reality, a supplier folder bursting into a messy pile of photos, and the
 * closing line on studio costs. Timing follows the narration.
 */
export const PhotoChaos: React.FC<{ needsAt: number[]; burstAt: number; finalAt: number }> = ({ needsAt, burstAt, finalAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const folderIn = spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 120 } });
  const folderOut = interpolate(frame, [burstAt + 4, burstAt + 18], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const shake = frame < burstAt ? Math.sin(frame / 1.6) * interpolate(frame, [burstAt - 18, burstAt], [0, 6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const finalBar = interpolate(frame, [finalAt, finalAt + 22], [0, 70], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <PaperBackdrop ringOpacity={0.6}>
      <AbsoluteFill style={{ padding: "96px 120px", fontFamily: BRAND_FONT }}>
        <RiseWords text="Every product needs great images." frame={frame} size={84} weight={800} fire={["images"]} />
      </AbsoluteFill>

      {/* The folder, then the pile it bursts into. */}
      <div
        style={{
          position: "absolute",
          left: FOLDER.x - 190,
          top: FOLDER.y - 150,
          width: 380,
          height: 300,
          borderRadius: 34,
          background: C.white,
          border: `1px solid ${C.mist}`,
          boxShadow: "0 30px 80px rgba(64,0,149,0.14)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 18,
          opacity: folderIn * folderOut,
          transform: `translateX(${shake}px) scale(${0.9 + folderIn * 0.1 + (1 - folderOut) * 0.25})`,
          fontFamily: BRAND_FONT,
        }}
      >
        <FolderOpen size={110} color={C.purple} strokeWidth={1.6} />
        <div style={{ fontSize: 24, fontWeight: 600, color: C.ink }}>supplier_photos_FINAL_v3</div>
        <div style={{ fontSize: 20, fontWeight: 300, fontStyle: "italic", color: C.gray }}>49 files · no order</div>
      </div>
      {PHOTOS.map((name, i) => {
        const p = spring({ frame: frame - burstAt - i * 1.6, fps, config: { damping: 15, stiffness: 120 } });
        const { x, y, rot } = spot(i);
        const px = FOLDER.x + (x - FOLDER.x) * p;
        const py = FOLDER.y + (y - FOLDER.y) * p;
        const drift = Math.sin((frame + i * 9) / 24) * 3;
        return (
          <div
            key={name}
            style={{
              position: "absolute",
              left: px - 82,
              top: py - 82 + drift,
              width: 164,
              opacity: interpolate(p, [0, 0.15], [0, 1], { extrapolateRight: "clamp" }),
              transform: `rotate(${rot * p}deg) scale(${0.4 + p * 0.6})`,
              zIndex: i,
            }}
          >
            <div style={{ width: 164, height: 164, borderRadius: 16, overflow: "hidden", background: C.white, boxShadow: "0 14px 34px rgba(30,20,60,0.22)", border: "4px solid #fff" }}>
              <Img src={staticFile(`l2/photos/${name}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            </div>
            <div
              style={{
                marginTop: 8,
                display: "inline-block",
                padding: "4px 10px",
                borderRadius: 8,
                background: name.startsWith("IMG") ? C.ink : C.white,
                color: name.startsWith("IMG") ? C.white : C.ink,
                fontFamily: "monospace",
                fontSize: 15,
                boxShadow: "0 4px 12px rgba(30,20,60,0.15)",
              }}
            >
              {name}.jpg
            </div>
          </div>
        );
      })}

      {/* What every product needs. */}
      <div style={{ position: "absolute", left: 1210, top: 300, display: "flex", flexDirection: "column", gap: 26, fontFamily: BRAND_FONT }}>
        {NEEDS.map(({ icon: Icon, text }, i) => {
          const p = spring({ frame: frame - needsAt[i], fps, config: { damping: 17, stiffness: 150 } });
          const dim = interpolate(frame, [burstAt, burstAt + 14], [1, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return (
            <div
              key={text}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                width: 560,
                padding: "24px 28px",
                borderRadius: 26,
                background: C.white,
                border: `1px solid ${C.mist}`,
                boxShadow: "0 20px 50px rgba(64,0,149,0.10)",
                opacity: p * dim,
                transform: `translateX(${(1 - p) * 60}px)`,
              }}
            >
              <div style={{ width: 62, height: 62, borderRadius: 18, backgroundImage: FIRE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Icon size={32} color="#fff" strokeWidth={2.2} />
              </div>
              <span style={{ fontSize: 34, fontWeight: 700, color: C.ink, flex: 1 }}>{text}</span>
              <div style={{ width: 34, height: 34, borderRadius: 10, border: `3px dashed ${C.lavender}` }} />
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 1210, bottom: 120, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: finalBar, height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
        <RiseWords text="Studio shoots cost a fortune." frame={frame - finalAt} size={46} weight={700} fire={["fortune"]} stagger={3} />
      </div>
    </PaperBackdrop>
  );
};