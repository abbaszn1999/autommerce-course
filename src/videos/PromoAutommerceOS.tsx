import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { VIDEO } from "../brand/tokens";
import { voFile, voFrames } from "../lesson/vo";
import { SceneAgentsOS, SceneOutroOS } from "../promo/SceneAgentsOutroOS";
import { SceneCatalogIntro, SceneCatalogMagic } from "../promo/SceneCatalogOS";
import { SceneGrowthDiscover, SceneGrowthRank } from "../promo/SceneGrowthOS";
import { SceneBurn, SceneHook } from "../promo/SceneHookBurn";
import { SceneRevealOS } from "../promo/SceneRevealOS";
import { SceneVisualStory, SceneVisualStudio } from "../promo/SceneVisualOS";

const T = 12;
const s = (sec: number) => Math.round(sec * VIDEO.fps);

type Sound = "click" | "switch" | "whoosh" | "whip" | "ding" | "page" | "shutter";

export type PromoPart = {
  name: string;
  dur: number;
  node: React.ReactNode;
  enter?: "fade" | "slide";
  vo?: Array<{ id: string; at: number }>;
  sfx?: Array<{ name: Sound; at: number; volume?: number }>;
};

export const PROMO_OS_PARTS: PromoPart[] = [
  // 1A: Hook (Running an online store shouldn't take six different teams)
  {
    name: "hook",
    dur: 8 + voFrames("os-hook") + 28,
    node: <SceneHook voStart={8} />,
    enter: "fade",
    vo: [{ id: "os-hook", at: 8 }],
    sfx: [
      { name: "whoosh", at: 4, volume: 0.48 },
      { name: "whip", at: 8 + s(1.22), volume: 0.45 },
      { name: "ding", at: 8 + s(2.05), volume: 0.34 },
    ],
  },
  // 1B: $25,000/mo Burn + Say Goodbye
  {
    name: "burn",
    dur: 8 + voFrames("os-burn") + 32,
    node: <SceneBurn voStart={8} />,
    enter: "slide",
    vo: [{ id: "os-burn", at: 8 }],
    sfx: [
      { name: "whip", at: 0, volume: 0.36 },
      { name: "click", at: 8 + s(0.05), volume: 0.45 },
      { name: "click", at: 8 + s(1.65), volume: 0.45 },
      { name: "click", at: 8 + s(3.3), volume: 0.45 },
      { name: "click", at: 8 + s(4.55), volume: 0.45 },
      { name: "click", at: 8 + s(5.68), volume: 0.45 },
      { name: "click", at: 8 + s(6.02), volume: 0.45 },
      { name: "ding", at: 8 + s(7.14), volume: 0.4 },
      { name: "whip", at: 8 + s(10.35), volume: 0.48 },
      { name: "whoosh", at: 8 + s(11.35), volume: 0.55 },
    ],
  },
  // 2: Welcome to Autommerce OS + 5 Intelligence Engines
  {
    name: "reveal",
    dur: 6 + voFrames("os-reveal") + 30,
    node: <SceneRevealOS voStart={6} />,
    enter: "fade",
    vo: [{ id: "os-reveal", at: 6 }],
    sfx: [
      { name: "ding", at: 6 + s(1.04), volume: 0.42 },
      { name: "whoosh", at: 6 + s(2.55), volume: 0.38 },
      { name: "whip", at: 6 + s(5.45), volume: 0.42 },
      { name: "click", at: 6 + s(7.72), volume: 0.42 },
      { name: "click", at: 6 + s(8.98), volume: 0.42 },
      { name: "ding", at: 6 + s(9.86), volume: 0.38 },
    ],
  },
  // 3A: Pillar 01 — Catalog Intelligence (Upload & Auto-Match)
  {
    name: "ci-intro",
    dur: 6 + voFrames("os-ci-intro") + 26,
    node: <SceneCatalogIntro voStart={6} />,
    enter: "slide",
    vo: [{ id: "os-ci-intro", at: 6 }],
    sfx: [
      { name: "whip", at: 0, volume: 0.36 },
      { name: "whoosh", at: 6 + s(2.35), volume: 0.42 },
      { name: "ding", at: 6 + s(4.55), volume: 0.36 },
    ],
  },
  // 3B: Pillar 01 — Ask for Any Column + 100% Accuracy
  {
    name: "ci-magic",
    dur: 6 + voFrames("os-ci-magic") + 32,
    node: <SceneCatalogMagic voStart={6} />,
    enter: "fade",
    vo: [{ id: "os-ci-magic", at: 6 }],
    sfx: [
      { name: "whoosh", at: 2, volume: 0.38 },
      { name: "click", at: 6 + s(4.5), volume: 0.42 },
      { name: "click", at: 6 + s(6.05), volume: 0.42 },
      { name: "shutter", at: 6 + s(7.35), volume: 0.38 },
      { name: "click", at: 6 + s(8.68), volume: 0.42 },
      { name: "switch", at: 6 + s(10.2), volume: 0.42 },
      { name: "ding", at: 6 + s(11.75), volume: 0.48 },
    ],
  },
  // 4A: Pillar 02 — Visual Intelligence (Classify & Gallery Studio)
  {
    name: "vi-studio",
    dur: 6 + voFrames("os-vi-studio") + 28,
    node: <SceneVisualStudio voStart={6} />,
    enter: "slide",
    vo: [{ id: "os-vi-studio", at: 6 }],
    sfx: [
      { name: "whip", at: 0, volume: 0.38 },
      { name: "whoosh", at: 6 + s(2.5), volume: 0.42 },
      { name: "shutter", at: 6 + s(5.3), volume: 0.45 },
      { name: "click", at: 6 + s(6.0), volume: 0.38 },
    ],
  },
  // 4B: Pillar 02 — Products Visualizer (A+ Visual Storytelling)
  {
    name: "vi-story",
    dur: 6 + voFrames("os-vi-story") + 26,
    node: <SceneVisualStory voStart={6} />,
    enter: "fade",
    vo: [{ id: "os-vi-story", at: 6 }],
    sfx: [
      { name: "whoosh", at: 2, volume: 0.38 },
      { name: "switch", at: 6 + s(1.9), volume: 0.42 },
      { name: "ding", at: 6 + s(4.8), volume: 0.36 },
    ],
  },
  // 5A: Pillar 03 — Growth Engine (Niches, Extract, Collections, Forecast)
  {
    name: "ge-discover",
    dur: 6 + voFrames("os-ge-discover") + 28,
    node: <SceneGrowthDiscover voStart={6} />,
    enter: "slide",
    vo: [{ id: "os-ge-discover", at: 6 }],
    sfx: [
      { name: "whip", at: 0, volume: 0.38 },
      { name: "whoosh", at: 6 + s(2.2), volume: 0.4 },
      { name: "switch", at: 6 + s(4.1), volume: 0.42 },
      { name: "click", at: 6 + s(6.45), volume: 0.42 },
      { name: "ding", at: 6 + s(8.2), volume: 0.42 },
    ],
  },
  // 5B: Pillar 03 — Rank #1 on Google SEO, AEO & GEO
  {
    name: "ge-rank",
    dur: 6 + voFrames("os-ge-rank") + 32,
    node: <SceneGrowthRank voStart={6} />,
    enter: "fade",
    vo: [{ id: "os-ge-rank", at: 6 }],
    sfx: [
      { name: "click", at: 6 + s(2.75), volume: 0.4 },
      { name: "click", at: 6 + s(3.95), volume: 0.4 },
      { name: "click", at: 6 + s(4.75), volume: 0.4 },
      { name: "whip", at: 6 + s(6.35), volume: 0.48 },
      { name: "ding", at: 6 + s(9.35), volume: 0.38 },
      { name: "ding", at: 6 + s(10.65), volume: 0.4 },
      { name: "ding", at: 6 + s(11.45), volume: 0.46 },
    ],
  },
  // 6: Pillar 04 — Store Assistant, Website Restructure & Growth Sync
  {
    name: "agents",
    dur: 6 + voFrames("os-agents") + 28,
    node: <SceneAgentsOS voStart={6} />,
    enter: "slide",
    vo: [{ id: "os-agents", at: 6 }],
    sfx: [
      { name: "whip", at: 0, volume: 0.38 },
      { name: "switch", at: 6 + s(3.1), volume: 0.42 },
      { name: "whoosh", at: 6 + s(6.0), volume: 0.45 },
      { name: "ding", at: 6 + s(9.9), volume: 0.4 },
    ],
  },
  // 7: Climax Stack & CTA
  {
    name: "outro",
    dur: 8 + voFrames("os-outro") + 78,
    node: <SceneOutroOS voStart={8} />,
    enter: "fade",
    vo: [{ id: "os-outro", at: 8 }],
    sfx: [
      { name: "whip", at: 8 + s(0.0), volume: 0.45 },
      { name: "whip", at: 8 + s(1.9), volume: 0.45 },
      { name: "whip", at: 8 + s(4.8), volume: 0.45 },
      { name: "whoosh", at: 8 + s(6.25), volume: 0.55 },
      { name: "ding", at: 8 + s(7.1), volume: 0.48 },
    ],
  },
];

