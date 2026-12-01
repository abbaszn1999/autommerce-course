import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import {
  BatteryCharging,
  Cable,
  CornerDownLeft,
  Gamepad2,
  Headphones,
  Laptop,
  PlugZap,
  Search,
  Smartphone,
  TrendingUp,
  Watch,
  Zap,
} from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE, FIRE_X } from "../brand/tokens";
import { CharcoalBackdrop } from "../components/Backdrop";
import { LogoMark } from "../components/Logo";
import { FireText } from "../components/Type";

type Icon = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
type Query = { q: string; title: string; icons: Icon[] };

/** Long-tail searches, typed as shoppers type them, and the collection page built for each. */
const QUERIES: Query[] = [
  { q: "fast usb c charger for iphone 15", title: "Fast USB-C Charger for iPhone 15", icons: [PlugZap, Zap, Cable, Smartphone] },
  { q: "braided usb c cable 2 meter", title: "Braided USB-C Cable 2 Meter", icons: [Cable, Cable, Zap, PlugZap] },
  { q: "wireless charging pad for samsung", title: "Wireless Charging Pad for Samsung", icons: [BatteryCharging, Smartphone, Zap, PlugZap] },
  { q: "65w gan charger for laptop and phone", title: "65W GaN Charger for Laptop and Phone", icons: [PlugZap, Laptop, Smartphone, Zap] },
  { q: "noise cancelling earbuds under 100", title: "Noise Cancelling Earbuds Under 100", icons: [Headphones, Headphones, Zap, Smartphone] },
  { q: "magnetic car phone charger", title: "Magnetic Car Phone Charger", icons: [Smartphone, BatteryCharging, Zap, Cable] },
  { q: "kids headphones with volume limit", title: "Kids Headphones with Volume Limit", icons: [Headphones, Headphones, Smartphone, Zap] },
  { q: "apple watch charging stand", title: "Apple Watch Charging Stand", icons: [Watch, BatteryCharging, Zap, Cable] },
  { q: "gaming headset for ps5 with mic", title: "Gaming Headset for PS5 with Mic", icons: [Gamepad2, Headphones, Zap, Cable] },
  { q: "power bank for iphone 20000mah", title: "Power Bank for iPhone 20000mAh", icons: [BatteryCharging, Smartphone, Zap, PlugZap] },
  { q: "usb c hub for macbook pro", title: "USB-C Hub for MacBook Pro", icons: [Laptop, Cable, PlugZap, Zap] },
  { q: "smart watch for kids with gps", title: "Smart Watch for Kids with GPS", icons: [Watch, Smartphone, Zap, BatteryCharging] },
];

const slug = (q: string) => q.replace(/\s+/g, "-");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * Lesson 03 cold open: shoppers type long-tail searches; on every Enter the
 * store has a collection page whose heading is that exact search, ranked #1.
 * `submitAt` holds the Enter frame of each query (timed to the narration).
 */
