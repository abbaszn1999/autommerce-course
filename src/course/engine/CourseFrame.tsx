import React from "react";
import { Lock } from "lucide-react";
import { BRAND_FONT } from "../../brand/fonts";
import { C, FIRE_X } from "../../brand/tokens";

export const VIEW = { width: 1600, height: 900 };
export const TITLE_BAR = 46;
/** The window fills most of the frame so the real UI stays readable; zooms do the rest. */
export const WINDOW = { width: 1728 };
export const SCALE = WINDOW.width / VIEW.width;
export const WINDOW_H = VIEW.height * SCALE + TITLE_BAR;
export const WINDOW_X = (1920 - WINDOW.width) / 2;
export const WINDOW_Y = (1080 - WINDOW_H) / 2;

/**
 * The course's browser window: traffic lights, the page address, and on the
 * right where the viewer is in the course. Children are laid out in app CSS px.
 */
export const CourseFrame: React.FC<{ url: string; label: string; children: React.ReactNode; style?: React.CSSProperties }> = ({
  url,
  label,
  children,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      left: WINDOW_X,
      top: WINDOW_Y,
      width: WINDOW.width,
      borderRadius: 20,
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
        fontFamily: BRAND_FONT,
      }}
    >
      {["#FF5F57", "#FEBC2E", "#28C840"].map((color) => (
        <div key={color} style={{ width: 13, height: 13, borderRadius: "50%", background: color }} />
      ))}
      <div
        style={{
          marginLeft: 22,
          minWidth: 420,
          height: 28,
          padding: "0 14px",
          borderRadius: 8,
          background: C.mist,
          display: "flex",
          alignItems: "center",
          gap: 8,
          fontSize: 16,
          color: C.gray,
        }}
      >
        <Lock size={13} color={C.gray} strokeWidth={2.4} />
        <span style={{ color: C.ink, fontWeight: 500 }}>{url}</span>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, fontWeight: 600, color: C.purple, letterSpacing: 0.3 }}>
        <div style={{ width: 22, height: 4, borderRadius: 2, backgroundImage: FIRE_X }} />
        {label}
      </div>
    </div>
    <div style={{ position: "relative", width: WINDOW.width, height: VIEW.height * SCALE, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: VIEW.width, height: VIEW.height, transform: `scale(${SCALE})`, transformOrigin: "0 0" }}>
        {children}
      </div>
    </div>
  </div>
);
