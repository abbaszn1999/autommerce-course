import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowRight, Calculator, Sparkles, TrendingUp } from "lucide-react";
import { FIRE, FONT, GROW, P } from "../../os/base";
import { DarkSpace } from "../../os/look";
import { Counter, SlamWord, SpokenLine } from "../../os/kinetic";
import { EASE, EASE_IN, EASE_IO, Flash, Ripples, clamp, ramp } from "../../os/ui";
import { LogoMark } from "../../components/Logo";
import { AiAnswer, AnswerBox, PanelHead, Serp } from "../../os/scenes/Growth";
import { AT, END, FINAL, W } from "../timeline";
import { GEIcon } from "../parts";

/* ---------------------------------------------------------------------- Rank */

export const RANK = { from: AT.rank - 6, to: AT.money + 2 };

/**
 * 32–37.5 s, step 7. Your page climbs the results to #1, then the win repeats on each
 * spoken acronym: SEO (Google), AEO (answer engines) and GEO (AI assistants).
 */
export const Rank: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - RANK.from, fps, config: { damping: 16, stiffness: 160 } });
  const one = W("rank", "one");
  const climb = Math.round(ramp(frame, AT.rank + 2, one, (t) => t) * 5) / 5;
  const glow = frame >= one ? spring({ frame: frame - one, fps, config: { damping: 10, stiffness: 220 } }) : 0;
  const seoAt = W("rank", "SEO");
  const aeoAt = W("rank", "AEO");
  const geoAt = W("rank", "GEO");
  const split = ramp(frame, seoAt - 12, seoAt + 4, EASE_IO);
  const aeo = frame >= aeoAt - 2 ? spring({ frame: frame - aeoAt + 2, fps, config: { damping: 15, stiffness: 200 } }) : 0;
  const geo = frame >= geoAt - 2 ? spring({ frame: frame - geoAt + 2, fps, config: { damping: 15, stiffness: 200 } }) : 0;
  const ghost = ramp(frame, seoAt - 4, seoAt + 10);
  const slot = (on: number): React.CSSProperties => ({ opacity: Math.max(ghost * 0.28, on), transform: `translateY(${(1 - ghost) * 120}px) scale(${0.96 + 0.04 * on})`, filter: on < 0.5 ? "grayscale(1)" : undefined });
  const out = ramp(frame, RANK.to - 8, RANK.to, EASE_IN);
  const serpW = 1000 - split * 460;
  const serpX = 960 - serpW / 2 - split * 600;
  const camZ = 1 + 0.08 * ramp(frame, AT.rank, one + 6, EASE_IO) - 0.14 * split;
  const camX = 40 * (split - ramp(frame, aeoAt - 6, aeoAt + 10, EASE_IO) - ramp(frame, geoAt - 6, geoAt + 10, EASE_IO));
  return (
    <DarkSpace horizon={1070} glow={1}>
      <AbsoluteFill style={{ opacity: 1 - out, transform: `scale(${1 - out * 0.12})` }}>
        <AbsoluteFill style={{ transform: `translateX(${camX}px) scale(${camZ})` }}>
          <div style={{ position: "absolute", left: serpX, top: 230 - split * 10 + (1 - s) * 300, opacity: s }}>
            {split > 0.3 && <PanelHead code="SEO" label="Google search" on={ramp(frame, seoAt - 2, seoAt + 6)} />}
            <Serp w={serpW} climb={climb} glow={glow} />
            {glow > 0 && split < 0.4 && (
              <div style={{ position: "absolute", right: -60, top: 60, padding: "16px 28px", borderRadius: 999, backgroundImage: FIRE, color: "white", fontFamily: FONT, fontSize: 40, fontWeight: 900, transform: `scale(${glow}) rotate(-6deg)`, boxShadow: "0 20px 50px rgba(247,109,1,0.5)", opacity: 1 - split * 2.5 }}>#1</div>
            )}
          </div>
          {ghost > 0 && (
            <div style={{ position: "absolute", left: 690, top: 220, ...slot(aeo) }}>
              <PanelHead code="AEO" label="Answer engines" on={aeo} />
              <AnswerBox />
            </div>
          )}
          {ghost > 0 && (
            <div style={{ position: "absolute", left: 1290, top: 220, ...slot(geo) }}>
              <PanelHead code="GEO" label="AI assistants" on={geo} />
              <AiAnswer at={geoAt} />
            </div>
          )}
        </AbsoluteFill>
        {frame < seoAt - 6 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 128, display: "flex", justifyContent: "center", gap: 26, opacity: 1 - ramp(frame, seoAt - 12, seoAt - 6) }}>
            <SlamWord text="Rank" at={AT.rank} size={70} origin="right" />
            <SlamWord text="number one." at={W("rank", "number")} size={70} paint="grow" origin="left" />
          </div>
        )}
        {frame >= geoAt + 6 && (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center", alignItems: "center", gap: 16, fontFamily: FONT, opacity: ramp(frame, geoAt + 6, geoAt + 14) }}>
            <TrendingUp size={36} color="#4ADE80" />
            <span style={{ fontSize: 40, fontWeight: 800, color: "white" }}>Number one, everywhere your buyers search.</span>
          </div>
        )}
      </AbsoluteFill>
    </DarkSpace>
  );
};

