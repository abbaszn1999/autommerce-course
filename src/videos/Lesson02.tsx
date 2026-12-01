import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import {
  Brush,
  FileSpreadsheet,
  GalleryHorizontalEnd,
  Globe,
  Images,
  Layers,
  LayoutTemplate,
  Palette,
  ScanSearch,
  Sparkles,
  UserRound,
} from "lucide-react";
import { LogoOpen } from "../scenes/LogoOpen";
import { PhotoChaos } from "../scenes/PhotoChaos";
import { Reveal } from "../scenes/Reveal";
import { ChapterCard, CHAPTER_DURATION } from "../lesson/ChapterCard";
import { CLASSIFY, GALLERY, LESSON02, VISUALIZER } from "../lesson/chapters-l2";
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
const problem = (): Part => {
  const vo = 12;
  const at = (phrase: string) => vo + voAt("l2-problem", phrase);
  return {
    name: "problem",
    dur: vo + voFrames("l2-problem") + 40,
    node: (
      <PhotoChaos
        needsAt={[at("a clean main shot"), at("a full gallery"), at("a page that sells")]}
        burstAt={at("But supplier photos")}
        finalAt={at("studio shoots")}
      />
    ),
    vo: [{ id: "l2-problem", at: vo }],
    sfx: [{ name: "whoosh", at: at("But supplier photos"), volume: 0.4 }],
  };
};

const reveal = (): Part => {
  const vo = 4;
  const replacesAt = vo + voFrames("l2-reveal") + 6;
  return {
    name: "reveal",
    dur: replacesAt + 84,
    node: (
      <Reveal
        name="Visual"
        replacesAt={replacesAt}
        cardEvery={Math.round((voAt("l2-reveal", "turn every") - voAt("l2-reveal", "Sort")) / 2)}
        promises={[
          { icon: Layers, text: "Sort any photo dump by product" },
          { icon: GalleryHorizontalEnd, text: "Fill every gallery" },
          { icon: LayoutTemplate, text: "Turn descriptions into visual stories" },
        ]}
        replaces={["Sorting photos by hand", "Photo studios", "Photoshop", "Text-only descriptions"]}
      />
    ),
    vo: [{ id: "l2-reveal", at: vo }],
    sfx: [
      { name: "whoosh", at: 2, volume: 0.5 },
      { name: "whoosh", at: replacesAt, volume: 0.35 },
    ],
  };
};

const OUTRO_COPY: OutroCopy = {
  kicker: "Visual Intelligence",
  headline: "Every photo, sorted.",
  fire: "Every product, seen.",
  recap: [
    { icon: Layers, text: "Photos grouped by SKU" },
    { icon: FileSpreadsheet, text: "Straight into Catalog Intelligence" },
    { icon: Globe, text: "Real galleries from the web" },
    { icon: Sparkles, text: "AI-generated galleries" },
    { icon: UserRound, text: "Your scene or your model" },
    { icon: Palette, text: "Your brand on every image" },
    { icon: LayoutTemplate, text: "Seven page layouts" },
    { icon: ScanSearch, text: "Showcase storytelling" },
  ],
  line: "Replaces sorting photos by hand, studio shoots, Photoshop and text-only descriptions.",
  complete: "Lesson 02 complete  ·  Visual Intelligence",
};

const outro = (): Part => {
  const vo = 16;
  const cardsAt = vo + voAt("l2-outro", "Classify");
  const cardEvery = Math.round((voAt("l2-outro", "That's") - voAt("l2-outro", "Classify")) / 8);
  const logoAt = vo + voFrames("l2-outro") + 30;
  return {
    name: "outro",
    dur: logoAt + 175,
    node: <Outro cardsAt={cardsAt} cardEvery={cardEvery} lineAt={cardsAt + cardEvery * 8 + 6} logoAt={logoAt} copy={OUTRO_COPY} />,
    vo: [{ id: "l2-outro", at: vo }],
    sfx: [
      { name: "whoosh", at: logoAt - 12, volume: 0.5 },
      { name: "whip", at: logoAt + 16, volume: 0.35 },
      { name: "ding", at: logoAt + 48, volume: 0.35 },
    ],
  };
};

const chapter = (n: number, title: string, line: string, icon: Parameters<typeof ChapterCard>[0]["icon"]): Part => {
  const id = `l2-ch${n}`;
  return {
    name: `ch${n}`,
    dur: Math.max(CHAPTER_DURATION, 12 + voFrames(id) + 26),
    node: <ChapterCard number={String(n).padStart(2, "0")} title={title} line={line} icon={icon} kicker="Visual Intelligence" />,
    vo: [{ id, at: 12 }],
    sfx: [{ name: "whoosh", at: 0, volume: 0.45 }],
  };
};

const screen = (name: string, beats: Beat[], chapterIndex: number, enter: Part["enter"] = "slide"): Part => {
  const plan = planBeats(beats);
  return {
    name,
    dur: plan.duration,
    node: <ScreenPlayer plan={plan} chapter={chapterIndex} lesson={LESSON02} />,
    enter,
    vo: plan.vo,
    sfx: [...plan.sfx, ...(enter === "slide" ? [{ name: "whip" as const, at: 0, volume: 0.3 }] : [])],
    plan,
    chapter: chapterIndex,
    lesson: LESSON02,
  };
};

/** Lesson 02 — Visual Intelligence: Image Classification, Products Gallery, Products Visualizer. */
export const PARTS: Part[] = [
  {
    name: "logo",
    dur: 130,
    node: <LogoOpen lesson="02" />,
    sfx: [
      { name: "whoosh", at: 2, volume: 0.45 },
      { name: "whip", at: 16, volume: 0.35 },
      { name: "ding", at: 50, volume: 0.32 },
    ],
  },
  problem(),
  reveal(),
  chapter(1, "Image Classification", "Photos in. Products out, grouped by SKU.", Images),
  screen("classify", CLASSIFY, 0),
  chapter(2, "Products Gallery", "Full galleries, from the web or made by AI.", Brush),
  screen("gallery", GALLERY, 1),
  chapter(3, "Products Visualizer", "Long text, turned into visual storytelling.", LayoutTemplate),
  screen("visualizer", VISUALIZER, 2),
  outro(),
];

/** Global start frame of each part (parts overlap by the transition). */
export const STARTS = PARTS.reduce<number[]>((acc, part, i) => [...acc, i === 0 ? 0 : acc[i - 1] + PARTS[i - 1].dur - T], []);
export const LESSON02_DURATION = STARTS[STARTS.length - 1] + PARTS[PARTS.length - 1].dur;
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
const duck = new Float32Array(LESSON02_DURATION).fill(1);
for (const { at, len } of VO_EVENTS) {
  for (let f = Math.max(0, at - DUCK_IN); f < Math.min(LESSON02_DURATION, at + len + DUCK_OUT); f++) {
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
    { file: "music/norm/raising-me-higher.mp3", from: ending - 20, to: LESSON02_DURATION, startFrom: 30 * 30, level: 0.58, fadeIn: 40, fadeOut: 75 },
  ];
})();

const musicVolume = (seg: MusicSegment) => (local: number) => {
  const global = seg.from + local;
  const length = seg.to - seg.from;
  const env = Math.min(1, local / seg.fadeIn, (length - local) / seg.fadeOut);
  return Math.max(0, seg.level * env * (duck[Math.min(global, LESSON02_DURATION - 1)] ?? 1));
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

export const Lesson02: React.FC = () => (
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