export const SearchStorm: React.FC<{ submitAt: number[]; rankAt: number; finalAt: number }> = ({ submitAt, rankAt, finalAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const count = Math.min(QUERIES.length, submitAt.length);

  // The query being typed now, and the last one submitted.
  const submitted = submitAt.slice(0, count).filter((at) => frame >= at).length;
  const current = Math.min(count - 1, submitted);
  const typeFrom = current === 0 ? 16 : submitAt[current - 1] + 3;
  const typeTo = submitAt[current] - 2;
  const typing = submitted < count ? QUERIES[current].q : QUERIES[count - 1].q;
  const shown = submitted < count ? Math.round(interpolate(frame, [typeFrom, typeTo], [0, typing.length], clamp)) : typing.length;
  const live = submitted > 0 ? QUERIES[submitted - 1] : null;
  const lastSubmit = submitted > 0 ? submitAt[submitted - 1] : -100;
  const sinceSubmit = frame - lastSubmit;
  const enterFlash = interpolate(sinceSubmit, [0, 3, 12], [1, 1, 0], clamp);

  const enterIn = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const pageIn = spring({ frame: sinceSubmit, fps, config: { damping: 20, stiffness: 190 } });
  const rank = interpolate(frame, [rankAt, rankAt + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const final = interpolate(frame, [finalAt - 4, finalAt + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const traffic = interpolate(frame, [submitAt[0], rankAt + 20], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });

  return (
    <CharcoalBackdrop markOpacity={0.07}>
      <AbsoluteFill style={{ fontFamily: BRAND_FONT, opacity: enterIn }}>
        {/* Left: the search engine. */}
        <div style={{ position: "absolute", left: 110, top: 150, width: 820, transform: `translateY(${(1 - enterIn) * 40}px) scale(${1 - final * 0.04})`, opacity: 1 - final * 0.55 }}>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginBottom: 22 }}>
            What shoppers type
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              height: 104,
              padding: "0 22px 0 32px",
              borderRadius: 999,
              background: C.white,
              boxShadow: `0 24px 60px rgba(0,0,0,0.35), 0 0 0 ${4 + enterFlash * 6}px rgba(247,109,1,${0.15 + enterFlash * 0.45})`,
            }}
          >
            <Search size={36} color={C.gray} strokeWidth={2.4} />
            <div style={{ flex: 1, fontSize: 36, fontWeight: 500, color: C.ink, whiteSpace: "nowrap", overflow: "hidden", position: "relative" }}>
              <span style={rank > 0 && submitted >= count ? { backgroundImage: `linear-gradient(transparent 82%, ${C.orange}AA 82%)`, backgroundSize: `${rank * 100}% 100%`, backgroundRepeat: "no-repeat" } : undefined}>
                {typing.slice(0, shown)}
              </span>
              <span style={{ display: "inline-block", width: 3, height: 40, marginLeft: 3, verticalAlign: "middle", background: C.violet, opacity: Math.floor(frame / 8) % 2 ? 1 : 0.15 }} />
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "16px 24px",
                borderRadius: 999,
                fontSize: 24,
                fontWeight: 700,
                color: enterFlash > 0.2 ? C.white : C.gray,
                background: enterFlash > 0.2 ? FIRE_X : C.mist,
                transform: `scale(${1 - enterFlash * 0.08})`,
              }}
            >
              Enter <CornerDownLeft size={24} strokeWidth={2.6} />
            </div>
          </div>

          {/* The #1 result for the submitted search. */}
          <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 18 }}>
            {live ? (
              <div
                key={live.q}
                style={{
                  position: "relative",
                  padding: "26px 30px 26px 112px",
                  borderRadius: 24,
                  background: "rgba(255,255,255,0.97)",
                  boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
                  opacity: pageIn,
                  transform: `translateY(${(1 - pageIn) * 26}px)`,
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    left: 26,
                    top: 26,
                    width: 64,
                    height: 64,
                    borderRadius: 18,
                    backgroundImage: FIRE,
                    color: C.white,
                    fontSize: 30,
                    fontWeight: 800,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: `scale(${1 + rank * 0.12 * Math.max(0, Math.sin((frame - rankAt) / 5))})`,
                    boxShadow: `0 10px 26px ${C.red}66`,
                  }}
                >
                  #1
                </div>
                <div style={{ fontSize: 20, color: C.gray, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  yourstore.com › collections › {slug(live.q)}
                </div>
                <div style={{ fontSize: 31, fontWeight: 700, color: C.violet, marginTop: 6, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {live.title} | Your Store
                </div>
                <div style={{ fontSize: 21, color: C.gray, marginTop: 8, lineHeight: 1.35 }}>
                  Shop {live.title.toLowerCase()}. Compare top picks, read the FAQ, fast delivery.
                </div>
              </div>
            ) : (
              <div style={{ height: 168 }} />
            )}
            {[0.16, 0.1].map((alpha, i) => (
              <div key={i} style={{ height: 92, borderRadius: 24, background: `rgba(255,255,255,${alpha})`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 12, padding: "0 30px 0 112px" }}>
                <div style={{ width: 300 - i * 60, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.25)" }} />
                <div style={{ width: 480 - i * 90, height: 12, borderRadius: 6, background: "rgba(255,255,255,0.14)" }} />
              </div>
            ))}
          </div>
        </div>

        {/* Right: the store page built for that exact search. */}
        <div style={{ position: "absolute", left: 1010, top: 132, width: 800, transform: `translateY(${(1 - enterIn) * 60}px) scale(${1 - final * 0.04})`, opacity: 1 - final * 0.55 }}>
          <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 5, textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginBottom: 22, display: "flex", alignItems: "center", gap: 14 }}>
            <LogoMark height={30} /> Your page for it
          </div>
          <div style={{ borderRadius: 26, overflow: "hidden", background: C.white, boxShadow: "0 30px 80px rgba(0,0,0,0.4)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, height: 56, padding: "0 22px", background: C.mist }}>
              {["#F87171", "#FBBF24", "#34D399"].map((dot) => (
                <div key={dot} style={{ width: 14, height: 14, borderRadius: 7, background: dot }} />
              ))}
              <div style={{ marginLeft: 16, flex: 1, height: 34, borderRadius: 17, background: C.white, display: "flex", alignItems: "center", padding: "0 18px", fontSize: 18, color: C.gray, whiteSpace: "nowrap", overflow: "hidden" }}>
                yourstore.com/collections/{live ? slug(live.q) : ""}
              </div>
            </div>
            <div style={{ position: "relative", height: 600, overflow: "hidden" }}>
              {live ? (
                <div key={live.q} style={{ position: "absolute", inset: 0, padding: "34px 40px", opacity: pageIn, transform: `translateY(${(1 - pageIn) * 70}px)` }}>
                  <div style={{ fontSize: 18, color: C.gray, letterSpacing: 2, textTransform: "uppercase", fontWeight: 600 }}>Collection</div>
                  <div style={{ display: "inline-block", fontSize: 44, fontWeight: 800, color: C.ink, letterSpacing: -1, marginTop: 8, lineHeight: 1.08, paddingBottom: 6, backgroundImage: rank > 0 ? `linear-gradient(transparent 86%, ${C.orange}AA 86%)` : "none", backgroundSize: `${rank * 100}% 100%`, backgroundRepeat: "no-repeat" }}>
                    {live.title}
                  </div>
                  <div style={{ fontSize: 20, color: C.gray, marginTop: 6 }}>{24 + ((submitted * 17) % 61)} products · FAQ · related collections</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginTop: 26 }}>
                    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                      const TileIcon = live.icons[i % live.icons.length];
                      const p = spring({ frame: sinceSubmit - 2 - i * 1.2, fps, config: { damping: 18, stiffness: 200 } });
                      return (
                        <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
                          <div style={{ height: 132, borderRadius: 18, background: i % 3 === 0 ? `${C.lavender}55` : C.paper, border: `1px solid ${C.mist}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <TileIcon size={54} color={i % 2 ? C.purple : C.violet} strokeWidth={1.7} />
                          </div>
                          <div style={{ height: 10, width: "80%", borderRadius: 5, background: C.mist, marginTop: 12 }} />
                          <div style={{ height: 10, width: "45%", borderRadius: 5, background: `${C.orange}55`, marginTop: 8 }} />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Traffic, rising with every page. */}
        <div style={{ position: "absolute", left: 110, bottom: 74, display: "flex", alignItems: "center", gap: 22, opacity: interpolate(traffic, [0, 0.05], [0, 1], clamp) * (1 - final) }}>
          <div style={{ width: 60, height: 60, borderRadius: 18, backgroundImage: FIRE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <TrendingUp size={32} color={C.white} strokeWidth={2.4} />
          </div>
          <div style={{ fontSize: 30, fontWeight: 600, color: C.white }}>New traffic</div>
          <div style={{ width: 640, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
            <div style={{ width: `${traffic * 100}%`, height: "100%", borderRadius: 7, backgroundImage: FIRE_X }} />
          </div>
          <div style={{ fontSize: 26, fontWeight: 500, color: "rgba(255,255,255,0.7)" }}>{submitted} {submitted === 1 ? "page" : "pages"} ranking #1</div>
        </div>

        {/* The line. */}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 96, opacity: final }}>
          <div
            style={{
              padding: "30px 60px",
              borderRadius: 32,
              background: "rgba(20,14,34,0.88)",
              border: "1px solid rgba(255,255,255,0.14)",
              boxShadow: "0 30px 90px rgba(0,0,0,0.5)",
              fontSize: 76,
              fontWeight: 800,
              letterSpacing: -2,
              color: C.white,
              transform: `translateY(${(1 - final) * 30}px)`,
            }}
          >
            Every search. Its own page. <FireText>Number one.</FireText>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </CharcoalBackdrop>
  );
};
