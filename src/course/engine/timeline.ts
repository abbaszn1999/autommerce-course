import { VIDEO } from "../../brand/tokens";
import type { Box, CapEvent, CaptureLog, Cut, Hold, Shot, Time } from "./types";

const FPS = VIDEO.fps;
/** Smallest pause between two narration cues in one shot. */
const CUE_GAP = 8;

/** One piece of the edit: a stretch of the recording (or a freeze) placed on the output timeline. */
export type Segment = { outFrom: number; outLen: number; srcFrom: number; srcTo: number; rate: number; freeze: boolean; tag?: Cut["tag"] };

export type Compiled = {
  duration: number;
  segments: Segment[];
  /** Output frame for a source time (a time inside a removed stretch lands where the edit resumes). */
  map: (t: number) => number;
  vo: Array<{ id: string; at: number }>;
  clicks: Array<{ at: number; x: number; y: number; fast: boolean }>;
};

export type VoTiming = { frames: (id: string) => number; at: (id: string, phrase: string) => number };

const isHold = (c: Cut | Hold): c is Hold => "hold" in c;

/** Finds the n-th (1-based, "click:save#2") event of a type and name. */
function findEvent(log: CaptureLog, ref: string): CapEvent {
  const [head, nth = "1"] = ref.split("#");
  const [type, ...rest] = head.split(":");
  const name = rest.join(":");
  const matches = log.events.filter((e) => e.type === type && (name === "" || e.name === name));
  const event = matches[Number(nth) - 1];
  if (!event) throw new Error(`${log.stage}: no event "${ref}"`);
  return event;
}

/** Seconds in the recording for a Time. */
export function timeOf(log: CaptureLog, time: Time): number {
  if (typeof time === "number") return time;
  const m = time.match(/^(.*?)([+-]\d+(?:\.\d+)?)?$/)!;
  const ref = m[1];
  const offset = m[2] ? Number(m[2]) : 0;
  if (ref === "end") return log.duration + offset;
  if (ref === "start") return offset;
  return findEvent(log, ref).t + offset;
}

/** The box logged with an event reference (several references = the box around all of them), or the box itself. */
export function boxOf(log: CaptureLog, box: Box | string | string[]): Box {
  if (Array.isArray(box)) {
    const boxes = box.map((b) => boxOf(log, b));
    const x = Math.min(...boxes.map((b) => b.x));
    const y = Math.min(...boxes.map((b) => b.y));
    return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
  }
  if (typeof box !== "string") return box;
  const event = findEvent(log, box);
  if (!event.box) throw new Error(`${log.stage}: event "${box}" has no box`);
  return event.box;
}

type Piece = { srcFrom: number; srcTo: number; rate: number; freeze: boolean; len: number; tag?: Cut["tag"] };

function layout(pieces: Piece[]): Segment[] {
  let out = 0;
  return pieces.map((p) => {
    const s = { outFrom: out, outLen: p.len, srcFrom: p.srcFrom, srcTo: p.srcTo, rate: p.rate, freeze: p.freeze, tag: p.tag };
    out += p.len;
    return s;
  });
}

function mapper(segments: Segment[]) {
  const end = segments.length ? segments[segments.length - 1].outFrom + segments[segments.length - 1].outLen : 0;
  return (t: number): number => {
    for (const s of segments) {
      if (s.freeze) continue;
      if (t < s.srcFrom) return s.outFrom;
      if (t <= s.srcTo) return s.outFrom + Math.round(((t - s.srcFrom) / s.rate) * FPS);
    }
    return end;
  };
}

