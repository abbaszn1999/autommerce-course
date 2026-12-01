import React from "react";
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { LogoOpen } from "../scenes/LogoOpen";
import { Problem } from "../scenes/Problem";
import { Reveal } from "../scenes/Reveal";
import { Tour, TOUR_DURATION } from "../scenes/Tour";

const T = 16;
const SCENES = { logo: 130, problem: 190, reveal: 250, tour: TOUR_DURATION };

/** 130 + 190 + 250 + 378 − 3 × 16 = 900 frames = 30 s. */
export const INTRO_DURATION = SCENES.logo + SCENES.problem + SCENES.reveal + SCENES.tour - 3 * T;

/** The first 30 seconds of Lesson 01: Catalog Intelligence. */
export const CatalogIntelligenceIntro: React.FC = () => (
  <TransitionSeries>
    <TransitionSeries.Sequence durationInFrames={SCENES.logo}>
      <LogoOpen />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence durationInFrames={SCENES.problem}>
      <Problem />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition presentation={wipe({ direction: "from-right" })} timing={linearTiming({ durationInFrames: T })} />
    <TransitionSeries.Sequence durationInFrames={SCENES.reveal}>
      <Reveal />
    </TransitionSeries.Sequence>
    <TransitionSeries.Transition
      presentation={slide({ direction: "from-bottom" })}
      timing={springTiming({ durationInFrames: T, config: { damping: 200 } })}
    />
    <TransitionSeries.Sequence durationInFrames={SCENES.tour}>
      <Tour />
    </TransitionSeries.Sequence>
  </TransitionSeries>
);
