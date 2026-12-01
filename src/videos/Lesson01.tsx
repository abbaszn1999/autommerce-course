import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { FilePlus2, FolderTree, Image as ImageIcon, ScanSearch, Sparkles, Wrench } from "lucide-react";
import { LogoOpen } from "../scenes/LogoOpen";
import { Problem } from "../scenes/Problem";
import { Reveal } from "../scenes/Reveal";
import { ChapterCard, CHAPTER_DURATION } from "../lesson/ChapterCard";
import { CATEGORIZE, CREATE_PROJECT, ENRICHMENT, FINDER, LENS, PROTIP_SCREEN, SHEET_TOOLS, TOUR } from "../lesson/chapters";
import { FeedTheSystem, FEED_DURATION } from "../lesson/FeedTheSystem";
import { Outro } from "../lesson/Outro";
import { ProTip } from "../lesson/ProTip";
import { planBeats, ScreenPlayer, type Beat, type Plan, type SfxName } from "../lesson/ScreenPlayer";
import { WithSpeed } from "../lesson/sceneTime";
import { voAt, voFile, voFrames } from "../lesson/vo";

const T = 14;

type Sound = SfxName | "whip" | "shutter";
type Part = {
  name: string;
  dur: number;
  node: React.ReactNode;
  enter?: "fade" | "slide";
  vo?: Array<{ id: string; at: number }>;
  sfx?: Array<{ name: Sound; at: number; volume?: number }>;
  /** Screen parts keep their plan, for the QA stills. */
  plan?: Plan;
  chapter?: number;
};

// ── Narration-timed motion scenes ───────────────────────────────────────────
const problem = (): Part => {
  const vo = 12;
  const titles = vo + voAt("problem", "Titles");
  return {
    name: "problem",
    dur: vo + voFrames("problem") + 36,
    node: (
      <Problem
        colStart={titles}
        colEvery={Math.round((voAt("problem", "sources") - voAt("problem", "Titles")) / 7)}
        finalAt={vo + voAt("problem", "By hand")}
      />
    ),
    vo: [{ id: "problem", at: vo }],
  };
};

const reveal = (): Part => {
  const vo = 4;
  const replacesAt = vo + voFrames("reveal") + 6;
  return {
    name: "reveal",
    // The four "replaces" pills land and get struck through ~61 frames after replacesAt.
    dur: replacesAt + 84,
    node: <Reveal replacesAt={replacesAt} cardEvery={Math.round((voAt("reveal", "and file") - voAt("reveal", "Ask")) / 5)} />,
    vo: [{ id: "reveal", at: vo }],
    sfx: [
      { name: "whoosh", at: 2, volume: 0.5 },
      { name: "whoosh", at: replacesAt, volume: 0.35 },
    ],
  };
};

const FEED_SPEED = 1.7;
const feed = (): Part => ({
  name: "feed",
  dur: Math.max(Math.ceil(FEED_DURATION / FEED_SPEED), 8 + voFrames("feed") + 22),
  node: (
    <WithSpeed speed={FEED_SPEED}>
      <FeedTheSystem />
    </WithSpeed>
  ),
  vo: [{ id: "feed", at: 8 }],
});

const protip = (): Part => {
  const a = 10;
  const b = a + voFrames("protip") + 6;
  const at = (id: string, phrase: string, base: number) => base + voAt(id, phrase);
  return {
    name: "protip",
    dur: b + voFrames("protip-2") + 34,
    node: (
      <ProTip
        timing={{
          chips: [at("protip", "Source URLs", a), at("protip", "Image URLs", a), at("protip", "Lens founds", a)],
          engine: b + 6,
          outcomes: [at("protip-2", "the exact model", b), at("protip-2", "the real specifications", b), at("protip-2", "images that match", b)],
          bottom: at("protip-2", "That's data accuracy", b),
        }}
      />
    ),
    vo: [
      { id: "protip", at: a },
      { id: "protip-2", at: b },
    ],
  };
};

const outro = (): Part => {
  const vo = 16;
  const cardsAt = vo + voAt("outro", "Ask");
  const cardEvery = Math.round((voAt("outro", "and file it all") - voAt("outro", "Ask")) / 7);
  const logoAt = vo + voFrames("outro") + 16;
  return {
    name: "outro",
    dur: logoAt + 175,
    node: <Outro cardsAt={cardsAt} cardEvery={cardEvery} lineAt={cardsAt + cardEvery * 8 + 6} logoAt={logoAt} />,
    vo: [{ id: "outro", at: vo }],
    sfx: [
      { name: "whoosh", at: logoAt - 12, volume: 0.5 },
      { name: "whip", at: logoAt + 16, volume: 0.35 },
      { name: "ding", at: logoAt + 48, volume: 0.35 },
    ],
  };
};

const chapter = (n: number, title: string, line: string, icon: Parameters<typeof ChapterCard>[0]["icon"]): Part => {
  const id = `ch${n}`;
  return {
    name: id,
    dur: Math.max(CHAPTER_DURATION, 12 + voFrames(id) + 26),
    node: <ChapterCard number={String(n).padStart(2, "0")} title={title} line={line} icon={icon} />,
    vo: [{ id, at: 12 }],
    sfx: [{ name: "whoosh", at: 0, volume: 0.45 }],
  };
};

