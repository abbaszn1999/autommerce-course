import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import type { Vo } from "../vo";

export const T = 14;

export type Sound = "click" | "switch" | "whoosh" | "whip" | "ding" | "page" | "shutter";

export type Part = {
  name: string;
  dur: number;
  node: React.ReactNode;
  enter?: "fade" | "slide";
  vo?: Array<{ id: string; at: number }>;
  sfx?: Array<{ name: Sound; at: number; volume?: number }>;
};

/** A music bed between two parts' starts (`to` = "end" runs to the end of the piece). */
export type Bed = { file: string; from: string; to: string; startFrom?: number; level: number; fadeIn: number; fadeOut: number; lead?: number };

const SFX_FILES: Record<Sound, { file: string; volume: number }> = {
  click: { file: "sfx/mouse-click.wav", volume: 0.5 },
  switch: { file: "sfx/switch.wav", volume: 0.5 },
  whoosh: { file: "sfx/whoosh.wav", volume: 0.42 },
  whip: { file: "sfx/whip.wav", volume: 0.3 },
  ding: { file: "sfx/ding.wav", volume: 0.28 },
  page: { file: "sfx/page-turn.wav", volume: 0.35 },
  shutter: { file: "sfx/shutter-modern.wav", volume: 0.4 },
};

const DUCK = 0.3;
const DUCK_IN = 10;
const DUCK_OUT = 18;

/** Lays the parts end to end (overlapping by the transition) and works out every sound's global frame. */
export function assemble(parts: Part[], voice: Vo, beds: Bed[]) {
  const starts = parts.reduce<number[]>((acc, part, i) => [...acc, i === 0 ? 0 : acc[i - 1] + parts[i - 1].dur - T], []);
  const duration = starts[starts.length - 1] + parts[parts.length - 1].dur;
  const startOf = (name: string) => {
    if (name === "end") return duration;
    const i = parts.findIndex((p) => p.name === name);
    if (i < 0) throw new Error(`No part "${name}"`);
    return starts[i];
  };
  const voEvents = parts.flatMap((p, i) => (p.vo ?? []).map((v) => ({ id: v.id, at: starts[i] + v.at, len: voice.frames(v.id) })));
  const sfxEvents = parts.flatMap((p, i) => (p.sfx ?? []).map((s) => ({ ...s, at: starts[i] + s.at })));
  const duck = new Float32Array(duration).fill(1);
  for (const { at, len } of voEvents) {
    for (let f = Math.max(0, at - DUCK_IN); f < Math.min(duration, at + len + DUCK_OUT); f++) {
      const ramp = f < at ? (at - f) / DUCK_IN : f > at + len ? (f - at - len) / DUCK_OUT : 0;
      duck[f] = Math.min(duck[f], DUCK + (1 - DUCK) * Math.min(1, ramp));
    }
  }
  const music = beds.map((b) => ({ ...b, start: Math.max(0, startOf(b.from) - (b.lead ?? 0)), stop: startOf(b.to) }));
  return { starts, duration, voEvents, sfxEvents, duck, music };
}

export type Assembly = ReturnType<typeof assemble>;

const AudioLayer: React.FC<{ a: Assembly; voice: Vo }> = ({ a, voice }) => (
  <>
    {a.music.map((m, i) => {
      const length = m.stop - m.start;
      const volume = (local: number) => {
        const env = Math.min(1, local / m.fadeIn, (length - local) / m.fadeOut);
        return Math.max(0, m.level * env * (a.duck[Math.min(m.start + local, a.duration - 1)] ?? 1));
      };
      return (
        <Sequence key={`m-${i}`} from={m.start} durationInFrames={length} layout="none">
          <Html5Audio src={staticFile(m.file)} trimBefore={m.startFrom} volume={volume} />
        </Sequence>
      );
    })}
    {a.voEvents.map((v, i) => (
      <Sequence key={`v-${i}`} from={v.at} durationInFrames={v.len + 6} layout="none">
        <Html5Audio src={staticFile(voice.file(v.id))} volume={1} />
      </Sequence>
    ))}
    {a.sfxEvents.map((s, i) => (
      <Sequence key={`s-${i}`} from={Math.max(0, s.at)} durationInFrames={45} layout="none">
        <Html5Audio src={staticFile(SFX_FILES[s.name].file)} volume={s.volume ?? SFX_FILES[s.name].volume} />
      </Sequence>
    ))}
  </>
);

/** Plays assembled parts with fade or slide transitions over the narration, music and sound layer. */
export const Piece: React.FC<{ parts: Part[]; a: Assembly; voice: Vo }> = ({ parts, a, voice }) => (
  <AbsoluteFill>
    <TransitionSeries>
      {parts.flatMap((part, i) => [
        ...(i > 0
          ? [
              <TransitionSeries.Transition
                key={`t-${i}`}
                presentation={part.enter === "slide" ? slide({ direction: "from-right" }) : fade()}
                timing={linearTiming({ durationInFrames: T })}
              />,
            ]
          : []),
        <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={part.dur}>
          {part.node}
        </TransitionSeries.Sequence>,
      ])}
    </TransitionSeries>
    <AudioLayer a={a} voice={voice} />
  </AbsoluteFill>
);
