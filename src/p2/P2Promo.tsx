import React from "react";
import { AbsoluteFill, Html5Audio, Sequence, staticFile } from "remotion";
import { FONT, fr, HIT, MUSIC_FILE, voFile } from "./base";
import { Grain, Stage } from "./kit";
import { type Opening, OFFSET, OPEN_VO } from "./openings";
import { Ads } from "./scenes/Ads";
import { Catalog } from "./scenes/Catalog";
import { EndCard, Industry, Money } from "./scenes/Close";
import { HookLive } from "./scenes/HookLive";
import { HookTodo } from "./scenes/HookTodo";
import { Teams } from "./scenes/Teams";
import { Turn } from "./scenes/Turn";
import { Vera } from "./scenes/Vera";
import { OPEN_SFX, P2_SFX, type SfxEvent, SFX } from "./sound";
import { END, VO_EVENTS } from "./timeline";

export type P2Props = { opening: Opening };
/** Film length for an opening: the main clock ends at END, and it sits `offset` frames earlier. */
export const p2Length = (o: Opening) => END + OFFSET[o];

/** Music sits under the voice: it dips just before each line and comes back after it. */
const DUCK = 0.4;
const duckAt = (frame: number, events: Array<{ at: number; len: number }>) => {
  let v = 1;
  for (const { at, len } of events) {
    const d = frame < at ? (at - frame) / 8 : frame > at + len ? (frame - at - len) / 14 : 0;
    v = Math.min(v, DUCK + (1 - DUCK) * Math.min(1, d));
  }
  return v;
};

const Voice: React.FC<{ events: Array<{ id: string; at: number; len: number }> }> = ({ events }) => (
  <>
    {events.map((v) => (
      <Sequence key={v.id} from={v.at} durationInFrames={v.len + 6} layout="none">
        <Html5Audio src={staticFile(voFile(v.id))} volume={1} />
      </Sequence>
    ))}
  </>
);

const Effects: React.FC<{ events: SfxEvent[] }> = ({ events }) => (
  <>
    {events.map((s, i) => (
      <Sequence key={i} from={Math.max(0, s.at - SFX[s.name].lead)} durationInFrames={s.len ?? 150} layout="none">
        <Html5Audio src={staticFile(SFX[s.name].file)} volume={(f) => s.volume * (s.len ? Math.min(1, (s.len - f) / 6) : 1)} />
      </Sequence>
    ))}
  </>
);

/**
 * The opening plays on the film's own clock from frame 0; the main film (teams onwards) runs on the
 * music's clock and is slid in behind it by `offset` frames, with the music started to match.
 */
export const P2Promo: React.FC<P2Props> = ({ opening }) => {
  const off = OFFSET[opening];
  const len = p2Length(opening);
  const allVo = [...OPEN_VO(opening), ...VO_EVENTS.map((v) => ({ ...v, at: v.at + off }))];
  // The track rings out after its last hit; lift the tail so the end card is not left in silence.
  const tailFrom = fr(HIT.end2) + 15 + off;
  const tailLift = (f: number) => 1 + 1.5 * Math.max(0, Math.min(1, (f - tailFrom) / 90));
  return (
    <AbsoluteFill style={{ background: "#09050F", fontFamily: FONT, color: "#FFFFFF" }}>
      <Sequence from={off}>
        <Stage />
      </Sequence>
      {opening === "todo" ? <HookTodo /> : <HookLive />}
      <Sequence from={off}>
        <Teams />
        <Turn />
        <Catalog />
        <Vera />
        <Ads />
        <Industry />
        <Money />
        <EndCard />
      </Sequence>
      <Grain />

      <Html5Audio src={staticFile(MUSIC_FILE)} trimBefore={-off} volume={(f) => Math.min(1, 0.36 * duckAt(f, allVo) * tailLift(f) * Math.min(1, f / 12 + 0.3) * Math.min(1, (len - f) / 40))} />
      <Voice events={OPEN_VO(opening)} />
      <Effects events={OPEN_SFX[opening]} />
      <Sequence from={off} layout="none">
        <Voice events={VO_EVENTS} />
        <Effects events={P2_SFX} />
      </Sequence>
    </AbsoluteFill>
  );
};
