/** A region of the app, in its CSS pixels (1600 × 900 viewport). */
export type Box = { x: number; y: number; w: number; h: number };

/** One logged action from capture/course/rec.mjs; `t` is seconds into the recorded video. */
export type CapEvent = {
  t: number;
  type: "start" | "end" | "mark" | "spot" | "move" | "click" | "type" | "typed";
  name?: string;
  box?: Box | null;
  from?: { x: number; y: number };
  ms?: number;
  x?: number;
  y?: number;
  chars?: string | number;
};

/** The action log written next to every recording. `pending` = not recorded yet. */
export type CaptureLog = {
  stage: string;
  video: string;
  viewport: { width: number; height: number };
  duration: number;
  frames: number;
  events: CapEvent[];
  pending?: boolean;
};

/**
 * A moment in a recording: seconds, or an event reference such as "click:email",
 * "typed:email", "mark:dashboard" or "end", with an optional offset ("click:email+0.4").
 */
export type Time = number | string;

/** A stretch of the recording kept in the edit; `rate` > 1 plays it fast. */
export type Cut = { from: Time; to: Time; rate?: number; tag?: "sped" | "later" };
/** A freeze frame of `hold` seconds on the moment `at`. */
export type Hold = { hold: number; at: Time };

export type Side = "top" | "bottom" | "left" | "right";
export type BoxRef = Box | string | string[];

export type Shot = {
  log: CaptureLog;
  /** Address shown in the window's title bar; a list changes it at moments of the recording. */
  url: string | Array<{ at: Time; url: string }>;
  /** Where we are, shown on the right of the title bar, e.g. "Lesson 1 · Your account". */
  label: string;
  cuts: Array<Cut | Hold>;
  /** Camera moves: frame a box (an event's box by reference, or the box around several), `null` = whole screen. */
  camera?: Array<{ at: Time; box: BoxRef | null; zoom?: number; pad?: number }>;
  callouts?: Array<{ at: Time; until: Time; box: BoxRef; label?: string; side?: Side }>;
  /** Frosted boxes over private details the recording left sharp (a balance, a client's text). */
  blurs?: Array<{ from: Time; to: Time; box: Box }>;
  /**
   * Narration cues, placed at a moment of the recording plus `delay` seconds, or by `anchors`:
   * the first anchored phrase lands on its moment, and the picture holds so later phrases do too.
   */
  vo?: Array<{ id: string; at?: Time; delay?: number; anchors?: Array<{ phrase: string; at: Time }> }>;
  /** Extra frames after the last cue ends before the shot may end. */
  tail?: number;
};
