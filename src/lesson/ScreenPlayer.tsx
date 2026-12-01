import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE_X } from "../brand/tokens";
import { PaperBackdrop } from "../components/Backdrop";
import { BrowserFrame, TITLE_BAR } from "../components/BrowserFrame";
import { Cursor, type CursorKey } from "../components/Cursor";
import { centre, type Box } from "./captures";
import { voFrames } from "./vo";

/** The app's CSS viewport the screens were captured at. */
export const VIEW = { width: 1600, height: 900 };

// Layout: a caption panel on the left, the app window on the right. Nothing
// but callouts is ever drawn over the app, so no caption hides the UI.
const PANEL = { x: 64, width: 352 };
const WINDOW = { x: 452, width: 1424 };
const WINDOW_H = (VIEW.height * WINDOW.width) / VIEW.width + TITLE_BAR;
const WINDOW_Y = (1080 - WINDOW_H) / 2;

export type Caption = { kicker: string; title: string; line?: string };
export type SfxName = "click" | "switch" | "whoosh" | "ding" | "page";

/** One screenshot held on screen; camera, cursor, callout and narration are described per beat. */
export type Beat = {
  file: string;
  /** Minimum frames on screen; stretched to fit narration unless `fixed`. */
  dur: number;
  /** Box (CSS px) the camera frames; omitted = whole screen. */
  focus?: Box;
  maxZoom?: number;
  /** Where the cursor goes during this beat, and whether it clicks on arrival. */
  cursor?: Box | { x: number; y: number };
  click?: boolean;
  /** Fire-gradient ring + label around a box. */
  callout?: { box: Box; label?: string; side?: "top" | "bottom" | "left" | "right" };
  caption?: Caption;
  enter?: "fade" | "cut";
  badge?: string;
  /** Narration cue that starts with this beat. */
  vo?: string;
  voDelay?: number;
  /** Never stretched (typing, time-lapses). Navigation clicks (no callout) are never stretched either. */
  fixed?: boolean;
  /** Extra sound at the start of the beat. */
  sfx?: SfxName;
};

export type Timed = Beat & { from: number };
export type Plan = {
  beats: Timed[];
  duration: number;
  vo: Array<{ id: string; at: number }>;
  sfx: Array<{ name: SfxName; at: number }>;
};

const VO_DELAY = 8;
const VO_TAIL = 16;
const isBox = (value: Box | { x: number; y: number }): value is Box => "w" in value;

/** When the cursor arrives for a beat, relative to the beat's start. */
const arriveIn = (dur: number) => Math.min(26, Math.max(10, dur - 12));

/**
 * Stretches beats so every narration cue fits before the next one starts,
 * then lists when each cue and each sound plays.
 */
export function planBeats(input: Beat[]): Plan {
  const beats = input.map((beat) => ({ ...beat }));
  const starts = beats.map((beat, i) => (beat.vo ? i : -1)).filter((i) => i >= 0);
  starts.forEach((start, n) => {
    const end = n + 1 < starts.length ? starts[n + 1] : beats.length;
    const group = beats.slice(start, end);
    const need = (group[0].voDelay ?? VO_DELAY) + voFrames(group[0].vo!) + VO_TAIL;
    const have = group.reduce((sum, beat) => sum + beat.dur, 0);
    if (have >= need) return;
    // A stretched navigation click would leave the old screen up long after the click.
    // Clicks with a callout show the chosen state already, so they can hold.
    const flexible = group.filter((beat) => !beat.fixed && !(beat.cursor && beat.click && !beat.callout));
    const pool = flexible.length ? flexible : [group[group.length - 1]];
    const poolDur = pool.reduce((sum, beat) => sum + beat.dur, 0);
    let extra = need - have;
    pool.forEach((beat, i) => {
      const add = i === pool.length - 1 ? extra : Math.round(((need - have) * beat.dur) / poolDur);
      beat.dur += add;
      extra -= add;
    });
  });

  let from = 0;
  const timed: Timed[] = beats.map((beat) => {
    const t = { ...beat, from };
    from += beat.dur;
    return t;
  });
  const vo = timed.filter((b) => b.vo).map((b) => ({ id: b.vo!, at: b.from + (b.voDelay ?? VO_DELAY) }));
  const sfx: Plan["sfx"] = [];
  for (const beat of timed) {
    if (beat.sfx) sfx.push({ name: beat.sfx, at: beat.from });
    if (beat.cursor && beat.click) sfx.push({ name: "click", at: beat.from + arriveIn(beat.dur) + 4 });
  }
  return { beats: timed, duration: from, vo, sfx };
}