const screen = (name: string, beats: Beat[], chapterIndex = -1, enter: Part["enter"] = "fade"): Part => {
  const plan = planBeats(beats);
  return {
    name,
    dur: plan.duration,
    node: <ScreenPlayer plan={plan} chapter={chapterIndex} />,
    enter,
    vo: plan.vo,
    sfx: [...plan.sfx, ...(enter === "slide" ? [{ name: "whip" as const, at: 0, volume: 0.3 }] : [])],
    plan,
    chapter: chapterIndex,
  };
};

/** Lesson 01 — Catalog Intelligence, narrated, from the dashboard to the five tools. */
export const PARTS: Part[] = [
  {
    name: "logo",
    dur: 130,
    node: <LogoOpen />,
    sfx: [
      { name: "whoosh", at: 2, volume: 0.45 },
      { name: "whip", at: 16, volume: 0.35 },
      { name: "ding", at: 50, volume: 0.32 },
    ],
  },
  problem(),
  reveal(),
  screen("tour", TOUR),
  feed(),
  chapter(1, "Create a project", "Upload, match, review, then open the workspace.", FilePlus2),
  screen("create-project", CREATE_PROJECT, 0, "slide"),
  chapter(2, "Enrichment", "Ask for any column. Instruct every column.", Sparkles),
  screen("enrichment", ENRICHMENT, 1, "slide"),
  chapter(3, "Categorize", "Your products, filed into your own collections.", FolderTree),
  screen("categorize", CATEGORIZE, 2, "slide"),
  chapter(4, "Source / Image Finder", "The exact item from the web: its pages and its photos.", ImageIcon),
  screen("finder", FINDER, 3, "slide"),
  chapter(5, "Lens Source Checker", "Search by image to confirm the very same item.", ScanSearch),
  screen("lens", LENS, 4, "slide"),
  protip(),
  screen("protip-screen", PROTIP_SCREEN, 4),
  chapter(6, "Sheet Tools", "Bulk edits and AI functions across every row.", Wrench),
  screen("sheet-tools", SHEET_TOOLS, 5, "slide"),
  outro(),
];

/** Global start frame of each part (parts overlap by the transition). */
export const STARTS = PARTS.reduce<number[]>((acc, part, i) => [...acc, i === 0 ? 0 : acc[i - 1] + PARTS[i - 1].dur - T], []);
export const LESSON01_DURATION = STARTS[STARTS.length - 1] + PARTS[PARTS.length - 1].dur;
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
  shutter: { file: "sfx/shutter-modern.wav", volume: 0.4 },
};
const SFX_EVENTS = PARTS.flatMap((part, i) => (part.sfx ?? []).map((s) => ({ ...s, at: STARTS[i] + s.at })));

/** Music sits under the narration: full between lines, ducked while someone speaks. */
const DUCK = 0.3;
const DUCK_IN = 10;
const DUCK_OUT = 18;
const duck = new Float32Array(LESSON01_DURATION).fill(1);
for (const { at, len } of VO_EVENTS) {
  for (let f = Math.max(0, at - DUCK_IN); f < Math.min(LESSON01_DURATION, at + len + DUCK_OUT); f++) {
    const ramp = f < at ? (at - f) / DUCK_IN : f > at + len ? (f - at - len) / DUCK_OUT : 0;
    duck[f] = Math.min(duck[f], DUCK + (1 - DUCK) * Math.min(1, ramp));
  }
}

type MusicSegment = { file: string; from: number; to: number; startFrom?: number; level: number; fadeIn: number; fadeOut: number };
const MUSIC: MusicSegment[] = (() => {
  const lesson = startOf("tour") - 30;
  const ending = startOf("outro");
  const bedA = Math.round(285.9 * 30) - 90;
  return [
    { file: "music/norm/raising-me-higher.mp3", from: 0, to: lesson + 60, level: 0.62, fadeIn: 6, fadeOut: 60 },
    { file: "music/norm/focus-on-yourself.mp3", from: lesson, to: Math.min(ending + 40, lesson + bedA), level: 0.4, fadeIn: 60, fadeOut: 60 },
    ...(lesson + bedA < ending
      ? [{ file: "music/norm/deep-urban.mp3", from: lesson + bedA - 60, to: ending + 40, level: 0.36, fadeIn: 90, fadeOut: 60 }]
      : []),
    { file: "music/norm/raising-me-higher.mp3", from: ending - 20, to: LESSON01_DURATION, startFrom: 30 * 30, level: 0.58, fadeIn: 40, fadeOut: 75 },
  ];
})();

const musicVolume = (seg: MusicSegment) => (local: number) => {
  const global = seg.from + local;
  const length = seg.to - seg.from;
  const env = Math.min(1, local / seg.fadeIn, (length - local) / seg.fadeOut);
  return Math.max(0, seg.level * env * (duck[Math.min(global, LESSON01_DURATION - 1)] ?? 1));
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

export const Lesson01: React.FC = () => (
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
