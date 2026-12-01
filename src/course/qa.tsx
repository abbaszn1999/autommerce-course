import React from "react";
import { assemble, Piece, type Part } from "./engine/assemble";
import type { CaptureLog } from "./engine/types";
import { screenPart } from "./parts";
import { vo } from "./vo";
import testLog from "./captures/_test-recorder.json";

/** Engine check on the public sign-in page (no account): zoom, cursor, callouts, narration anchors. */
const v = vo("cedar");
const parts: Part[] = [
  screenPart(
    "engine-check",
    {
      log: testLog as CaptureLog,
      url: "platform.autommerce.com/login",
      label: "Engine check",
      cuts: [{ from: "start+0.2", to: "end" }],
      camera: [{ at: "click:email-0.6", box: ["click:email", "spot:forgot"], zoom: 2 }],
      callouts: [{ at: "spot:forgot", until: "end", box: "spot:forgot", label: "Reset your password", side: "right" }],
      vo: [
        {
          id: "l1-signin",
          anchors: [
            { phrase: "with your email", at: "click:email" },
            { phrase: "Forgot your password", at: "move:forgot" },
          ],
        },
      ],
    },
    v
  ),
];
export const QA_ENGINE = { parts, a: assemble(parts, v, []) };
export const QaEngine: React.FC = () => <Piece parts={QA_ENGINE.parts} a={QA_ENGINE.a} voice={v} />;