/* --------------------------------------------------------------------- Money */

export const MONEY = { from: AT.money - 6, to: AT.end + 2 };
const CAPTURE = [5, 12, 25];
const revenue = (pct: number) => Math.round((284000 * pct) / 100 * 0.021 * 86);

/**
 * 37.5–43 s. The payoff in money: organic traffic rockets, and the revenue forecast the
 * engine shows before you publish rolls up as the capture rate climbs.
 */
export const Money: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: frame - MONEY.from, fps, config: { damping: 18, stiffness: 150 } });
  const draw = ramp(frame, AT.money, W("money", "traffic") + 18, EASE_IO);
  const cardAt = W("money", "More") - 4;
  const card = frame >= cardAt ? spring({ frame: frame - cardAt, fps, config: { damping: 15, stiffness: 190 } }) : 0;
  const fcAt = W("money", "Forecast");
  const knob = interpolate(frame, [cardAt + 6, fcAt, fcAt + 14, W("money", "publish") + 6], [0, 1, 1, 2], clamp);
  const pct = knob < 1 ? 5 + 7 * knob : 12 + 13 * (knob - 1);
  const value = revenue(pct);
  const out = ramp(frame, MONEY.to - 8, MONEY.to, EASE_IN);
  const push = interpolate(frame, [MONEY.from, MONEY.to], [1, 1.06]);
  const area = "M 0 470 C 220 466, 380 440, 520 380 S 760 150, 860 40 L 860 520 L 0 520 Z";
  const line = "M 0 470 C 220 466, 380 440, 520 380 S 760 150, 860 40";
  return (
    <DarkSpace horizon={1080} glow={1}>
      <AbsoluteFill style={{ transform: `scale(${push})`, opacity: 1 - out }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 70, opacity: ramp(frame, AT.money - 2, AT.money + 8) }}>
          <SpokenLine
            size={72}
            weight={800}
            words={[
              { text: "Massive", at: W("money", "Massive"), paint: "grow" },
              { text: "new", at: W("money", "new"), paint: "grow" },
              { text: "traffic.", at: W("money", "traffic"), paint: "grow" },
              { text: "More", at: W("money", "More") },
              { text: "revenue.", at: W("money", "revenue") },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 120, top: 260, width: 860, height: 620, borderRadius: 28, background: "rgba(20,15,34,0.9)", border: "1px solid rgba(200,168,210,0.18)", padding: "28px 0 0", fontFamily: FONT, opacity: enter, transform: `translateY(${(1 - enter) * 80}px)`, overflow: "hidden" }}>
          <div style={{ padding: "0 32px", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: 2, color: "rgba(255,255,255,0.55)" }}>ORGANIC SESSIONS / MONTH</div>
              <Counter from={3200} to={184600} start={AT.money} end={W("money", "traffic") + 18} size={78} paint="grow" weight={900} />
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", borderRadius: 999, background: "rgba(34,197,94,0.16)", color: "#86EFAC", fontSize: 22, fontWeight: 800, opacity: draw }}>
              <TrendingUp size={22} color="#4ADE80" /> +5,670%
            </div>
          </div>
          <svg width={860} height={520} viewBox="0 0 860 520" style={{ position: "absolute", left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="money-area" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#4ADE80" stopOpacity="0.45" />
                <stop offset="1" stopColor="#4ADE80" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[1, 2, 3, 4].map((g) => (
              <line key={g} x1={0} x2={860} y1={g * 110} y2={g * 110} stroke="rgba(255,255,255,0.06)" />
            ))}
            <clipPath id="money-clip">
              <rect x={0} y={0} width={860 * draw} height={520} />
            </clipPath>
            <g clipPath="url(#money-clip)">
              <path d={area} fill="url(#money-area)" />
              <path d={line} fill="none" stroke="#4ADE80" strokeWidth={6} strokeLinecap="round" />
            </g>
          </svg>
        </div>
        {card > 0 && (
          <div style={{ position: "absolute", left: 1040, top: 260, width: 760, borderRadius: 28, background: "white", padding: "30px 34px", boxShadow: "0 40px 100px rgba(0,0,0,0.5)", fontFamily: FONT, opacity: card, transform: `translateX(${(1 - card) * 160}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 20, fontWeight: 800, letterSpacing: 2, color: "#16A34A" }}>
              <Calculator size={22} color="#16A34A" /> REVENUE FORECAST
            </div>
            {[
              ["Monthly searches captured from", "284,000"],
              ["Conversion rate", "2.1%"],
              ["Average order value", "$86"],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#4A4858", padding: "12px 0", borderBottom: "1px solid #EEEAF3" }}>
                <span>{k}</span>
                <span style={{ fontWeight: 800, color: P.ink }}>{v}</span>
              </div>
            ))}
            <div style={{ marginTop: 22, fontSize: 20, fontWeight: 700, color: "#6B6880" }}>Search share you capture</div>
            <div style={{ position: "relative", marginTop: 16, height: 54 }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 22, height: 10, borderRadius: 5, background: "#EEEAF3" }} />
              <div style={{ position: "absolute", left: 0, top: 22, height: 10, borderRadius: 5, width: `${(knob / 2) * 100}%`, backgroundImage: GROW }} />
              {CAPTURE.map((c, i) => (
                <div key={c} style={{ position: "absolute", left: `${(i / 2) * 100}%`, top: 0, transform: "translateX(-50%)", fontSize: 18, fontWeight: 800, color: Math.round(knob) === i ? "#16A34A" : "#A09CB2", marginTop: 38 }}>{c}%</div>
              ))}
              <div style={{ position: "absolute", left: `${(knob / 2) * 100}%`, top: 12, width: 30, height: 30, marginLeft: -15, borderRadius: "50%", background: "white", border: "4px solid #22C55E", boxShadow: "0 6px 16px rgba(34,197,94,0.45)" }} />
            </div>
            <div style={{ marginTop: 40, display: "flex", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontSize: 96, fontWeight: 900, letterSpacing: -3, lineHeight: 1, fontVariantNumeric: "tabular-nums", backgroundImage: GROW, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: "saturate(1.2) brightness(0.85)" }}>${value.toLocaleString("en-US")}</span>
              <span style={{ fontSize: 32, fontWeight: 700, color: P.ink }}>/month</span>
            </div>
            {frame >= fcAt && (
              <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 999, background: "#120F1A", color: "white", fontSize: 20, fontWeight: 700, opacity: ramp(frame, fcAt, fcAt + 8) }}>
                <Sparkles size={20} color="#4ADE80" /> Forecast before you publish a single page
              </div>
            )}
          </div>
        )}
      </AbsoluteFill>
    </DarkSpace>
  );
};

/* ----------------------------------------------------------------------- End */

export const OUTRO = { from: AT.end - 6, to: END };

/**
 * 43–50 s. The lockup returns over a rising horizon, "Every search. You're number one."
 * builds, and the call to action lands on the music's phrase-ending hit.
 */
export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame - OUTRO.from;
  const iconS = spring({ frame: t, fps, config: { damping: 13, stiffness: 170, mass: 0.8 } });
  const byS = frame >= W("end", "by") ? spring({ frame: frame - W("end", "by"), fps, config: { damping: 16, stiffness: 200 } }) : 0;
  const cta = frame >= FINAL - 2 ? spring({ frame: frame - FINAL + 2, fps, config: { damping: 13, stiffness: 200 } }) : 0;
  const horizon = interpolate(t, [0, 50], [1180, 960], { ...clamp, easing: EASE });
  const push = interpolate(frame, [OUTRO.from, END], [1, 1.08]);
  const pulse = 1 + 0.025 * Math.max(0, Math.sin((frame - FINAL - 10) / 9));
  return (
    <DarkSpace horizon={horizon} glow={1.3}>
      <AbsoluteFill
        style={{
          opacity: interpolate(t, [0, 10, 60], [0, 1, 0.6], clamp),
          background: `repeating-conic-gradient(from ${t * 0.22}deg at 50% 30%, rgba(220,255,230,0.06) 0deg 3deg, transparent 3deg 12deg)`,
          WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 50% 30%, black 0%, transparent 70%)",
          maskImage: "radial-gradient(ellipse 60% 70% at 50% 30%, black 0%, transparent 70%)",
        }}
      />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 110, display: "flex", justifyContent: "center", alignItems: "center", gap: 34, opacity: Math.min(1, iconS * 2), transform: `scale(${0.6 + 0.4 * iconS})` }}>
          <div style={{ position: "relative" }}>
            <Ripples at={OUTRO.from + 2} size={150} color="rgba(74,222,128,0.7)" count={3} spread={2.4} />
            <GEIcon size={150} glow={1.3} />
          </div>
          <div style={{ display: "flex", gap: 26 }}>
            <SlamWord text="Growth" at={AT.end} size={120} origin="right" />
            <SlamWord text="Engine" at={W("end", "Engine")} size={120} paint="grow" origin="left" />
          </div>
        </div>
        {byS > 0 && (
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", alignItems: "center", gap: 14, opacity: byS, transform: `translateY(${(1 - byS) * 16}px)` }}>
            <span style={{ fontFamily: FONT, fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.6)" }}>by</span>
            <LogoMark height={42} />
            <span style={{ fontFamily: FONT, fontSize: 36, fontWeight: 700, color: "white", letterSpacing: -0.5 }}>Autommerce</span>
          </div>
        )}
        <div style={{ position: "absolute", left: 0, right: 0, top: 420 }}>
          <SpokenLine
            size={104}
            weight={800}
            words={[
              { text: "Every", at: W("end", "Every") },
              { text: "search.", at: W("end", "search") + 3 },
            ]}
          />
          <SpokenLine
            size={104}
            weight={800}
            style={{ marginTop: 2 }}
            words={[
              { text: "You're", at: W("end", "you're") },
              { text: "number", at: W("end", "number"), paint: "grow" },
              { text: "one.", at: W("end", "one"), paint: "grow" },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 720, display: "flex", justifyContent: "center", gap: 14, opacity: ramp(frame, W("end", "one") + 4, W("end", "one") + 14) }}>
          {["SEO", "AEO", "GEO", "Collections", "Articles", "Internal links"].map((p) => (
            <span key={p} style={{ padding: "9px 20px", borderRadius: 999, background: "rgba(255,255,255,0.07)", border: "1px solid rgba(74,222,128,0.45)", fontFamily: FONT, fontSize: 21, fontWeight: 700, color: "white" }}>{p}</span>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 830, display: "flex", justifyContent: "center", opacity: cta, transform: `translateY(${(1 - cta) * 40}px) scale(${(0.85 + 0.15 * cta) * pulse})` }}>
          <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 18, padding: "24px 50px", borderRadius: 999, backgroundImage: FIRE, boxShadow: "0 24px 70px rgba(247,109,1,0.55), 0 0 0 2px rgba(255,255,255,0.25)", fontFamily: FONT, fontSize: 40, fontWeight: 800, color: "white" }}>
            <Sparkles size={34} color="white" /> Book your free demo <ArrowRight size={36} color="white" />
            <div style={{ position: "absolute", top: 0, bottom: 0, width: 120, left: `${((frame - FINAL) % 45) * 3.4 - 20}%`, background: "linear-gradient(100deg, transparent 0%, rgba(255,255,255,0.55) 50%, transparent 100%)" }} />
          </div>
        </div>
      </AbsoluteFill>
      <Flash at={FINAL} dur={10} peak={0.55} />
    </DarkSpace>
  );
};
