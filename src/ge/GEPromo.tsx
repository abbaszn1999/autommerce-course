import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { SFX, type SfxEvent } from "../os/sfx";
import { Window } from "../os/ui";
import { AT, END, FINAL, SLAM, VO_EVENTS, W, voLen } from "./timeline";
import { Rail } from "./parts";
import { HOOK, Hook, REVEAL, Reveal } from "./scenes/Open";
import { BUILD, Build, CONTENT, Content, EXTRACT, Extract, MATCH, Match, RESEARCH, Research } from "./scenes/Steps";
import { MONEY, Money, OUTRO, Outro, RANK, Rank } from "./scenes/Finish";

const GE_SFX: SfxEvent[] = [
  // Hook
  { name: "thump", at: W("hook", "dominate") + 3, volume: 0.45 },
  { name: "sparkle", at: W("hook", "dominate") + 6, volume: 0.3 },
  { name: "sweep", at: AT.traffic + 2, volume: 0.35 },
  { name: "air", at: W("traffic", "traffic"), volume: 0.3 },
  { name: "vacuum", at: SLAM - 4, volume: 0.45 },
  { name: "swell", at: SLAM, volume: 0.4 },
  // Slam and reveal
  { name: "impact", at: SLAM, volume: 0.7 },
  { name: "subdrop", at: SLAM, volume: 0.65 },
  { name: "thump", at: W("meet", "growth"), volume: 0.35 },
  { name: "sparkle", at: W("meet", "engine"), volume: 0.35 },
  { name: "air", at: AT.tag - 6, volume: 0.3 },
  { name: "slide", at: W("tag", "turns"), volume: 0.3 },
  // Research
  { name: "whoosh", at: RESEARCH.from + 6, volume: 0.4 },
  { name: "slide", at: W("research", "researches"), volume: 0.3 },
  { name: "pop", at: W("research", "market"), volume: 0.3 },
  ...[0, 1, 2, 3, 4].map((i) => ({ name: "pop" as const, at: W("research", "finds") + i * 3, volume: 0.2 })),
  { name: "alert", at: W("research", "own"), volume: 0.35 },
  // Extract and classify
  { name: "whoosh", at: EXTRACT.from + 6, volume: 0.4 },
  { name: "typingFast", at: AT.extract, volume: 0.16, len: W("extract", "classifies") - AT.extract },
  ...[0, 1, 2, 3].map((i) => ({ name: "pop" as const, at: W("extract", "classifies") + 2 + i * 4, volume: 0.18 })),
  ...[0, 1, 2].map((i) => ({ name: "sweep" as const, at: W("extract", "intent") - 6 + i * 4, volume: 0.28 })),
  // Match
  { name: "whoosh", at: MATCH.from + 6, volume: 0.4 },
  ...[0, 2, 4, 6].map((i) => ({ name: "pop" as const, at: AT.match + i * 2, volume: 0.22 })),
  { name: "slide", at: W("match", "right"), volume: 0.28 },
  { name: "alert", at: W("match", "products"), volume: 0.32 },
  { name: "glitch", at: W("match", "products") + 2, volume: 0.14 },
  { name: "air", at: W("match", "search") - 2, volume: 0.3 },
  // Build
  { name: "whoosh", at: BUILD.from + 6, volume: 0.4 },
  { name: "typing", at: W("build", "builds"), volume: 0.2, len: 18 },
  ...[0, 1, 2, 3, 4].map((i) => ({ name: "pop" as const, at: W("build", "each") + i * 3, volume: 0.22 })),
  { name: "thump", at: W("build", "Live"), volume: 0.45 },
  { name: "sparkle", at: W("build", "Live") + 2, volume: 0.3 },
  { name: "sweep", at: W("build", "Live") + 6, volume: 0.3 },
  // Content
  { name: "whoosh", at: CONTENT.from + 6, volume: 0.4 },
  { name: "slide", at: AT.content, volume: 0.28 },
  { name: "slide", at: W("content", "FAQs"), volume: 0.28 },
  { name: "slide", at: W("content", "internal"), volume: 0.28 },
  { name: "slide", at: W("content", "articles"), volume: 0.28 },
  { name: "sparkle", at: W("content", "you") - 6, volume: 0.35 },
  // Rank
  { name: "whoosh", at: RANK.from + 6, volume: 0.4 },
  ...[1, 2, 3, 4, 5].map((i) => ({ name: "pop" as const, at: Math.round(AT.rank + 2 + ((W("rank", "one") - AT.rank - 2) * i) / 5), volume: 0.24 })),
  { name: "impact", at: W("rank", "one"), volume: 0.4 },
  { name: "thump", at: W("rank", "SEO"), volume: 0.4 },
  { name: "thump", at: W("rank", "AEO"), volume: 0.4 },
  { name: "thump", at: W("rank", "GEO"), volume: 0.4 },
  // Money
  { name: "whoosh", at: MONEY.from + 6, volume: 0.4 },
  { name: "riser", at: W("money", "traffic") + 18, volume: 0.25 },
  { name: "slide", at: W("money", "More") - 4, volume: 0.3 },
  { name: "alert", at: W("money", "revenue"), volume: 0.3 },
  { name: "sweep", at: W("money", "Forecast"), volume: 0.3 },
  // Outro
  { name: "whoosh", at: OUTRO.from + 4, volume: 0.45 },
  { name: "sparkle", at: W("end", "Engine"), volume: 0.35 },
  { name: "thump", at: W("end", "number"), volume: 0.4 },
  { name: "impact", at: FINAL, volume: 0.65 },
  { name: "subdrop", at: FINAL, volume: 0.55 },
  { name: "sparkle", at: FINAL + 2, volume: 0.35 },
];