/** Holds the picture for `frames` just before moment `t` (the action at `t` then plays after the pause). */
function holdBefore(pieces: Piece[], t: number, frames: number) {
  if (frames <= 0) return;
  const at = t - 0.04;
  const i = pieces.findIndex((p) => !p.freeze && at >= p.srcFrom && at < p.srcTo);
  if (i < 0) {
    pieces.unshift({ srcFrom: Math.max(0, at), srcTo: Math.max(0, at), rate: 1, freeze: true, len: frames });
    return;
  }
  const p = pieces[i];
  const prev = pieces[i - 1];
  if (at - p.srcFrom < 0.02) {
    if (prev?.freeze) prev.len += frames;
    else pieces.splice(i, 0, { srcFrom: p.srcFrom, srcTo: p.srcFrom, rate: 1, freeze: true, len: frames });
    return;
  }
  const lenA = Math.max(1, Math.round(((at - p.srcFrom) / p.rate) * FPS));
  const a = { ...p, srcTo: at, len: lenA };
  const b = { ...p, srcFrom: at, len: Math.max(1, p.len - lenA) };
  pieces.splice(i, 1, a, { srcFrom: at, srcTo: at, rate: 1, freeze: true, len: frames }, b);
}

/**
 * Lays the cuts end to end, then fits the narration: a cue with `anchors` starts so its first
 * anchored phrase lands on that moment, and the picture holds wherever a later phrase would
 * otherwise arrive after its action. A closing hold covers the last cue's tail.
 */
export function compileShot(shot: Shot, vo: VoTiming): Compiled {
  const { log } = shot;
  const pieces: Piece[] = shot.cuts.map((c) => {
    if (isHold(c)) {
      const at = timeOf(log, c.at);
      return { srcFrom: at, srcTo: at, rate: 1, freeze: true, len: Math.round(c.hold * FPS) };
    }
    const from = timeOf(log, c.from);
    const to = Math.min(timeOf(log, c.to), log.duration);
    const rate = c.rate ?? 1;
    return { srcFrom: from, srcTo: to, rate, freeze: false, len: Math.max(1, Math.round(((to - from) / rate) * FPS)), tag: c.tag };
  });

  const placed: Array<{ id: string; at: number }> = [];
  let cueEnd = -CUE_GAP;
  for (const cue of shot.vo ?? []) {
    const delay = Math.round((cue.delay ?? 0) * FPS);
    const anchors = (cue.anchors ?? []).map((a) => ({ offset: vo.at(cue.id, a.phrase), t: timeOf(log, a.at) }));
    let start: number;
    if (anchors.length) {
      const first = anchors[0];
      start = mapper(layout(pieces))(first.t) - first.offset + delay;
      const earliest = Math.max(0, cueEnd + CUE_GAP);
      if (start < earliest) {
        holdBefore(pieces, first.t, earliest - start);
        start = earliest;
      }
      for (const a of anchors.slice(1)) {
        const late = start + a.offset - mapper(layout(pieces))(a.t);
        if (late > 0) holdBefore(pieces, a.t, late);
      }
    } else {
      const t = timeOf(log, cue.at ?? "start");
      start = mapper(layout(pieces))(t) + delay;
      const earliest = cueEnd + CUE_GAP;
      if (start < earliest) {
        holdBefore(pieces, t, earliest - start);
        start = earliest;
      }
    }
    placed.push({ id: cue.id, at: start });
    cueEnd = start + vo.frames(cue.id);
  }

  let segments = layout(pieces);
  const length = () => (segments.length ? segments[segments.length - 1].outFrom + segments[segments.length - 1].outLen : 0);
  const need = cueEnd + (shot.tail ?? 18);
  if (need > length()) {
    const last = [...pieces].reverse().find((p) => !p.freeze);
    const at = last ? last.srcTo - 0.05 : 0;
    pieces.push({ srcFrom: at, srcTo: at, rate: 1, freeze: true, len: need - length() });
    segments = layout(pieces);
  }
  const map = mapper(segments);

  const clicks = log.events
    .filter((e) => e.type === "click" && e.x !== undefined)
    .map((e) => {
      const seg = segments.find((s) => !s.freeze && e.t >= s.srcFrom && e.t <= s.srcTo);
      return seg ? { at: map(e.t), x: e.x!, y: e.y!, fast: seg.rate > 1.5 } : null;
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);

  return { duration: length(), segments, map, vo: placed, clicks };
}
