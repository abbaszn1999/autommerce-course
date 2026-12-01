import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  Compass,
  CopyCheck,
  FileText,
  LayoutGrid,
  Newspaper,
  Pickaxe,
  RefreshCw,
  Search,
  Sprout,
  Target,
  TrendingUp,
} from "lucide-react";
import { LogoOpen } from "../scenes/LogoOpen";
import { PipelineMap } from "../scenes/PipelineMap";
import { Reveal } from "../scenes/Reveal";
import { SearchStorm } from "../scenes/SearchStorm";
import { ChapterCard, CHAPTER_DURATION } from "../lesson/ChapterCard";
import { BUILD, DISCOVER, KEEP, LESSON03, RANK } from "../lesson/chapters-l3";
import { Outro, type OutroCopy } from "../lesson/Outro";
import { planBeats, ScreenPlayer, type Beat, type LessonInfo, type Plan, type SfxName } from "../lesson/ScreenPlayer";
import { voAt, voFrames, voFile } from "../lesson/vo";

const T = 14;

type Sound = SfxName | "whip";
export type Part = {
  name: string;
  dur: number;
  node: React.ReactNode;
  enter?: "fade" | "slide";
  vo?: Array<{ id: string; at: number }>;
  sfx?: Array<{ name: Sound; at: number; volume?: number }>;
  /** Screen parts keep their plan, for the QA stills. */
  plan?: Plan;
  chapter?: number;
  lesson?: LessonInfo;
};

// ── Narration-timed motion scenes ───────────────────────────────────────────
const promo = (): Part => {
  const vo = 12;
  // Pause positions measured in the finished narration (ffmpeg silencedetect), in seconds.
  const s = (seconds: number) => vo + Math.round(seconds * 30);
  const enters = [s(3.6), s(5.92), s(6.54), s(7.16)];
  const rankAt = s(10.3);
  const burst = Array.from({ length: 8 }, (_, i) => Math.round(enters[3] + 14 + ((rankAt - 6 - enters[3] - 14) * (i + 1)) / 8));
  const submitAt = [...enters, ...burst];
  const finalAt = s(11.5);
  return {
    name: "promo",
    dur: vo + voFrames("l3-promo") + 54,
    node: <SearchStorm submitAt={submitAt} rankAt={rankAt} finalAt={finalAt} />,
    vo: [{ id: "l3-promo", at: vo }],
    sfx: [
      ...enters.map((at) => ({ name: "click" as const, at, volume: 0.45 })),
      { name: "ding", at: rankAt + 4, volume: 0.3 },
      { name: "whoosh", at: finalAt - 6, volume: 0.45 },
    ],
  };
};

const reveal = (): Part => {
  const vo = 4;
  const cardsAt = vo + voAt("l3-reveal", "It finds");
  const replacesAt = vo + voFrames("l3-reveal") + 6;
  return {
    name: "reveal",
    dur: replacesAt + 84,
    node: (
      <Reveal
        name="Growth"
        suffix="Engine"
        cardsAt={cardsAt}
        replacesAt={replacesAt}
        cardEvery={Math.round((voAt("l3-reveal", "and makes it rank") - voAt("l3-reveal", "It finds")) / 2)}
        promises={[
          { icon: Search, text: "Every search in your niche" },
          { icon: LayoutGrid, text: "A page for every search" },
          { icon: TrendingUp, text: "Optimised, linked, ranked" },
        ]}
        replaces={["Keyword spreadsheets", "Manual collection building", "SEO copywriting", "Content guesswork"]}
        replacesLabel="One system that replaces"
      />
    ),
    vo: [{ id: "l3-reveal", at: vo }],
    sfx: [
      { name: "whoosh", at: 2, volume: 0.5 },
      { name: "whoosh", at: replacesAt, volume: 0.35 },
    ],
  };
};

const map = (): Part => {
  const vo = 10;
  // Where each phase is named in the narration (ffmpeg silencedetect), in seconds.
  const s = (seconds: number) => vo + Math.round(seconds * 30);
  return {
    name: "map",
    dur: vo + voFrames("l3-map") + 40,
    node: <PipelineMap phaseAt={[s(3.57), s(6.08), s(9.59)]} toolsAt={s(14.67)} />,
    vo: [{ id: "l3-map", at: vo }],
    sfx: [{ name: "whoosh", at: 0, volume: 0.35 }],
  };
};

