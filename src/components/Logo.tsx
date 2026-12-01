import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";

/** Piece boxes in the 1280×1280 logo canvas (from brand/split_logo.py). */
const CANVAS = 1280;
const BOX = {
  strokeSmall: [373, 282, 616, 582],
  strokeBig: [550, 45, 930, 578],
  arc: [201, 482, 1094, 798],
  footLeft: [160, 693, 402, 864],
  footRight: [901, 686, 1134, 849],
  wordmark: [78, 990, 1201, 1138],
  tagline: [156, 1178, 1132, 1234],
} as const;

const pct = (value: number) => `${(value / CANVAS) * 100}%`;

type Props = {
  /** Width of the full logo canvas in px (the mark + wordmark fill about 80% of it). */
  size: number;
  /** Local frame for the build animation; pass a large number for the finished logo. */
  frame: number;
  showWordmark?: boolean;
  showTagline?: boolean;
  /** Colour the wordmark white (for dark backgrounds). */
  inverted?: boolean;
};

/**
 * The Automerce logo, built piece by piece from the real brand artwork:
 * the two "A" strokes rise like the arrow, the arc draws like the smile, the
 * feet land, and the wordmark sweeps in.
 */
export const Logo: React.FC<Props> = ({ size, frame, showWordmark = true, showTagline = true, inverted = false }) => {
  const { fps } = useVideoConfig();
  const rise = (delay: number) =>
    spring({ frame: frame - delay, fps, config: { damping: 16, stiffness: 120, mass: 0.9 } });

  const big = rise(4);
  const small = rise(11);
  const arc = spring({ frame: frame - 16, fps, config: { damping: 22, stiffness: 90 } });
  const feet = rise(26);
  const word = interpolate(frame, [34, 56], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const tag = interpolate(frame, [48, 66], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const piece = (file: string, style: React.CSSProperties) => (
    <Img
      src={staticFile(`brand/${file}.png`)}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }}
    />
  );

  const revealUp = (box: readonly number[], p: number): React.CSSProperties => {
    const [, y0, , y1] = box;
    const top = y0 + (1 - p) * (y1 - y0);
    return {
      clipPath: `inset(${pct(top)} 0 0 0)`,
      transform: `translateY(${(1 - p) * size * 0.06}px)`,
    };
  };

  const [ax0, , ax1] = BOX.arc;
  const arcRight = CANVAS - (ax0 + arc * (ax1 - ax0));
  const [wx0, , wx1] = BOX.wordmark;
  const wordRight = CANVAS - (wx0 + word * (wx1 - wx0));

  return (
    <div style={{ position: "relative", width: size, height: size }}>
      {piece("stroke-big", revealUp(BOX.strokeBig, big))}
      {piece("stroke-small", revealUp(BOX.strokeSmall, small))}
      {piece("arc", {
        clipPath: `inset(0 ${pct(Math.max(arcRight, 0))} 0 0)`,
        transform: `rotate(${(1 - arc) * -5}deg)`,
        transformOrigin: "50% 60%",
      })}
      {piece("foot-left", {
        opacity: feet,
        transform: `translate(${(1 - feet) * -size * 0.04}px, ${(1 - feet) * size * 0.03}px)`,
      })}
      {piece("foot-right", {
        opacity: feet,
        transform: `translate(${(1 - feet) * size * 0.04}px, ${(1 - feet) * size * 0.03}px)`,
      })}
      {showWordmark &&
        piece("wordmark", {
          clipPath: `inset(0 ${pct(Math.max(wordRight, 0))} 0 0)`,
          filter: `blur(${(1 - word) * 6}px)${inverted ? " brightness(0) invert(1)" : ""}`,
        })}
      {showTagline &&
        piece("tagline", {
          opacity: tag,
          transform: `translateY(${(1 - tag) * size * 0.02}px)`,
          filter: inverted ? "brightness(0) invert(1)" : undefined,
        })}
    </div>
  );
};

/** Just the mark (no text), cropped to its own box, for small badges. */
export const LogoMark: React.FC<{ height: number; frame?: number }> = ({ height, frame = 999 }) => {
  // Mark spans x 160..1134, y 45..864 of the canvas.
  const markW = 1134 - 160;
  const markH = 864 - 45;
  const scale = height / markH;
  const canvas = CANVAS * scale;
  return (
    <div style={{ position: "relative", width: markW * scale, height, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -160 * scale, top: -45 * scale }}>
        <Logo size={canvas} frame={frame} showWordmark={false} showTagline={false} />
      </div>
    </div>
  );
};