const DUCK = 0.42;
const duckAt = (frame: number) => {
  let v = 1;
  for (const { cue, at } of VO_EVENTS) {
    const len = voLen(cue);
    const d = frame < at ? (at - frame) / 8 : frame > at + len ? (frame - at - len) / 14 : 0;
    v = Math.min(v, DUCK + (1 - DUCK) * Math.min(1, d));
  }
  return v;
};

const Audio: React.FC = () => (
  <>
    <Html5Audio src={staticFile("music/ge/pop-track-03.mp3")} volume={(f) => 0.62 * duckAt(f) * Math.min(1, (END - f) / 50)} />
    {VO_EVENTS.map((v) => (
      <Sequence key={v.id} from={v.at} durationInFrames={voLen(v.cue) + 4} layout="none">
        <Html5Audio src={staticFile(`vo/ge/${v.id}.wav`)} volume={1} />
      </Sequence>
    ))}
    {GE_SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at - SFX[s.name].lead)} durationInFrames={s.len ?? 150} layout="none">
        <Html5Audio src={staticFile(SFX[s.name].file)} volume={(f) => s.volume * (s.len ? Math.min(1, (s.len - f) / 6) : 1)} />
      </Sequence>
    ))}
  </>
);

/** A slow handheld drift over the whole film, so no frame is ever locked off. */
const Breathe: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const s = 1.03 + 0.012 * Math.sin(f / 95);
  const x = 14 * Math.sin(f / 71);
  const y = 9 * Math.cos(f / 83);
  const r = 0.28 * Math.sin(f / 117);
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})` }}>{children}</AbsoluteFill>;
};

/** Growth Engine promo: the engine's real pipeline as a 50-second motion-graphics story. */
export const GEPromo: React.FC = () => (
  <AbsoluteFill style={{ background: "#05030A" }}>
    <Breathe>
      <Window from={HOOK.from} to={HOOK.to}>
        <Hook />
      </Window>
      <Window from={REVEAL.from} to={REVEAL.to}>
        <Reveal />
      </Window>
      <Window from={RESEARCH.from} to={RESEARCH.to}>
        <Research />
      </Window>
      <Window from={EXTRACT.from} to={EXTRACT.to}>
        <Extract />
      </Window>
      <Window from={MATCH.from} to={MATCH.to}>
        <Match />
      </Window>
      <Window from={BUILD.from} to={BUILD.to}>
        <Build />
      </Window>
      <Window from={CONTENT.from} to={CONTENT.to}>
        <Content />
      </Window>
      <Window from={RANK.from} to={RANK.to}>
        <Rank />
      </Window>
      <Window from={MONEY.from} to={MONEY.to}>
        <Money />
      </Window>
      <Window from={OUTRO.from} to={OUTRO.to}>
        <Outro />
      </Window>
      <Rail />
    </Breathe>
    <Audio />
  </AbsoluteFill>
);

export const GE_LEN = END;
