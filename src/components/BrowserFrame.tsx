import React from "react";
import { C } from "../brand/tokens";

export const TITLE_BAR = 46;

/**
 * A clean, light browser window (no URL text) that holds a real screen of the
 * app. `children` is laid out in the app's own CSS pixels (`contentWidth` ×
 * `contentHeight`) and scaled to fit `width`.
 */
export const BrowserFrame: React.FC<{
  width: number;
  contentWidth: number;
  contentHeight: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, contentWidth, contentHeight, children, style }) => {
  const scale = width / contentWidth;
  const height = contentHeight * scale;
  return (
    <div
      style={{
        width,
        borderRadius: 22,
        overflow: "hidden",
        background: C.white,
        boxShadow: "0 50px 120px rgba(40,10,80,0.28), 0 10px 30px rgba(40,10,80,0.12), 0 0 0 1px rgba(64,0,149,0.08)",
        ...style,
      }}
    >
      <div
        style={{
          height: TITLE_BAR,
          display: "flex",
          alignItems: "center",
          gap: 9,
          padding: "0 20px",
          background: "linear-gradient(180deg, #FFFFFF 0%, #F7F6FA 100%)",
          borderBottom: `1px solid ${C.mist}`,
        }}
      >
        {["#FF5F57", "#FEBC2E", "#28C840"].map((color) => (
          <div key={color} style={{ width: 13, height: 13, borderRadius: "50%", background: color }} />
        ))}
        <div
          style={{
            marginLeft: 22,
            width: 300,
            height: 24,
            borderRadius: 8,
            background: C.mist,
          }}
        />
      </div>
      <div style={{ position: "relative", width, height, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: contentWidth,
            height: contentHeight,
            transform: `scale(${scale})`,
            transformOrigin: "0 0",
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};
