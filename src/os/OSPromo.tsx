import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { voFile, voLen } from "./base";
import { COLD, ColdOpen } from "./scenes/ColdOpen";
import { SIX, SixTeams } from "./scenes/SixTeams";
import { HUB, Hub, REVEAL, Reveal } from "./scenes/Drop";
import { CI, CI_T, Catalog } from "./scenes/Catalog";
import { VI, VI_T, Visual } from "./scenes/Visual";
import { GE, GE_T, Growth } from "./scenes/Growth";
import { AG, AG_T, Agents } from "./scenes/Agents";
import { FIN, FIN_T, Finale } from "./scenes/Finale";
import { SFX, type SfxEvent } from "./sfx";
import { AT, DROP, END, VO_EVENTS, W } from "./timeline";
import { Window } from "./ui";

const OS_SFX: SfxEvent[] = [
  // Cold open: every slam gets weight under the music's own hit
  ...COLD.cuts.slice(0, 5).map((at) => ({ name: "thump" as const, at, volume: 0.42 })),
  ...COLD.cuts.slice(0, 5).map((at) => ({ name: "pop" as const, at, volume: 0.2 })),
  { name: "slide", at: COLD.cuts[5], volume: 0.4 },
  ...COLD.sheetHits.map((at) => ({ name: "pop" as const, at, volume: 0.24 })),
  { name: "whoosh", at: COLD.end, volume: 0.5 },
  // Six teams
  { name: "sparkle", at: W("hook", "store"), volume: 0.28 },
  ...SIX.cards.map((at) => ({ name: "sweep" as const, at, volume: 0.26 })),
  ...SIX.pills.map((at) => ({ name: "pop" as const, at, volume: 0.2 })),
  { name: "slide", at: W("cost", "25"), volume: 0.3 },
  // The hook: "Say goodbye", each team crossed out on the beat, the pull-in, then the drop
  { name: "thump", at: SIX.say, volume: 0.4 },
  { name: "air", at: SIX.say + 2, volume: 0.3 },
  ...SIX.kills.map((at) => ({ name: "thump" as const, at, volume: 0.55 })),
  ...SIX.kills.map((at) => ({ name: "glitch" as const, at, volume: 0.14 })),
  { name: "vacuum", at: SIX.implode + 8, volume: 0.5 },
  { name: "swell", at: DROP, volume: 0.42 },
  { name: "riser", at: DROP, volume: 0.3 },
  // The drop and the reveal
  { name: "impact", at: DROP, volume: 0.68 },
  { name: "subdrop", at: DROP, volume: 0.58 },
  { name: "sparkle", at: W("meet", "OS"), volume: 0.35 },
  { name: "pop", at: W("meet", "OS"), volume: 0.35 },
  { name: "air", at: AT.tag, volume: 0.3 },
  // Hub
  { name: "whoosh", at: HUB.from + 6, volume: 0.35 },
  ...[0, 1, 2, 3, 4].map((i) => ({ name: "sweep" as const, at: W("hub", "Five") + 2 + i * 7, volume: 0.24 })),
  { name: "pop", at: W("hub", "One", 0), volume: 0.3 },
  { name: "alert", at: W("hub", "One", 1), volume: 0.3 },
  { name: "whoosh", at: AT.ci, volume: 0.5 },
  // Catalog Intelligence
  { name: "sparkle", at: CI_T.title + 8, volume: 0.32 },
  { name: "air", at: CI_T.drop + 6, volume: 0.35 },
  { name: "glitch", at: CI_T.missing, volume: 0.22 },
  { name: "slide", at: CI_T.scan, volume: 0.35 },
  ...[0, 1, 2, 3, 4].map((i) => ({ name: "pop" as const, at: CI_T.web + i * 6, volume: 0.18 })),
  { name: "alert", at: CI_T.exact, volume: 0.32 },
  ...[0, 1, 2, 3].map((i) => ({ name: "pop" as const, at: CI_T.fills + i * 7, volume: 0.24 })),
  { name: "typing", at: CI_T.ask - 22, volume: 0.22, len: 42 },
  { name: "typingFast", at: CI_T.voice + 6, volume: 0.18, len: 46 },
  { name: "impact", at: CI_T.hundred, volume: 0.35 },
  { name: "whoosh", at: AT.vi, volume: 0.45 },
  // Visual Intelligence
  { name: "sparkle", at: VI_T.title + 8, volume: 0.32 },
  { name: "glitch", at: VI_T.poor, volume: 0.3 },
  { name: "slide", at: VI_T.search, volume: 0.32 },
  ...[0, 1, 2].map((i) => ({ name: "sweep" as const, at: VI_T.official + i * 6, volume: 0.24 })),
  ...[0, 1, 2, 3].map((i) => ({ name: "pop" as const, at: VI_T.picks + i * 7, volume: 0.3 })),
  { name: "sparkle", at: VI_T.cleans + 4, volume: 0.3 },
  { name: "alert", at: VI_T.watermark + 2, volume: 0.25 },
  { name: "slide", at: VI_T.generate, volume: 0.35 },
  { name: "sparkle", at: VI_T.studio, volume: 0.3 },
  { name: "sweep", at: VI_T.lifestyle, volume: 0.3 },
  { name: "air", at: VI_T.lifestyle + 14, volume: 0.3 },
  { name: "whoosh", at: VI_T.story + 4, volume: 0.35 },
  { name: "sweep", at: VI_T.into, volume: 0.35 },
  { name: "alert", at: VI_T.sell, volume: 0.3 },
  { name: "whoosh", at: AT.ge, volume: 0.45 },
  // Growth Engine
  { name: "sparkle", at: GE_T.title + 8, volume: 0.32 },
  { name: "typingFast", at: GE_T.search, volume: 0.22, len: GE_T.flood - GE_T.search },
  { name: "hit", at: GE_T.flood + 4, volume: 0.35 },
  ...[0, 1, 2, 3, 4].map((i) => ({ name: "pop" as const, at: GE_T.pages - 4 + i * 4, volume: 0.24 })),
  { name: "whoosh", at: GE_T.wall + 8, volume: 0.35 },
  ...[1, 2, 3, 4, 5].map((i) => ({ name: "pop" as const, at: Math.round(GE_T.climb + ((GE_T.one - GE_T.climb) * i) / 5), volume: 0.26 })),
  { name: "impact", at: GE_T.one, volume: 0.4 },
  { name: "sweep", at: GE_T.seo - 6, volume: 0.3 },
  { name: "slide", at: GE_T.aeo, volume: 0.32 },
  { name: "slide", at: GE_T.geo, volume: 0.32 },
  { name: "whoosh", at: AT.ag, volume: 0.45 },
  // Agents
  { name: "typing", at: AG_T.chat, volume: 0.22, len: 22 },
  { name: "alert", at: AG_T.reply, volume: 0.25 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ name: "pop" as const, at: AG_T.reply + 2 + i * 5, volume: 0.2 })),
  { name: "whoosh", at: AG_T.web - 6, volume: 0.35 },
  { name: "typing", at: AG_T.web + 2, volume: 0.2, len: 22 },
  { name: "slide", at: AG_T.rebuild, volume: 0.35 },
  { name: "sweep", at: AG_T.rebuild + 14, volume: 0.3 },
  { name: "whoosh", at: AG_T.sync - 8, volume: 0.35 },
  ...[0, 1, 2, 3].map((i) => ({ name: "pop" as const, at: AG_T.sync + 10 + i * 13 + 16, volume: 0.24 })),
  // Finale
  { name: "whoosh", at: FIN.from + 6, volume: 0.35 },
  { name: "vacuum", at: FIN_T.system - 2, volume: 0.4 },
  { name: "impact", at: FIN_T.system, volume: 0.45 },
  { name: "slide", at: FIN_T.bill, volume: 0.3 },
  { name: "alert", at: FIN_T.saved, volume: 0.4 },
  { name: "glitch", at: FIN_T.bye, volume: 0.25 },
  { name: "air", at: FIN_T.busy + 6, volume: 0.4 },
  { name: "riser", at: FIN_T.welcome, volume: 0.45 },
  { name: "impact", at: FIN_T.welcome, volume: 0.7 },
  { name: "sparkle", at: FIN_T.os, volume: 0.4 },
  { name: "pop", at: FIN_T.os, volume: 0.35 },
];