export const PROMO_OS_STARTS = PROMO_OS_PARTS.reduce<number[]>(
  (acc, part, i) => [...acc, i === 0 ? 0 : acc[i - 1] + PROMO_OS_PARTS[i - 1].dur - T],
  []
);
export const PROMO_OS_DURATION =
  PROMO_OS_STARTS[PROMO_OS_STARTS.length - 1] + PROMO_OS_PARTS[PROMO_OS_PARTS.length - 1].dur;

const VO_EVENTS = PROMO_OS_PARTS.flatMap((part, i) =>
  (part.vo ?? []).map((v) => ({ id: v.id, at: PROMO_OS_STARTS[i] + v.at, len: voFrames(v.id) }))
);

const SFX_FILES: Record<Sound, { file: string; volume: number }> = {
  click: { file: "sfx/mouse-click.wav", volume: 0.52 },
  switch: { file: "sfx/switch.wav", volume: 0.48 },
  whoosh: { file: "sfx/whoosh.wav", volume: 0.45 },
  whip: { file: "sfx/whip.wav", volume: 0.34 },
  ding: { file: "sfx/ding.wav", volume: 0.32 },
  page: { file: "sfx/page-turn.wav", volume: 0.35 },
  shutter: { file: "sfx/shutter-modern.wav", volume: 0.38 },
};

