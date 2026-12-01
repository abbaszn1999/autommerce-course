import React from "react";
import { Easing, interpolate } from "remotion";
import { C } from "../brand/tokens";

export type CursorKey = { frame: number; x: number; y: number; click?: boolean };

const ease = Easing.bezier(0.65, 0, 0.35, 1);

/** Cursor position at `frame`, gliding between keyframes with an ease-in-out. */
export function cursorAt(keys: CursorKey[], frame: number): { x: number; y: number } {
  if (frame <= keys[0].frame) return keys[0];
  for (let i = 1; i < keys.length; i += 1) {
    const a = keys[i - 1];
    const b = keys[i];
    if (frame <= b.frame) {
      const t = interpolate(frame, [a.frame, b.frame], [0, 1], { easing: ease });
      // A slight arc makes the move feel like a hand, not a robot.
      const lift = Math.sin(t * Math.PI) * Math.min(60, Math.hypot(b.x - a.x, b.y - a.y) * 0.08);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - lift };
    }
  }
  return keys[keys.length - 1];
}

/** Scale dip of the pointer during a click. */
function pressAt(keys: CursorKey[], frame: number): number {
  for (const key of keys) {
    if (!key.click) continue;
    const d = frame - key.frame;
    if (d >= 0 && d < 10) return interpolate(d, [0, 3, 10], [1, 0.82, 1]);
  }
  return 1;
}

export const Cursor: React.FC<{ keys: CursorKey[]; frame: number; scale?: number }> = ({ keys, frame, scale = 1 }) => {
  const { x, y } = cursorAt(keys, frame);
  const press = pressAt(keys, frame);
  return (
    <>
      {keys
        .filter((key) => key.click)
        .map((key) => {
          const d = frame - key.frame;
          if (d < 0 || d > 22) return null;
          const p = interpolate(d, [0, 22], [0, 1], { easing: Easing.out(Easing.cubic) });
          return (
            <div
              key={`ring-${key.frame}`}
              style={{
                position: "absolute",
                left: key.x,
                top: key.y,
                width: 90 * scale,
                height: 90 * scale,
                marginLeft: -45 * scale,
                marginTop: -45 * scale,
                borderRadius: "50%",
                border: `${4 * scale}px solid ${C.orange}`,
                transform: `scale(${0.25 + p * 0.9})`,
                opacity: 1 - p,
                boxShadow: `0 0 ${24 * scale}px ${C.orange}88`,
              }}
            />
          );
        })}
      <svg
        width={34 * scale}
        height={40 * scale}
        viewBox="0 0 34 40"
        style={{
          position: "absolute",
          left: x - 4 * scale,
          top: y - 3 * scale,
          transform: `scale(${press})`,
          transformOrigin: "4px 3px",
          filter: "drop-shadow(0 6px 10px rgba(20,10,40,0.35))",
        }}
      >
        <path
          d="M4 3 L4 31 L11.5 24.5 L16.5 36 L22 33.6 L17 22.4 L27 22.4 Z"
          fill={C.ink}
          stroke="#fff"
          strokeWidth={2.4}
          strokeLinejoin="round"
        />
      </svg>
    </>
  );
};
