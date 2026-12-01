import React from "react";
import { AbsoluteFill, Easing, Freeze, getInputProps, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import proxies from "../captures/proxies.json";
import { BRAND_FONT } from "../../brand/fonts";
import { C, FIRE_X } from "../../brand/tokens";
import { PaperBackdrop } from "../../components/Backdrop";
import { Cursor, type CursorKey } from "../../components/Cursor";
import { CourseFrame, TITLE_BAR, VIEW, WINDOW_X, WINDOW_Y } from "./CourseFrame";
import { boxOf, type Compiled, timeOf } from "./timeline";
import type { Box, Shot, Side } from "./types";

const centre = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });

// Recordings seek slowly (long GOPs); play the short-GOP proxy when one exists (`--props='{"originals":true}'` opts out).
const PROXIED = new Set<string>(proxies);
const useOriginals = Boolean((getInputProps() as { originals?: boolean }).originals);
function videoSrc(video: string) {
  const stage = /^captures\/course\/([^/]+)\/video\.mp4$/.exec(video)?.[1];
  return stage && PROXIED.has(stage) && !useOriginals ? `captures/course/proxy/${stage}.mp4` : video;
}

// ── Camera ──────────────────────────────────────────────────────────────────
const MOVE = 24;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

function frameFor(box: Box | null, zoom?: number, pad = 72) {
  if (!box) return { zoom: 1, cx: VIEW.width / 2, cy: VIEW.height / 2 };
  const fit = Math.min(VIEW.width / (box.w + pad * 2), VIEW.height / (box.h + pad * 2));
  const { x, y } = centre(box);
  return { zoom: Math.max(1, Math.min(zoom ?? 2.1, fit)), cx: x, cy: y };
}

type CamKey = { at: number; zoom: number; cx: number; cy: number };

