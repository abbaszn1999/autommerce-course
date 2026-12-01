import React from "react";
import { Composition } from "remotion";
import { VIDEO } from "../brand/tokens";
import { FIRST_MINUTE, FirstMinute, LESSON1, Lesson1 } from "./lesson1";
import { LESSON2, Lesson2 } from "./lesson2";
import { QA_ENGINE, QaEngine } from "./qa";
import { SLIDE_PREVIEWS } from "./slides";
import { VOICES } from "./vo";

const v = { fps: VIDEO.fps, width: VIDEO.width, height: VIDEO.height };

/**
 * The Autommerce OS course has its own entry point (src/course/index.ts), so it never
 * touches the compositions other work renders from src/index.ts.
 */
export const CourseRoot: React.FC = () => (
  <>
    {VOICES.map((voice) => (
      <Composition
        key={voice}
        id={`Course-L1-FirstMinute-${voice}`}
        component={FirstMinute}
        durationInFrames={FIRST_MINUTE[voice].a.duration}
        defaultProps={{ voice }}
        {...v}
      />
    ))}
    {VOICES.map((voice) => (
      <Composition key={`l1-${voice}`} id={`Course-L1-${voice}`} component={Lesson1} durationInFrames={LESSON1[voice].a.duration} defaultProps={{ voice }} {...v} />
    ))}
    {VOICES.map((voice) => (
      <Composition key={`l2-${voice}`} id={`Course-L2-${voice}`} component={Lesson2} durationInFrames={LESSON2[voice].a.duration} defaultProps={{ voice }} {...v} />
    ))}
    <Composition id="Course-QA-Engine" component={QaEngine} durationInFrames={QA_ENGINE.a.duration} {...v} />
    {SLIDE_PREVIEWS.map((s) => (
      <Composition key={s.id} id={`Course-Slide-${s.id}`} component={() => <>{s.node}</>} durationInFrames={150} {...v} />
    ))}
  </>
);
