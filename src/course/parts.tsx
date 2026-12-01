import React from "react";
import type { LucideIcon } from "lucide-react";
import { ChapterCard } from "../lesson/ChapterCard";
import { ClipPlayer } from "./engine/ClipPlayer";
import type { Part } from "./engine/assemble";
import { boxOf, compileShot, timeOf } from "./engine/timeline";
import type { Shot } from "./engine/types";
import type { Vo } from "./vo";

/** Chapter cards carry music only; they are short so the course keeps moving. */
export const CARD = 76;

export const chapterCard = (name: string, kicker: string, n: number, title: string, line: string, icon: LucideIcon): Part => ({
  name,
  dur: CARD,
  node: <ChapterCard number={String(n).padStart(2, "0")} title={title} line={line} icon={icon} kicker={kicker} />,
  enter: "fade",
  sfx: [{ name: "whoosh", at: 0, volume: 0.42 }],
});

/**
 * A recorded screen as a part. Until the stage is recorded, a placeholder with the same
 * narration holds its place, so the timing and the voice can be reviewed already.
 */
export function screenPart(name: string, shot: Shot, v: Vo, enter: Part["enter"] = "fade"): Part {
  const ready: Shot = shot.log.pending
    ? { ...shot, cuts: [], camera: [], callouts: [], vo: (shot.vo ?? []).map((c) => ({ id: c.id, at: "start", delay: c.delay ?? 0.4 })) }
    : shot;
  const compiled = compileShot(ready, v);
  // Resolve every framed box now, so a wrong event name fails the build instead of one frame of the render.
  for (const k of ready.camera ?? []) if (k.box) boxOf(ready.log, k.box);
  for (const c of ready.callouts ?? []) {
    boxOf(ready.log, c.box);
    timeOf(ready.log, c.at);
    timeOf(ready.log, c.until);
  }
  for (const b of ready.blurs ?? []) [b.from, b.to].forEach((t) => timeOf(ready.log, t));
  for (const k of ready.camera ?? []) timeOf(ready.log, k.at);
  return {
    name,
    dur: compiled.duration,
    node: <ClipPlayer shot={ready} compiled={compiled} />,
    enter,
    vo: compiled.vo,
    sfx: [
      ...compiled.clicks.filter((c) => !c.fast).map((c) => ({ name: "click" as const, at: c.at })),
      ...(enter === "slide" ? [{ name: "whip" as const, at: 0, volume: 0.28 }] : []),
    ],
  };
}

/** A slide part that lasts as long as its narration (plus a breath on both sides). */
export function slidePart(name: string, cue: string, v: Vo, node: (voStart: number) => React.ReactNode, opts: { lead?: number; tail?: number; min?: number } = {}): Part {
  const lead = opts.lead ?? 14;
  const tail = opts.tail ?? 26;
  return {
    name,
    dur: Math.max(opts.min ?? 0, lead + v.frames(cue) + tail),
    node: node(lead),
    enter: "fade",
    vo: [{ id: cue, at: lead }],
  };
}