function cameraAt(keys: CamKey[], frame: number) {
  let cur = frameFor(null);
  for (const key of keys) {
    if (frame < key.at) break;
    const t = interpolate(frame, [key.at, key.at + MOVE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    cur = { zoom: cur.zoom + (key.zoom - cur.zoom) * t, cx: cur.cx + (key.cx - cur.cx) * t, cy: cur.cy + (key.cy - cur.cy) * t };
  }
  const clamp = (v: number, size: number) => Math.min(0, Math.max(size - size * cur.zoom, v));
  return { zoom: cur.zoom, tx: clamp(VIEW.width / 2 - cur.cx * cur.zoom, VIEW.width), ty: clamp(VIEW.height / 2 - cur.cy * cur.zoom, VIEW.height) };
}

// ── Cursor from the action log ──────────────────────────────────────────────
function cursorKeys(shot: Shot, c: Compiled): CursorKey[] {
  const raw: CursorKey[] = [];
  const firstMove = shot.log.events.find((e) => e.type === "move");
  raw.push({ frame: 0, ...(firstMove?.from ?? { x: VIEW.width * 0.62, y: VIEW.height * 0.78 }) });
  for (const e of shot.log.events) {
    if (e.type === "move" && e.box && e.from) {
      raw.push({ frame: c.map(e.t), ...e.from });
      raw.push({ frame: c.map(e.t + (e.ms ?? 650) / 1000), ...centre(e.box) });
    }
    if (e.type === "click" && e.x !== undefined) raw.push({ frame: c.map(e.t), x: e.x, y: e.y!, click: true });
  }
  // Keyframes must strictly increase; a jump (an action inside a removed stretch) becomes a 1-frame move.
  const keys: CursorKey[] = [];
  for (const k of raw) {
    const last = keys[keys.length - 1];
    keys.push(last && k.frame <= last.frame ? { ...k, frame: last.frame + 1 } : k);
  }
  return keys;
}

// ── Callout: fire ring + ink label, sized against the zoom ──────────────────
const Callout: React.FC<{ box: Box; label?: string; side?: Side; from: number; until: number; zoom: number }> = ({ box, label, side = "bottom", from, until, zoom }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - from, fps, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(frame, [until - 6, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (frame < from || frame >= until) return null;
  const pad = 7 / zoom;
  const stroke = 3.5 / zoom;
  const radius = 10 / zoom;
  const gap = 12 / zoom;
  const labelStyle: React.CSSProperties =
    side === "top"
      ? { left: 0, bottom: "100%", marginBottom: gap }
      : side === "left"
        ? { right: "100%", top: "50%", marginRight: gap, transform: "translateY(-50%)" }
        : side === "right"
          ? { left: "100%", top: "50%", marginLeft: gap, transform: "translateY(-50%)" }
          : { left: 0, top: "100%", marginTop: gap };
  return (
    <div
      style={{
        position: "absolute",
        left: box.x - pad,
        top: box.y - pad,
        width: box.w + pad * 2,
        height: box.h + pad * 2,
        borderRadius: radius,
        opacity: p * out,
        transform: `scale(${1.06 - p * 0.06})`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          borderRadius: radius,
          padding: stroke,
          background: FIRE_X,
          WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          boxShadow: `0 0 ${16 / zoom}px ${C.orange}55`,
        }}
      />
      {label && (
        <div
          style={{
            position: "absolute",
            ...labelStyle,
            whiteSpace: "nowrap",
            padding: `${9 / zoom}px ${18 / zoom}px`,
            borderRadius: 999,
            background: C.ink,
            color: C.white,
            fontFamily: BRAND_FONT,
            fontWeight: 600,
            fontSize: 22 / zoom,
            boxShadow: `0 ${8 / zoom}px ${22 / zoom}px rgba(20,10,40,0.3)`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/** "Sped up" while a fast stretch plays; "Later" when the edit skips ahead. */
const Chip: React.FC<{ text: string; from: number; until: number }> = ({ text, from, until }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame >= until) return null;
  const p = spring({ frame: frame - from, fps, config: { damping: 18, stiffness: 160 } });
  const out = interpolate(frame, [until - 8, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: WINDOW_Y + TITLE_BAR + 22,
        right: WINDOW_X + 26,
        padding: "9px 20px",
        borderRadius: 999,
        backgroundImage: FIRE_X,
        color: C.white,
        fontFamily: BRAND_FONT,
        fontWeight: 700,
        fontSize: 21,
        letterSpacing: 1,
        opacity: p * out,
        transform: `translateY(${(1 - p) * -14}px)`,
        boxShadow: `0 12px 30px ${C.red}55`,
      }}
    >
      {text}
    </div>
  );
};

/** Until a stage is recorded, a calm placeholder holds its place for timing and review. */
const Pending: React.FC<{ stage: string }> = ({ stage }) => (
  <AbsoluteFill style={{ background: C.paper, alignItems: "center", justifyContent: "center", fontFamily: BRAND_FONT }}>
    <div style={{ fontSize: 22, letterSpacing: 5, textTransform: "uppercase", color: C.gray, fontWeight: 600 }}>Screen recording to come</div>
    <div style={{ marginTop: 14, fontSize: 44, fontWeight: 800, color: C.violet }}>{stage}</div>
  </AbsoluteFill>
);

/**
 * Plays an edited screen recording inside the course window: the kept stretches
 * (normal, fast or frozen), a camera that frames what matters, a cursor that
 * follows the logged pointer, click rings, callouts and the speed chips.
 */
export const ClipPlayer: React.FC<{ shot: Shot; compiled: Compiled }> = ({ shot, compiled }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 90 } });
  const { log } = shot;
  const url =
    typeof shot.url === "string"
      ? shot.url
      : log.pending
        ? shot.url[0].url
        : shot.url.reduce((cur, u) => (frame >= compiled.map(timeOf(log, u.at)) ? u.url : cur), shot.url[0].url);

  if (log.pending) {
    return (
      <PaperBackdrop ringOpacity={0.4}>
        <CourseFrame url={url} label={shot.label} style={{ opacity: enter }}>
          <Pending stage={log.stage} />
        </CourseFrame>
      </PaperBackdrop>
    );
  }

  const camKeys: CamKey[] = (shot.camera ?? []).map((k) => {
    const f = frameFor(k.box === null ? null : boxOf(log, k.box), k.zoom, k.pad);
    return { at: compiled.map(timeOf(log, k.at)), ...f };
  });
  const cam = cameraAt(camKeys, frame);
  const keys = cursorKeys(shot, compiled);
  const chips = compiled.segments.flatMap((s) =>
    s.tag === "sped" ? [{ text: `Sped up ${Number(s.rate.toFixed(1))}×`, from: s.outFrom, until: s.outFrom + s.outLen }] : s.tag === "later" ? [{ text: "Later", from: s.outFrom, until: s.outFrom + 50 }] : []
  );
  const flashes = compiled.segments.filter((s) => s.tag === "later").map((s) => s.outFrom);
  const flash = Math.max(0, ...flashes.map((f) => interpolate(frame, [f - 5, f, f + 9], [0, 0.65, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));

  return (
    <PaperBackdrop ringOpacity={0.4}>
      <CourseFrame
        url={url}
        label={shot.label}
        style={{ opacity: enter, transform: `translateY(${(1 - enter) * 40}px) scale(${0.975 + enter * 0.025})` }}
      >
        <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.zoom})`, transformOrigin: "0 0" }}>
          {compiled.segments.map((s, i) => {
            const video = (
              <OffthreadVideo
                src={staticFile(videoSrc(log.video))}
                trimBefore={Math.round(s.srcFrom * fps)}
                playbackRate={s.freeze ? 1 : s.rate}
                muted
                style={{ position: "absolute", inset: 0, width: VIEW.width, height: VIEW.height }}
              />
            );
            return (
              <Sequence key={`seg-${i}`} from={s.outFrom} durationInFrames={s.outLen} layout="none">
                {s.freeze ? <Freeze frame={0}>{video}</Freeze> : video}
              </Sequence>
            );
          })}
          {(shot.blurs ?? []).map((b, i) => {
            const from = compiled.map(timeOf(log, b.from));
            const to = timeOf(log, b.to) >= log.duration ? compiled.duration : compiled.map(timeOf(log, b.to));
            if (frame < from || frame >= to) return null;
            return (
              <div
                key={`blur-${i}`}
                style={{
                  position: "absolute",
                  left: b.box.x,
                  top: b.box.y,
                  width: b.box.w,
                  height: b.box.h,
                  borderRadius: 6,
                  backdropFilter: "blur(7px)",
                  WebkitBackdropFilter: "blur(7px)",
                  background: "rgba(246,245,250,0.55)",
                }}
              />
            );
          })}
          {(shot.callouts ?? []).map((c, i) => (
            <Callout
              key={`co-${i}`}
              box={boxOf(log, c.box)}
              label={c.label}
              side={c.side}
              from={compiled.map(timeOf(log, c.at))}
              until={compiled.map(timeOf(log, c.until))}
              zoom={cam.zoom}
            />
          ))}
          <Cursor keys={keys} frame={frame} scale={0.9 / Math.max(1, cam.zoom * 0.75)} />
        </div>
        {flash > 0 && <AbsoluteFill style={{ background: C.white, opacity: flash }} />}
      </CourseFrame>
      {chips.map((c, i) => (
        <Chip key={`chip-${i}`} {...c} />
      ))}
    </PaperBackdrop>
  );
};
