/** Sound design: each effect with the frames from its file start to its peak (`lead`),
 * so an event lands the peak, not the file start, on its frame. */
export const SFX = {
  pop: { file: "sfx/os/pop-whoosh.mp3", lead: 2 },
  sweep: { file: "sfx/os/sweep-fast.mp3", lead: 9 },
  whoosh: { file: "sfx/os/whoosh-cine.mp3", lead: 33 },
  impact: { file: "sfx/os/impact-trailer.mp3", lead: 25 },
  vacuum: { file: "sfx/os/vacuum.mp3", lead: 13 },
  slide: { file: "sfx/os/tech-slide.mp3", lead: 4 },
  sparkle: { file: "sfx/os/sparkle.mp3", lead: 14 },
  air: { file: "sfx/os/air-woosh.mp3", lead: 22 },
  hit: { file: "sfx/os/whoosh-hit.mp3", lead: 95 },
  alert: { file: "sfx/os/tech-alert.mp3", lead: 22 },
  riser: { file: "sfx/os/riser-trailer.mp3", lead: 75 },
  glitch: { file: "sfx/os/glitch-small.mp3", lead: 33 },
  glitchText: { file: "sfx/os/glitch-text.mp3", lead: 40 },
  typing: { file: "sfx/os/typing-soft.mp3", lead: 0 },
  typingFast: { file: "sfx/os/typing-fast.mp3", lead: 0 },
  thump: { file: "sfx/os/thump.wav", lead: 0 },
  subdrop: { file: "sfx/os/subdrop.wav", lead: 1 },
  swell: { file: "sfx/os/swell.wav", lead: 57 },
} as const;
export type Sfx = keyof typeof SFX;
/** `len` cuts long beds (typing) to a number of frames. */
export type SfxEvent = { name: Sfx; at: number; volume: number; len?: number };