/** Zoom + pan that frames `focus`, clamped so the screen always fills the window. */
function frameFor(focus: Box | undefined, maxZoom = 2.1) {
  if (!focus) return { zoom: 1, cx: VIEW.width / 2, cy: VIEW.height / 2 };
  const pad = 64;
  const zoom = Math.max(1, Math.min(maxZoom, VIEW.width / (focus.w + pad * 2), VIEW.height / (focus.h + pad * 2)));
  const { x, y } = centre(focus);
  return { zoom, cx: x, cy: y };
}

const MOVE = 22;
const ease = Easing.bezier(0.45, 0, 0.2, 1);

function cameraAt(beats: Timed[], frame: number) {
  let current = frameFor(undefined);
  for (const beat of beats) {
    if (frame < beat.from) break;
    const target = frameFor(beat.focus, beat.maxZoom);
    const t = interpolate(frame, [beat.from, beat.from + MOVE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
    current = {
      zoom: current.zoom + (target.zoom - current.zoom) * t,
      cx: current.cx + (target.cx - current.cx) * t,
      cy: current.cy + (target.cy - current.cy) * t,
    };
  }
  const clamp = (value: number, size: number) => Math.min(0, Math.max(size - size * current.zoom, value));
  return {
    zoom: current.zoom,
    tx: clamp(VIEW.width / 2 - current.cx * current.zoom, VIEW.width),
    ty: clamp(VIEW.height / 2 - current.cy * current.zoom, VIEW.height),
  };
}

function cursorKeys(beats: Timed[]): CursorKey[] {
  const keys: CursorKey[] = [];
  let last = { x: VIEW.width * 0.62, y: VIEW.height * 0.78 };
  keys.push({ frame: 0, ...last });
  for (const beat of beats) {
    if (!beat.cursor) continue;
    const point = isBox(beat.cursor) ? centre(beat.cursor) : beat.cursor;
    const arrive = beat.from + arriveIn(beat.dur);
    keys.push({ frame: beat.from + 2, ...last });
    keys.push({ frame: arrive, ...point });
    if (beat.click) keys.push({ frame: arrive + 4, ...point, click: true });
    last = point;
  }
  return keys;
}

/** Consecutive beats on the same screenshot form one segment; each new segment fades (or cuts) in. */
function segments(beats: Timed[]): Array<{ file: string; from: number; fade: number }> {
  const out: Array<{ file: string; from: number; fade: number }> = [];
  for (const beat of beats) {
    if (out.length && out[out.length - 1].file === beat.file) continue;
    out.push({ file: beat.file, from: beat.from, fade: out.length === 0 || beat.enter === "cut" ? 0 : 8 });
  }
  return out;
}

const Callout: React.FC<{ beat: Timed; frame: number; zoom: number }> = ({ beat, frame, zoom }) => {
  const { fps } = useVideoConfig();
  if (!beat.callout) return null;
  const local = frame - beat.from;
  const p = spring({ frame: local - 8, fps, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(local, [beat.dur - 6, beat.dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const { box, label, side = "bottom" } = beat.callout;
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
        transformOrigin: "50% 50%",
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
            fontSize: 23 / zoom,
            boxShadow: `0 ${8 / zoom}px ${22 / zoom}px rgba(20,10,40,0.3)`,
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

export const CHAPTERS = ["Create a project", "Enrichment", "Categorize", "Source / Image Finder", "Lens Source Checker", "Sheet Tools"];

export type LessonInfo = { number: string; title: string; chapters: string[] };
export const LESSON01: LessonInfo = { number: "01", title: "Catalog Intelligence", chapters: CHAPTERS };

/** The left panel: where we are in the lesson, and what this moment is about. */
const SidePanel: React.FC<{ beats: Timed[]; frame: number; chapter: number; total: number; lesson: LessonInfo }> = ({ beats, frame, chapter, total, lesson }) => {
  const { fps } = useVideoConfig();
  const captions: Array<{ caption: Caption; from: number; until: number }> = [];
  for (const beat of beats) {
    if (!beat.caption) continue;
    const last = captions[captions.length - 1];
    if (last) last.until = beat.from;
    captions.push({ caption: beat.caption, from: beat.from, until: total });
  }
  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 90 } });
  return (
    <div style={{ position: "absolute", left: PANEL.x, top: WINDOW_Y, width: PANEL.width, height: WINDOW_H, fontFamily: BRAND_FONT, opacity: enter }}>
      <div style={{ fontSize: 17, fontWeight: 600, letterSpacing: 4, textTransform: "uppercase", color: C.gray }}>Lesson {lesson.number}</div>
      <div style={{ marginTop: 6, fontSize: 25, fontWeight: 800, letterSpacing: -0.4, color: C.violet }}>{lesson.title}</div>

      <div style={{ position: "absolute", top: 150, left: 0, right: 0 }}>
        {captions.map(({ caption, from, until }) => {
          const p = spring({ frame: frame - from - 2, fps, config: { damping: 20, stiffness: 140 } });
          const out = interpolate(frame, [until - 7, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const visible = Math.min(p, out);
          if (frame < from || frame >= until || visible <= 0.001) return null;
          return (
            <div key={`cap-${from}`} style={{ position: "absolute", top: 0, left: 0, right: 0, opacity: visible, transform: `translateY(${(1 - p) * 26}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 32 * p, height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
                <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: 3.5, textTransform: "uppercase", color: C.purple }}>{caption.kicker}</span>
              </div>
              <div style={{ marginTop: 16, fontSize: 44, fontWeight: 800, letterSpacing: -1.3, color: C.ink, lineHeight: 1.06 }}>{caption.title}</div>
              {caption.line && (
                <div style={{ marginTop: 16, fontSize: 25, fontWeight: 300, fontStyle: "italic", color: C.gray, lineHeight: 1.32 }}>{caption.line}</div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, display: "flex", flexDirection: "column", gap: 9 }}>
        {lesson.chapters.map((name, i) => {
          const active = i === chapter;
          const done = i < chapter;
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: active ? 30 : 12,
                  height: 5,
                  borderRadius: 3,
                  background: active ? undefined : done ? C.purple : C.mist,
                  backgroundImage: active ? FIRE_X : undefined,
                }}
              />
              <span
                style={{
                  fontSize: 17,
                  fontWeight: active ? 700 : 500,
                  color: active ? C.ink : done ? C.purple : "#A8A6B3",
                }}
              >
                {String(i + 1).padStart(2, "0")} · {name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Plays a planned list of beats: real screenshots of the app inside a floating
 * window, a camera that frames what matters, a cursor that clicks the real
 * targets, fire-gradient callouts, and the caption panel on the left.
 */
export const ScreenPlayer: React.FC<{ plan: Plan; chapter?: number; lesson?: LessonInfo }> = ({ plan, chapter = -1, lesson = LESSON01 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timed = plan.beats;
  const cam = cameraAt(timed, frame);
  const keys = cursorKeys(timed);
  const enter = spring({ frame, fps, config: { damping: 22, stiffness: 90 } });
  const badgeBeat = timed.find((b) => b.badge && frame >= b.from && frame < b.from + b.dur);

  return (
    <PaperBackdrop ringOpacity={0.4}>
      <SidePanel beats={timed} frame={frame} chapter={chapter} total={plan.duration} lesson={lesson} />
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: WINDOW.x,
            top: WINDOW_Y,
            transform: `translateY(${(1 - enter) * 50}px) scale(${0.97 + enter * 0.03})`,
            transformOrigin: "50% 50%",
            opacity: enter,
          }}
        >
          <BrowserFrame width={WINDOW.width} contentWidth={VIEW.width} contentHeight={VIEW.height}>
            <div style={{ position: "absolute", inset: 0, transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.zoom})`, transformOrigin: "0 0" }}>
              {segments(timed).map((seg, i, all) => {
                const next = all[i + 1];
                const until = next ? next.from + next.fade : Infinity;
                if (frame < seg.from || frame >= until) return null;
                const show = seg.fade === 0 ? 1 : interpolate(frame, [seg.from, seg.from + seg.fade], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                return (
                  <Img
                    key={`${seg.file}-${seg.from}`}
                    src={staticFile(seg.file)}
                    style={{ position: "absolute", inset: 0, width: VIEW.width, height: VIEW.height, opacity: show }}
                  />
                );
              })}
              {timed.map((beat) =>
                frame >= beat.from && frame < beat.from + beat.dur ? <Callout key={`c-${beat.from}`} beat={beat} frame={frame} zoom={cam.zoom} /> : null
              )}
              <Cursor keys={keys} frame={frame} scale={0.9 / Math.max(1, cam.zoom * 0.75)} />
            </div>
          </BrowserFrame>
          {badgeBeat && (
            <div
              style={{
                position: "absolute",
                top: TITLE_BAR + 22,
                right: 24,
                padding: "10px 20px",
                borderRadius: 999,
                backgroundImage: FIRE_X,
                color: C.white,
                fontFamily: BRAND_FONT,
                fontWeight: 700,
                fontSize: 22,
                letterSpacing: 1,
                boxShadow: `0 12px 30px ${C.red}55`,
              }}
            >
              {badgeBeat.badge}
            </div>
          )}
        </div>
      </AbsoluteFill>
    </PaperBackdrop>
  );
};
