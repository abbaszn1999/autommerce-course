import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { FONT, fr, HIT, MUSIC_TRIM, voFile } from "./base";
import { Grain, Stage } from "./kit";
import { Ads } from "./scenes/Ads";
import { Catalog } from "./scenes/Catalog";
import { EndCard, Industry, Money } from "./scenes/Close";
import { Vera } from "./scenes/Vera";
import { Hook } from "./scenes/Hook";
import { Teams } from "./scenes/Teams";
import { Turn } from "./scenes/Turn";
import { P2_SFX, SFX } from "./sound";
import { END, VO_EVENTS } from "./timeline";

export const P2_LEN = END;

/** Music sits under the voice: it dips just before each line and comes back after it. */
const DUCK = 0.4;
const duckAt = (frame: number) => {
  let v = 1;
  for (const { at, len } of VO_EVENTS) {
    const d = frame < at ? (at - frame) / 8 : frame > at + len ? (frame - at - len) / 14 : 0;
    v = Math.min(v, DUCK + (1 - DUCK) * Math.min(1, d));
  }
  return v;
};

/** The track rings out after its last hit; lift the tail so the end card is not left in silence. */
const TAIL_FROM = fr(HIT.end2) + 15;
const tailLift = (frame: number) => 1 + 1.5 * Math.max(0, Math.min(1, (frame - TAIL_FROM) / 90));

const Audio: React.FC = () => (
  <>
    <Html5Audio src={staticFile("music/p2/track.mp3")} trimBefore={MUSIC_TRIM} volume={(f) => Math.min(1, 0.36 * duckAt(f) * tailLift(f) * Math.min(1, f / 12 + 0.3) * Math.min(1, (END - f) / 40))} />
    {VO_EVENTS.map((v) => (
      <Sequence key={v.id} from={v.at} durationInFrames={v.len + 6} layout="none">
        <Html5Audio src={staticFile(voFile(v.id))} volume={1} />
      </Sequence>
    ))}
    {P2_SFX.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at - SFX[s.name].lead)} durationInFrames={s.len ?? 150} layout="none">
        <Html5Audio src={staticFile(SFX[s.name].file)} volume={(f) => s.volume * (s.len ? Math.min(1, (s.len - f) / 6) : 1)} />
      </Sequence>
    ))}
  </>
);

export const P2Promo: React.FC = () => (
  <AbsoluteFill style={{ background: "#09050F", fontFamily: FONT, color: "#FFFFFF" }}>
    <Stage />
    <Hook />
    <Teams />
    <Turn />
    <Catalog />
    <Vera />
    <Ads />
    <Industry />
    <Money />
    <EndCard />
    <Grain />
    <Audio />
  </AbsoluteFill>
);
