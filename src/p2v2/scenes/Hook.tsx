import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { ImageOff } from "lucide-react";
import { C, INOUT, MONO, mix, rand, seg, spr } from "../base";
import { Box, Panel, Shot, Words } from "../kit";
import { AT, S, WD } from "../timeline";

// ─── The wall: a whole catalog of products nobody finds ─────────────────────

const COLS = 13;
const ROWS = 9;
const CW = 236;
const CH = 300;
const GAP = 28;
const THUMBS = ["perfume.jpg", "headphones.jpg", "armchair.jpg", "ring.jpg", "serum.jpg", "handbag.jpg", "shoe-supplier.jpg"];

const Wall: React.FC<{ f: number; red: number }> = ({ f, red }) => {
  const travel = seg(f, 0, S.hook[1], (t) => t);
  return (
    <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: "50% 20%" }}>
      <div style={{ position: "absolute", left: 960, top: 620, width: 0, height: 0, transformStyle: "preserve-3d", transform: `rotateX(56deg) rotateZ(-17deg) scale(${mix(travel, 1.02, 1.2)}) translate(${mix(travel, 60, -40)}px, ${mix(travel, -40, 190)}px)` }}>
        {Array.from({ length: COLS * ROWS }, (_, k) => {
          const i = k % COLS;
          const j = Math.floor(k / COLS);
          const seed = k * 1.37 + 3;
          // Red marks spread over the wall with each "No".
          const marked = rand(seed) < red;
          const lit = 0.5 + 0.5 * Math.sin(f / 9 + rand(seed + 1) * 20);
          return (
            <div key={k} style={{ position: "absolute", left: (i - COLS / 2) * (CW + GAP), top: (j - ROWS / 2) * (CH + GAP), width: CW, height: CH, borderRadius: 20, background: marked ? "linear-gradient(180deg,#3A1A2C,#24101F)" : "linear-gradient(180deg,#2C2244,#1D1530)", boxShadow: `inset 0 0 0 2px ${marked ? "rgba(255,90,82,0.9)" : "rgba(255,255,255,0.16)"}${marked ? ", 0 0 50px rgba(240,65,58,0.5)" : ""}`, overflow: "hidden" }}>
              <div style={{ height: 168, background: "#3A2E55", position: "relative", overflow: "hidden" }}>
                <Img src={staticFile(`p2/${THUMBS[k % THUMBS.length]}`)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) brightness(0.8) contrast(0.95)", opacity: 0.8 }} />
              </div>
              <div style={{ padding: "16px 16px 0" }}>
                <div style={{ height: 13, width: `${50 + rand(seed + 2) * 40}%`, borderRadius: 7, background: "rgba(255,255,255,0.13)" }} />
                <div style={{ height: 13, width: `${30 + rand(seed + 3) * 30}%`, borderRadius: 7, background: "rgba(255,255,255,0.07)", marginTop: 10 }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18, fontFamily: MONO, fontSize: 17, color: marked ? "#FF8A84" : "rgba(255,255,255,0.3)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: 5, background: marked ? C.red : "rgba(255,255,255,0.22)", opacity: marked ? 0.6 + lit * 0.4 : 1 }} />
                  {marked ? "0 sales" : "no data"}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const SLAMS = [
  { word: "No data.", note: "Description: missing" },
  { word: "No photos.", note: "1 supplier snapshot" },
  { word: "No traffic.", note: "0 visitors this month" },
] as const;

/** 0:00 — one product out of a wall of them, and the three things it is missing. */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const [from, to] = S.hook;
  const slams = [WD("h2", "no", 0), WD("h2", "no", 1), WD("h2", "no", 2)];
  const hit = slams.filter((s) => f >= s).length;
  const since = hit ? f - slams[hit - 1] : 99;
  // Every slam punches the camera in and shakes the card.
  const punch = hit ? Math.exp(-since / 5) : 0;
  const kick = hit ? Math.exp(-since / 4) * Math.sin(since * 1.9) * 9 : 0;
  // The card lifts out of the wall and turns to face the camera.
  const fly = seg(f, 4, 34);
  const float = Math.sin(f / 21) * 6;
  const red = seg(f, AT.h1 + 6, slams[0], (t) => t) * 0.1 + (hit ? 0.1 + hit * 0.2 + seg(f, slams[hit - 1], slams[hit - 1] + 8) * 0.06 : 0);
  const flat = seg(f, slams[2] - 2, slams[2] + 16);

  const row = (label: string, value: React.ReactNode, at: number, badge: string) => {
    const p = spr(f, at, { damping: 16, stiffness: 260 });
    const on = f >= at;
    return (
      <div style={{ display: "flex", alignItems: "center", height: 78, padding: "0 22px", borderRadius: 16, background: on ? C.badSoft : C.soft, border: `1.5px solid ${on ? "#F3B8BA" : C.line}`, marginTop: 12 }}>
        <span style={{ width: 186, fontSize: 25, fontWeight: 600, color: on ? C.bad : C.sub }}>{label}</span>
        <span style={{ flex: 1, fontFamily: MONO, fontSize: 23, color: C.dim }}>{value}</span>
        <span style={{ fontSize: 22, fontWeight: 700, color: "#FFFFFF", background: C.bad, padding: "7px 16px", borderRadius: 999, opacity: on ? 1 : 0, transform: `scale(${on ? p : 0.6})` }}>{badge}</span>
      </div>
    );
  };

  return (
    <Shot from={from} to={to} enter="cut" exit="slide">
      <AbsoluteFill style={{ transform: `scale(${1 + punch * 0.045})`, transformOrigin: "40% 50%" }}>
        <AbsoluteFill style={{ opacity: seg(f, 0, 16, (t) => t) }}>
          <Wall f={f} red={red} />
        </AbsoluteFill>
        {/* Depth: the far rows fall into the dark, and the type sits on a clean field. */}
        <AbsoluteFill style={{ background: "linear-gradient(180deg, #09050F 0%, rgba(9,5,15,0.6) 16%, rgba(9,5,15,0) 46%, rgba(9,5,15,0.35) 100%)" }} />
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(9,5,15,0.78) 0%, rgba(9,5,15,0.5) 34%, rgba(9,5,15,0) 62%)" }} />
        <AbsoluteFill style={{ background: "radial-gradient(900px 700px at 74% 52%, rgba(240,65,58,0.5) 0%, transparent 70%)", opacity: punch * 0.75 + hit * 0.1, mixBlendMode: "screen" }} />

        {/* The flatline runs the full width on "No traffic." */}
        <svg width={1920} height={200} style={{ position: "absolute", left: 0, top: 800, opacity: 0.9 }}>
          <path d="M0 150 L140 150 L190 120 L240 150 L1920 150" stroke={C.red} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={2000} strokeDashoffset={2000 - 2000 * flat} style={{ filter: "drop-shadow(0 0 14px rgba(240,65,58,0.9))" }} />
        </svg>

        <AbsoluteFill style={{ perspective: 1900, perspectiveOrigin: "70% 45%" }}>
          <div style={{ position: "absolute", left: 1196, top: 136 + float, width: 640, height: 800, transformOrigin: "50% 60%", opacity: Math.min(1, fly * 2.5), transform: `translate(${mix(fly, -260, 0) + kick}px, ${mix(fly, 250, 0)}px) rotateX(${mix(fly, 56, 3)}deg) rotateY(${mix(fly, 0, -9)}deg) rotateZ(${mix(fly, -17, 1.5)}deg) scale(${mix(fly, 0.36, 1)})` }}>
            <Panel x={0} y={0} w={640} h={800} r={28} style={{ boxShadow: `0 0 0 ${2 + punch * 6}px rgba(240,65,58,${0.25 + punch * 0.7}), 0 50px 120px -30px rgba(0,0,0,0.9), 0 0 140px -30px rgba(240,65,58,${0.35 + hit * 0.12})` }}>
              <div style={{ position: "relative", height: 318, background: "#D9D6DE", overflow: "hidden" }}>
                <Img src={staticFile("p2/shoe-supplier.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 60%", filter: "grayscale(0.8) brightness(0.74) contrast(0.9) blur(1.2px)", transform: `scale(${mix(seg(f, 0, to, (t) => t), 1.1, 1)})` }} />
                <span style={{ position: "absolute", left: 20, bottom: 16, fontFamily: MONO, fontSize: 20, color: "#FFFFFF", background: "rgba(0,0,0,0.55)", padding: "6px 12px", borderRadius: 8 }}>IMG_4471.JPG</span>
                <span style={{ position: "absolute", right: 20, top: 16, display: "flex", alignItems: "center", gap: 8, fontSize: 20, fontWeight: 650, color: "#FFFFFF", background: "rgba(229,72,77,0.92)", padding: "7px 14px", borderRadius: 999, opacity: f >= slams[1] ? 1 : 0, transform: `scale(${spr(f, slams[1], { damping: 15, stiffness: 260 })})` }}>
                  <ImageOff size={20} />1 of 8 photos
                </span>
              </div>
              <div style={{ padding: "22px 26px" }}>
                <div style={{ fontFamily: MONO, fontSize: 21, color: C.dim, letterSpacing: "0.06em" }}>SKU ST-G3-42</div>
                <div style={{ fontFamily: MONO, fontSize: 35, fontWeight: 600, color: C.text, marginTop: 4, letterSpacing: "-0.02em", whiteSpace: "nowrap" }}>RUN SHOE G3 WHT/ORG 42</div>
                {row("Description", "—", slams[0], "Missing")}
                {row("Photos", "1 snapshot", slams[1], "Missing")}
                {row(
                  "Visitors",
                  <svg width={200} height={30} viewBox="0 0 200 30">
                    <path d="M0 22 H200" stroke={f >= slams[2] ? C.bad : C.dim} strokeWidth={3} strokeDasharray="200" strokeDashoffset={200 - 200 * seg(f, slams[2] - 6, slams[2] + 14)} fill="none" />
                  </svg>,
                  slams[2],
                  "0 visits",
                )}
              </div>
            </Panel>
          </div>
        </AbsoluteFill>

        <Box x={110} y={326}>
          <Words f={f} text={"This product\nwill never sell."} at={[WD("h1", "This"), WD("h1", "product"), WD("h1", "will"), WD("h1", "never"), WD("h1", "sell")]} size={136} hi={["never"]} track={-0.048} lh={1.02} out={slams[0] - 6} />
        </Box>
        <Box x={110} y={226} style={{ opacity: seg(f, 6, 20) * (1 - seg(f, slams[0] - 6, slams[0])), display: "flex", alignItems: "center", gap: 14, fontFamily: MONO, fontSize: 22, letterSpacing: "0.24em", color: C.mute }}>
          <span style={{ width: 11, height: 11, borderRadius: 6, background: C.red, boxShadow: `0 0 16px ${C.red}` }} />
          YOUR CATALOG, TODAY
        </Box>

        {/* Three hard hits: each line owns the screen for its moment. */}
        {SLAMS.map((s, i) => {
          const at = slams[i];
          const next = slams[i + 1] ?? to + 30;
          if (f < at || f >= next) return null;
          const p = spr(f, at, { damping: 15, stiffness: 240, mass: 0.7 });
          const under = seg(f, at + 2, at + 14, INOUT);
          return (
            <Box key={s.word} x={110} y={340}>
              <div style={{ fontFamily: MONO, fontSize: 24, letterSpacing: "0.24em", color: "#FF8A84" }}>
                {String(i + 1).padStart(2, "0")} / 03
              </div>
              <div style={{ fontSize: 188, fontWeight: 750, letterSpacing: "-0.055em", lineHeight: 1.06, color: C.white, whiteSpace: "nowrap", transform: `translateX(${(1 - p) * -60}px) scale(${mix(Math.min(1, p), 1.22, 1)})`, transformOrigin: "0% 60%", filter: p < 0.9 ? `blur(${(1 - p) * 14}px)` : undefined }}>
                {s.word.slice(0, -1)}
                <span style={{ color: C.red }}>.</span>
              </div>
              <div style={{ width: 620 * under, height: 8, borderRadius: 4, background: `linear-gradient(90deg, ${C.red}, rgba(240,65,58,0))`, marginTop: 6 }} />
              <div style={{ fontFamily: MONO, fontSize: 30, color: C.mute, marginTop: 26, opacity: seg(f, at + 4, at + 12) }}>{s.note}</div>
            </Box>
          );
        })}
      </AbsoluteFill>
    </Shot>
  );
};