const DUCK = 0.42;
const duckAt = (frame: number) => {
  let v = 1;
  for (const { id, at } of VO_EVENTS) {
    const len = voLen(id);
    const d = frame < at ? (at - frame) / 8 : frame > at + len ? (frame - at - len) / 14 : 0;
    v = Math.min(v, DUCK + (1 - DUCK) * Math.min(1, d));
  }
  return v;
};

const Audio: React.FC = () => (
  <>
    <Html5Audio src={staticFile("music/os/uplifting-bass-hook.mp3")} volume={(f) => 0.62 * duckAt(f) * Math.min(1, (END - f) / 24)} />
    {VO_EVENTS.map((v) => {
      const tail = v.id === "os2-bye";
      return (
        <Sequence key={v.id} from={v.at} durationInFrames={voLen(v.id) + (tail ? 40 : 4)} layout="none">
          <Html5Audio src={staticFile(tail ? "vo/os/os2-bye-fx.wav" : voFile(v.id))} volume={tail ? 1.1 : 1} />
        </Sequence>
      );
    })}
    {OS_SFX.map((s, i) => (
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

/** Autommerce OS promo: motion-graphics feature stories, cut to the music's beat grid. */
export const OSPromo: React.FC = () => (
  <AbsoluteFill style={{ background: "#05030A" }}>
    <Breathe>
    <Window from={0} to={COLD.end + 4}>
      <ColdOpen />
    </Window>
    <Window from={SIX.from} to={DROP + 1}>
      <SixTeams />
    </Window>
    <Window from={REVEAL.from} to={REVEAL.to}>
      <Reveal />
    </Window>
    <Window from={HUB.from} to={HUB.to}>
      <Hub />
    </Window>
    <Window from={CI.from} to={CI.to}>
      <Catalog />
    </Window>
    <Window from={VI.from} to={VI.to}>
      <Visual />
    </Window>
    <Window from={GE.from} to={GE.to}>
      <Growth />
    </Window>
    <Window from={AG.from} to={AG.to}>
      <Agents />
    </Window>
    <Window from={FIN.from} to={FIN.to}>
      <Finale />
    </Window>
    </Breathe>
    <Audio />
  </AbsoluteFill>
);

export const OS_LEN = END;