const SFX_EVENTS = PROMO_OS_PARTS.flatMap((part, i) =>
  (part.sfx ?? []).map((ev) => ({ ...ev, at: PROMO_OS_STARTS[i] + ev.at }))
);

// Dynamic music ducking under VO: punchier commercial bed than training lessons
const DUCK = 0.33;
const DUCK_IN = 8;
const DUCK_OUT = 14;
const duck = new Float32Array(PROMO_OS_DURATION).fill(1);
for (const { at, len } of VO_EVENTS) {
  for (let f = Math.max(0, at - DUCK_IN); f < Math.min(PROMO_OS_DURATION, at + len + DUCK_OUT); f++) {
    const ramp = f < at ? (at - f) / DUCK_IN : f > at + len ? (f - at - len) / DUCK_OUT : 0;
    duck[f] = Math.min(duck[f], DUCK + (1 - DUCK) * Math.min(1, ramp));
  }
}

type MusicSegment = {
  file: string;
  from: number;
  to: number;
  startFrom?: number;
  level: number;
  fadeIn: number;
  fadeOut: number;
};

const MUSIC: MusicSegment[] = (() => {
  const split = PROMO_OS_STARTS[PROMO_OS_PARTS.findIndex((p) => p.name === "ge-rank")];
  return [
    {
      file: "music/norm/better-times-are-coming.mp3",
      from: 0,
      to: split + 60,
      level: 0.56,
      fadeIn: 8,
      fadeOut: 60,
    },
    {
      file: "music/norm/raising-me-higher.mp3",
      from: split,
      to: PROMO_OS_DURATION,
      startFrom: 12 * 30,
      level: 0.58,
      fadeIn: 60,
      fadeOut: 65,
    },
  ];
})();

const musicVolume = (seg: MusicSegment) => (local: number) => {
  const global = seg.from + local;
  const length = seg.to - seg.from;
  const env = Math.min(1, local / seg.fadeIn, (length - local) / seg.fadeOut);
  return Math.max(0, seg.level * env * (duck[Math.min(global, PROMO_OS_DURATION - 1)] ?? 1));
};

const AudioLayer: React.FC = () => (
  <>
    {MUSIC.map((seg, i) => (
      <Sequence key={`m-${i}`} from={seg.from} durationInFrames={seg.to - seg.from} layout="none">
        <Html5Audio src={staticFile(seg.file)} trimBefore={seg.startFrom} volume={musicVolume(seg)} />
      </Sequence>
    ))}
    {VO_EVENTS.map((v, i) => (
      <Sequence key={`v-${i}`} from={v.at} durationInFrames={v.len + 6} layout="none">
        <Html5Audio src={staticFile(voFile(v.id))} volume={1} />
      </Sequence>
    ))}
    {SFX_EVENTS.map((ev, i) => (
      <Sequence key={`s-${i}`} from={Math.max(0, ev.at)} durationInFrames={45} layout="none">
        <Html5Audio src={staticFile(SFX_FILES[ev.name].file)} volume={ev.volume ?? SFX_FILES[ev.name].volume} />
      </Sequence>
    ))}
  </>
);

export const PromoAutommerceOS: React.FC = () => (
  <AbsoluteFill>
    <TransitionSeries>
      {PROMO_OS_PARTS.flatMap((part, i) => {
        const items: React.ReactNode[] = [];
        if (i > 0) {
          items.push(
            <TransitionSeries.Transition
              key={`t-${i}`}
              presentation={part.enter === "slide" ? slide({ direction: "from-right" }) : fade()}
              timing={linearTiming({ durationInFrames: T })}
            />
          );
        }
        items.push(
          <TransitionSeries.Sequence key={`s-${i}`} durationInFrames={part.dur}>
            {part.node}
          </TransitionSeries.Sequence>
        );
        return items;
      })}
    </TransitionSeries>
    <AudioLayer />
  </AbsoluteFill>
);
