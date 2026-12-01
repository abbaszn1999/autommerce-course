/** Automerce brand colors, from the brand identity guide (page 2). */
export const C = {
  orange: "#F76D01",
  red: "#C40000",
  violet: "#400095",
  purple: "#6B358D",
  lavender: "#C8A8D2",
  maroon: "#79081D",
  ink: "#1C1B22",
  charcoal: "#1E1E22",
  paper: "#F6F5F8",
  mist: "#EDEAF2",
  gray: "#6B6A75",
  white: "#FFFFFF",
} as const;

/** The "A" strokes: orange to red to maroon, top to bottom. */
export const FIRE = `linear-gradient(180deg, ${C.orange} 0%, ${C.red} 70%, ${C.maroon} 100%)`;
/** The same fire, left to right, for type. */
export const FIRE_X = `linear-gradient(90deg, ${C.orange} 0%, ${C.red} 100%)`;
/** The smile arc: lavender to purple to violet, left to right. */
export const ARC = `linear-gradient(90deg, ${C.lavender} 0%, ${C.purple} 50%, ${C.violet} 100%)`;

export const VIDEO = { width: 1920, height: 1080, fps: 30 } as const;