const OUTRO_COPY: OutroCopy = {
  kicker: "Growth Engine",
  headline: "Every term typed.",
  fire: "You're number one.",
  recap: [
    { icon: Compass, text: "Niches read from your site" },
    { icon: Target, text: "Pick what to dominate" },
    { icon: Sprout, text: "Seed terms, priced up front" },
    { icon: Pickaxe, text: "Every real search, by intent" },
    { icon: LayoutGrid, text: "A collection for every search" },
    { icon: CopyCheck, text: "Matched products, no duplicates" },
    { icon: FileText, text: "SEO, FAQ & internal links" },
    { icon: Newspaper, text: "Articles that build authority" },
  ],
  line: "Replaces keyword spreadsheets, manual collection building, SEO copywriting and content guesswork.",
  complete: "Lesson 03 complete  ·  Growth Engine",
};

const outro = (): Part => {
  const vo = 16;
  const cardsAt = vo + voAt("l3-outro", "Discover");
  const cardEvery = Math.round((voAt("l3-outro", "Every term") - voAt("l3-outro", "Discover")) / 8);
  const logoAt = vo + voFrames("l3-outro") + 30;
  return {
    name: "outro",
    dur: logoAt + 175,
    node: <Outro cardsAt={cardsAt} cardEvery={cardEvery} lineAt={cardsAt + cardEvery * 8 + 6} logoAt={logoAt} copy={OUTRO_COPY} />,
    vo: [{ id: "l3-outro", at: vo }],
    sfx: [
      { name: "whoosh", at: logoAt - 12, volume: 0.5 },
      { name: "whip", at: logoAt + 16, volume: 0.35 },
      { name: "ding", at: logoAt + 48, volume: 0.35 },
    ],
  };
};

const chapter = (n: number, title: string, line: string, icon: Parameters<typeof ChapterCard>[0]["icon"]): Part => {
  const id = `l3-ch${n}`;
  return {
    name: `ch${n}`,
    dur: Math.max(CHAPTER_DURATION, 12 + voFrames(id) + 26),
    node: <ChapterCard number={String(n).padStart(2, "0")} title={title} line={line} icon={icon} kicker="Growth Engine" />,
    vo: [{ id, at: 12 }],
    sfx: [{ name: "whoosh", at: 0, volume: 0.45 }],
  };
};

const screen = (name: string, beats: Beat[], chapterIndex: number, enter: Part["enter"] = "slide"): Part => {
  const plan = planBeats(beats);
  return {
    name,
    dur: plan.duration,
    node: <ScreenPlayer plan={plan} chapter={chapterIndex} lesson={LESSON03} />,
    enter,
    vo: plan.vo,
    sfx: [...plan.sfx, ...(enter === "slide" ? [{ name: "whip" as const, at: 0, volume: 0.3 }] : [])],
    plan,
    chapter: chapterIndex,
    lesson: LESSON03,
  };
};

/** Lesson 03 — Growth Engine: Market research's seven steps, then Customize, Growth Sync and Wallet. */
export const PARTS: Part[] = [
  promo(),
  {
    name: "logo",
    dur: 130,
    node: <LogoOpen lesson="03" />,
    sfx: [
      { name: "whoosh", at: 2, volume: 0.45 },
      { name: "whip", at: 16, volume: 0.35 },
      { name: "ding", at: 50, volume: 0.32 },
    ],
  },
  reveal(),
  map(),
  chapter(1, "What to dominate", "Niches, Catalog and Seed terms.", Compass),
  screen("discover", DISCOVER, 0),
  chapter(2, "Every search, a page", "Extract and Collections.", LayoutGrid),
  screen("build", BUILD, 1),
  chapter(3, "Make every page rank", "On-page, Content strategy and Customize.", TrendingUp),
  screen("rank", RANK, 2),
  chapter(4, "Keep it growing", "Growth Sync and Wallet.", RefreshCw),
  screen("keep", KEEP, 3),
  outro(),
];

