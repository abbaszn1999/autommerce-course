import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE_X } from "../brand/tokens";
import { PaperBackdrop } from "../components/Backdrop";
import { RiseWords } from "../components/Type";

const PRODUCTS = [
  "Electric Ride-On Bulldozer 12V",
  "Wooden Train Set · 48 pcs",
  "Smart Kettle 1.7 L",
  "Trail Running Shoe Air 2",
  "Ceramic Table Vase 30 cm",
  "LED Desk Lamp · Dimmable",
];
const COLUMNS = [
  "Title tag",
  "Meta description",
  "Description",
  "Specifications",
  "FAQ",
  "Images",
  "Source URLs",
  "Categories",
];

const ROW_H = 66;
const NAME_W = 400;
const COL_W = 150;

/**
 * Every product needs a stack of columns, and every cell is empty. Timing can
 * follow the narration: when the columns start dropping, how far apart, and
 * when the closing line lands.
 */
export const Problem: React.FC<{ colStart?: number; colEvery?: number; finalAt?: number }> = ({ colStart = 26, colEvery = 7, finalAt = 128 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const COL_START = colStart;
  const COL_EVERY = colEvery;

  const card = spring({ frame: frame - 6, fps, config: { damping: 20, stiffness: 110 } });
  const cells = interpolate(frame, [finalAt - 32, finalAt], [0, 19840], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const counter = interpolate(frame, [finalAt - 36, finalAt - 24], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <PaperBackdrop ringOpacity={0.6}>
      <AbsoluteFill style={{ padding: "96px 120px" }}>
        <RiseWords text="Every product needs data." frame={frame} size={84} weight={800} fire={["data"]} />

        <div
          style={{
            marginTop: 46,
            width: NAME_W + COL_W * COLUMNS.length + 40,
            background: C.white,
            borderRadius: 28,
            boxShadow: "0 30px 80px rgba(64,0,149,0.12), 0 2px 0 rgba(64,0,149,0.04)",
            border: `1px solid ${C.mist}`,
            overflow: "hidden",
            opacity: card,
            transform: `translateY(${(1 - card) * 60}px)`,
            fontFamily: BRAND_FONT,
          }}
        >
          <div style={{ display: "flex", height: ROW_H, alignItems: "center", background: "#FBFAFD", borderBottom: `1px solid ${C.mist}` }}>
            <div style={{ width: NAME_W, paddingLeft: 32, fontSize: 20, fontWeight: 600, color: C.gray, letterSpacing: 1 }}>
              PRODUCT
            </div>
            {COLUMNS.map((column, i) => {
              const p = spring({ frame: frame - COL_START - i * COL_EVERY, fps, config: { damping: 14, stiffness: 160 } });
              return (
                <div key={column} style={{ width: COL_W, display: "flex", justifyContent: "center" }}>
                  <div
                    style={{
                      padding: "8px 12px",
                      borderRadius: 999,
                      background: `${C.purple}12`,
                      border: `1.5px solid ${C.purple}33`,
                      color: C.violet,
                      fontSize: 17,
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      transform: `translateY(${(1 - p) * -40}px) scale(${0.6 + p * 0.4})`,
                      opacity: p,
                    }}
                  >
                    {column}
                  </div>
                </div>
              );
            })}
          </div>
          {PRODUCTS.map((name, row) => (
            <div key={name} style={{ display: "flex", height: ROW_H, alignItems: "center", borderBottom: row < PRODUCTS.length - 1 ? `1px solid ${C.mist}` : "none" }}>
              <div style={{ width: NAME_W, paddingLeft: 32, fontSize: 22, fontWeight: 500, color: C.ink, whiteSpace: "nowrap" }}>
                {name}
              </div>
              {COLUMNS.map((column, i) => {
                const appear = interpolate(frame, [COL_START + i * COL_EVERY + 4 + row * 2, COL_START + i * COL_EVERY + 12 + row * 2], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                const pulse = 0.55 + 0.45 * Math.sin((frame + row * 7 + i * 5) / 7);
                return (
                  <div key={column} style={{ width: COL_W, display: "flex", justifyContent: "center", alignItems: "center", gap: 8, opacity: appear }}>
                    <div style={{ width: 84, height: 12, borderRadius: 6, background: C.mist }} />
                    <div style={{ width: 9, height: 9, borderRadius: "50%", background: C.red, opacity: pulse }} />
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 44, width: NAME_W + COL_W * COLUMNS.length + 40 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              opacity: counter,
              transform: `translateY(${(1 - counter) * 20}px)`,
              fontFamily: BRAND_FONT,
            }}
          >
            <div style={{ fontSize: 58, fontWeight: 800, color: C.ink, fontVariantNumeric: "tabular-nums", letterSpacing: -1 }}>
              {Math.round(cells).toLocaleString("en-US")}
            </div>
            <div style={{ fontSize: 24, fontWeight: 300, fontStyle: "italic", color: C.gray, lineHeight: 1.2 }}>
              empty cells
              <br />
              2,480 products × 8 columns
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: interpolate(frame, [finalAt, finalAt + 22], [0, 70], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }), height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
            <RiseWords text="By hand, that's weeks." frame={frame - finalAt} size={58} weight={700} fire={["weeks"]} stagger={3} />
          </div>
        </div>
      </AbsoluteFill>
    </PaperBackdrop>
  );
};
