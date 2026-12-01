import React, { createContext, useContext } from "react";
import { useCurrentFrame } from "remotion";

const SceneSpeed = createContext(1);

/** Plays the scenes inside at `speed` (above 1 is faster). */
export const WithSpeed: React.FC<{ speed: number; children: React.ReactNode }> = ({ speed, children }) => (
  <SceneSpeed.Provider value={speed}>{children}</SceneSpeed.Provider>
);

/** The scene's own frame, scaled by the surrounding speed. */
export function useSceneFrame(): number {
  return useCurrentFrame() * useContext(SceneSpeed);
}