/** Global start frame of each part (parts overlap by the transition). */
export const STARTS = PARTS.reduce<number[]>((acc, part, i) => [...acc, i === 0 ? 0 : acc[i - 1] + PARTS[i - 1].dur - T], []);
export const LESSON03_DURATION = STARTS[STARTS.length - 1] + PARTS[PARTS.length - 1].dur;
const startOf = (name: string) => STARTS[PARTS.findIndex((p) => p.name === name)];

// ── Audio ───────────────────────────────────────────────────────────────────
const VO_EVENTS = PARTS.flatMap((part, i) => (part.vo ?? []).map((v) => ({ id: v.id, at: STARTS[i] + v.at, len: voFrames(v.id) })));

const SFX_FILES: Record<Sound, { file: string; volume: number }> = {
  click: { file: "sfx/mouse-click.wav", volume: 0.55 },
  switch: { file: "sfx/switch.wav", volume: 0.5 },
  whoosh: { file: "sfx/whoosh.wav", volume: 0.45 },
  whip: { file: "sfx/whip.wav", volume: 0.3 },
  ding: { file: "sfx/ding.wav", volume: 0.28 },
  page: { file: "sfx/page-turn.wav", volume: 0.35 },
};
const SFX_EVENTS = PARTS.flatMap((part, i) => (part.sfx ?? []).map((s) => ({ ...s, at: STARTS[i] + s.at })));

/** Music sits under the narration: full between lines, ducked while someone speaks. */
const DUCK = 0.3;
const DUCK_IN = 10;
const DUCK_OUT = 18;
const duck = new Float32Array(LESSON03_DURATION).fill(1);
for (const { at, len } of VO_EVENTS) {
  for (let f = Math.max(0, at - DUCK_IN); f < Math.min(LESSON03_DURATION, at + len + DUCK_OUT); f++) {
    const ramp = f < at ? (at - f) / DUCK_IN : f > at + len ? (f - at - len) / DUCK_OUT : 0;
    duck[f] = Math.min(duck[f], DUCK + (1 - DUCK) * Math.min(1, ramp));
  }
}

type MusicSegment = { file: string; from: number; to: number; startFrom?: number; level: number; fadeIn: number; fadeOut: number };
const MUSIC: MusicSegment[] = (() => {
  const lesson = startOf("ch1") - 30;
  const ending = startOf("outro");
  const bed = Math.round(285.9 * 30) - 90;
  return [
    { file: "music/norm/raising-me-higher.mp3", from: 0, to: lesson + 60, level: 0.62, fadeIn: 6, fadeOut: 60 },
    { file: "music/norm/focus-on-yourself.mp3", from: lesson, to: Math.min(ending + 40, lesson + bed), level: 0.4, fadeIn: 60, fadeOut: 60 },
    ...(lesson + bed < ending
      ? [{ file: "music/norm/deep-urban.mp3", from: lesson + bed - 60, to: ending + 40, level: 0.36, fadeIn: 90, fadeOut: 60 }]
      : []),
    { file: "music/norm/raising-me-higher.mp3", from: ending - 20, to: LESSON03_DURATION, startFrom: 30 * 30, level: 0.58, fadeIn: 40, fadeOut: 75 },
  ];
})();

const musicVolume = (seg: MusicSegment) => (local: number) => {
  const global = seg.from + local;
  const length = seg.to - seg.from;
  const env = Math.min(1, local / seg.fadeIn, (length - local) / seg.fadeOut);
  return Math.max(0, seg.level * env * (duck[Math.min(global, LESSON03_DURATION - 1)] ?? 1));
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
    {SFX_EVENTS.map((s, i) => (
      <Sequence key={`s-${i}`} from={Math.max(0, s.at)} durationInFrames={45} layout="none">
        <Html5Audio src={staticFile(SFX_FILES[s.name].file)} volume={s.volume ?? SFX_FILES[s.name].volume} />
      </Sequence>
    ))}
  </>
);

export const Lesson03: React.FC = () => (
  <AbsoluteFill>
    <TransitionSeries>
      {PARTS.flatMap((part, i) => {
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
