import React from "react";
import { Composition, Sequence, useCurrentFrame } from "remotion";
import { VIDEO } from "./brand/tokens";
import { CatalogIntelligenceIntro, INTRO_DURATION } from "./videos/CatalogIntelligenceIntro";
import { Lesson01, LESSON01_DURATION, PARTS } from "./videos/Lesson01";
import { Lesson02, LESSON02_DURATION, PARTS as PARTS_L2 } from "./videos/Lesson02";
import { Lesson03, LESSON03_DURATION, PARTS as PARTS_L3 } from "./videos/Lesson03";
import { PromoAutommerceOS, PROMO_OS_DURATION, PROMO_OS_PARTS } from "./videos/PromoAutommerceOS";
import { OSPromo, OS_LEN } from "./os/OSPromo";
import { GEPromo, GE_LEN } from "./ge/GEPromo";
import { P2Promo, p2Length } from "./p2/P2Promo";
import { P2Promo as P2PromoV2, P2_LEN as P2_V2_LEN } from "./p2v2/P2Promo";
import { ScreenPlayer, type LessonInfo, type Plan } from "./lesson/ScreenPlayer";

const v = { fps: VIDEO.fps, width: VIDEO.width, height: VIDEO.height };

type QaPart = { plan?: Plan; chapter?: number; lesson?: LessonInfo };

/** Every callout and click, frozen once it has settled: one frame each, for checking alignment. */
const qaFrames = (parts: QaPart[]) =>
  parts.flatMap((part) =>
    part.plan
      ? part.plan.beats
          .filter((beat) => beat.callout || (beat.cursor && beat.click))
          .map((beat) => ({ part, frame: beat.from + (beat.callout ? Math.min(beat.dur - 7, 34) : Math.min(beat.dur - 1, Math.min(26, Math.max(10, beat.dur - 12)) + 4)) }))
      : []
  );
const QA_FRAMES = qaFrames(PARTS);
const QA_FRAMES_L2 = qaFrames(PARTS_L2);
const QA_FRAMES_L3 = qaFrames(PARTS_L3);

const qaCallouts = (frames: ReturnType<typeof qaFrames>): React.FC =>
  function QaCallouts() {
    const frame = useCurrentFrame();
    const item = frames[Math.min(frame, frames.length - 1)];
    return (
      <Sequence from={frame - item.frame}>
        <ScreenPlayer plan={item.part.plan!} chapter={item.part.chapter} lesson={item.part.lesson} />
      </Sequence>
    );
  };
const QaCallouts = qaCallouts(QA_FRAMES);
const QaCalloutsL2 = qaCallouts(QA_FRAMES_L2);
const QaCalloutsL3 = qaCallouts(QA_FRAMES_L3);

export const Root: React.FC = () => (
  <>
    <Composition id="Lesson01-CatalogIntelligence" component={Lesson01} durationInFrames={LESSON01_DURATION} {...v} />
    <Composition id="Lesson02-VisualIntelligence" component={Lesson02} durationInFrames={LESSON02_DURATION} {...v} />
    <Composition id="Lesson03-GrowthEngine" component={Lesson03} durationInFrames={LESSON03_DURATION} {...v} />
    <Composition id="Promo-AutommerceOS" component={PromoAutommerceOS} durationInFrames={PROMO_OS_DURATION} {...v} />
    <Composition id="OS-Promo" component={OSPromo} durationInFrames={OS_LEN} {...v} />
    <Composition id="GE-Promo" component={GEPromo} durationInFrames={GE_LEN} {...v} />
    <Composition id="P2-Promo-ToDo" component={P2Promo} durationInFrames={p2Length("todo")} defaultProps={{ opening: "todo" as const }} {...v} />
    <Composition id="P2-Promo-Live" component={P2Promo} durationInFrames={p2Length("live")} defaultProps={{ opening: "live" as const }} {...v} />
    <Composition id="P2-Promo-v2" component={P2PromoV2} durationInFrames={P2_V2_LEN} {...v} />
    <Composition id="CatalogIntelligenceIntro" component={CatalogIntelligenceIntro} durationInFrames={INTRO_DURATION} {...v} />
    <Composition id="QA-Callouts" component={QaCallouts} durationInFrames={QA_FRAMES.length} {...v} />
    <Composition id="QA-Callouts-L2" component={QaCalloutsL2} durationInFrames={QA_FRAMES_L2.length} {...v} />
    <Composition id="QA-Callouts-L3" component={QaCalloutsL3} durationInFrames={QA_FRAMES_L3.length} {...v} />
    {/* Single parts, for checking while editing. */}
    {PARTS.map((part) => (
      <Composition key={part.name} id={`Part-${part.name}`} component={() => <>{part.node}</>} durationInFrames={part.dur} {...v} />
    ))}
    {PARTS_L2.map((part) => (
      <Composition key={`l2-${part.name}`} id={`L2-${part.name}`} component={() => <>{part.node}</>} durationInFrames={part.dur} {...v} />
    ))}
    {PARTS_L3.map((part) => (
      <Composition key={`l3-${part.name}`} id={`L3-${part.name}`} component={() => <>{part.node}</>} durationInFrames={part.dur} {...v} />
    ))}
    {PROMO_OS_PARTS.map((part) => (
      <Composition key={`os-${part.name}`} id={`OS-${part.name}`} component={() => <>{part.node}</>} durationInFrames={part.dur} {...v} />
    ))}
  </>
);
