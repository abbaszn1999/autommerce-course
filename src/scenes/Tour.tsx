import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE_X } from "../brand/tokens";
import { PaperBackdrop } from "../components/Backdrop";
import { BrowserFrame } from "../components/BrowserFrame";
import { Cursor, type CursorKey } from "../components/Cursor";

/** The app's CSS viewport the screens were captured at (capture/tour.mjs). */
const VIEW = { width: 1600, height: 900 };
const FRAME_W = 1500;

type Stop = {
  id: "dashboard" | "products" | "categories" | "catalog";
  from: number;
  kicker: string;
  title: string;
  line: string;
};

/** When each screen shows, and what the caption says about it. */
const STOPS: Stop[] = [
  { id: "dashboard", from: 0, kicker: "01 · Dashboard", title: "Your store,\none command center.", line: "Every agent shares one catalog, one store and one memory." },
  { id: "products", from: 92, kicker: "02 · Products", title: "Everything\nyou already sell.", line: "New sheets are matched against it: new items to import, existing items to update." },
  { id: "categories", from: 176, kicker: "03 · Categories", title: "Your store's\nown taxonomy.", line: "Categorize can file every product straight into these collections." },
  { id: "catalog", from: 260, kicker: "04 · Catalog Intelligence", title: "Raw worksheets in.\nAgent-ready data out.", line: "Upload, match, review and enrich in one guided workflow." },
];

/** Cursor path in the app's CSS pixels; clicks land on the real sidebar links. */
const CURSOR: CursorKey[] = [
  { frame: 30, x: 900, y: 760 },
  { frame: 78, x: 72, y: 141 },
  { frame: 86, x: 72, y: 141, click: true },
  { frame: 132, x: 300, y: 420 },
  { frame: 162, x: 76, y: 175 },
  { frame: 170, x: 76, y: 175, click: true },
  { frame: 214, x: 520, y: 470 },
  { frame: 246, x: 92, y: 209 },
  { frame: 254, x: 92, y: 209, click: true },
  { frame: 300, x: 1180, y: 330 },
  { frame: 336, x: 1497, y: 233 },
];

/**
 * Camera: zoom and the point (CSS px) to bring toward the centre. The pan is
 * clamped so the screen always fills the window: no empty edges, and with a
 * focus at x/y = 0 the sidebar and header stay fully in view (never half-cut).
 */
const CAMERA: Array<{ frame: number; zoom: number; x: number; y: number }> = [
  { frame: 0, zoom: 1, x: 0, y: 0 },
  { frame: 64, zoom: 1.07, x: 0, y: 0 },
  { frame: 92, zoom: 1, x: 0, y: 0 },
  { frame: 156, zoom: 1.07, x: 0, y: 0 },
  { frame: 176, zoom: 1, x: 0, y: 0 },
  { frame: 240, zoom: 1.07, x: 0, y: 0 },
  { frame: 262, zoom: 1, x: 0, y: 0 },
  { frame: 300, zoom: 1.12, x: 1300, y: 300 },
  { frame: 378, zoom: 1.55, x: 1360, y: 360 },
];

function cameraAt(frame: number) {
  const ease = Easing.bezier(0.45, 0, 0.25, 1);
  const pick = (key: "zoom" | "x" | "y") =>
    interpolate(
      frame,
      CAMERA.map((k) => k.frame),
      CAMERA.map((k) => k[key]),
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease }
    );
  const zoom = pick("zoom");
  const clamp = (value: number, size: number) => Math.min(0, Math.max(size - size * zoom, value));
  const tx = clamp(VIEW.width / 2 - pick("x") * zoom, VIEW.width);
  const ty = clamp(VIEW.height / 2 - pick("y") * zoom, VIEW.height);
  return { zoom, tx, ty };
}

const Caption: React.FC<{ stop: Stop; frame: number; until: number }> = ({ stop, frame, until }) => {
  const { fps } = useVideoConfig();
  const local = frame - stop.from;
  const enter = spring({ frame: local - 4, fps, config: { damping: 18, stiffness: 130 } });
  const exit = interpolate(frame, [until - 8, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const visible = Math.min(enter, exit);
  if (visible <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 92,
        bottom: 74,
        width: 640,
        padding: "28px 34px 30px",
        borderRadius: 28,
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(14px)",
        border: `1px solid ${C.mist}`,
        boxShadow: "0 30px 80px rgba(40,10,80,0.22)",
        fontFamily: BRAND_FONT,
        opacity: visible,
        transform: `translateY(${(1 - enter) * 40}px)`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 12 }}>
        <div style={{ width: 36, height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
        <span style={{ fontSize: 21, fontWeight: 600, letterSpacing: 4, textTransform: "uppercase", color: C.purple }}>
          {stop.kicker}
        </span>
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1.2, color: C.ink, lineHeight: 1.08, whiteSpace: "pre-line" }}>
        {stop.title}
      </div>
      <div style={{ marginTop: 12, fontSize: 25, fontWeight: 300, fontStyle: "italic", color: C.gray, lineHeight: 1.3 }}>{stop.line}</div>
    </div>
  );
};

/** 18–30s: a quick, real tour of the app on the way into Catalog Intelligence. */
export const Tour: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 80 } });
  const tilt = interpolate(enter, [0, 1], [16, 0]);
  const cam = cameraAt(frame);

  return (
    <PaperBackdrop ringOpacity={0.5}>
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", perspective: 2200 }}>
        <div
          style={{
            transform: `translateY(${(1 - enter) * 140 - 10}px) rotateX(${tilt}deg) scale(${0.9 + enter * 0.1})`,
            transformOrigin: "50% 100%",
          }}
        >
          <BrowserFrame width={FRAME_W} contentWidth={VIEW.width} contentHeight={VIEW.height}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.zoom})`,
                transformOrigin: "0 0",
              }}
            >
              {STOPS.map((stop, i) => {
                const next = STOPS[i + 1];
                const show = interpolate(frame, [stop.from, stop.from + 7], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                const hide = next ? interpolate(frame, [next.from + 7, next.from + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
                const opacity = i === 0 ? hide : show * hide;
                if (opacity <= 0) return null;
                // The new page's content settles in like a real page load.
                const settle = i === 0 ? 0 : interpolate(frame, [stop.from, stop.from + 12], [12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
                return (
                  <Img
                    key={stop.id}
                    src={staticFile(`captures/ci-intro/${stop.id}.png`)}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: VIEW.width,
                      height: VIEW.height,
                      opacity,
                      transform: `translateY(${settle}px)`,
                    }}
                  />
                );
              })}
              <Cursor keys={CURSOR} frame={frame} scale={0.85} />
            </div>
          </BrowserFrame>
        </div>
      </AbsoluteFill>
      {STOPS.map((stop, i) => (
        <Caption key={stop.id} stop={stop} frame={frame} until={STOPS[i + 1]?.from ?? 9999} />
      ))}
    </PaperBackdrop>
  );
};

export const TOUR_DURATION = 378;
