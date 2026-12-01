import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowRight, Compass, FileText, FolderTree, LayoutGrid, Newspaper, Palette, Pickaxe, RefreshCw, Sprout, Wallet } from "lucide-react";
import { BRAND_FONT } from "../brand/fonts";
import { C, FIRE, FIRE_X } from "../brand/tokens";
import { PaperBackdrop } from "../components/Backdrop";
import { RiseWords } from "../components/Type";

type Icon = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
type Phase = { label: string; line: string; steps: Array<{ n: number; name: string; icon: Icon }> };

const PHASES: Phase[] = [
  {
    label: "Discover",
    line: "Decide what to dominate",
    steps: [
      { n: 1, name: "Niches", icon: Compass },
      { n: 2, name: "Catalog", icon: FolderTree },
      { n: 3, name: "Seed terms", icon: Sprout },
    ],
  },
  {
    label: "Build",
    line: "Every search, a collection",
    steps: [
      { n: 4, name: "Extract", icon: Pickaxe },
      { n: 5, name: "Collections", icon: LayoutGrid },
    ],
  },
  {
    label: "Rank",
    line: "SEO, internal links, content",
    steps: [
      { n: 6, name: "On-page", icon: FileText },
      { n: 7, name: "Content strategy", icon: Newspaper },
    ],
  },
];

const TOOLS: Array<{ name: string; icon: Icon }> = [
  { name: "Customize", icon: Palette },
  { name: "Growth Sync", icon: RefreshCw },
  { name: "Wallet", icon: Wallet },
];

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The seven Market research steps in three phases, lit one phase at a time with the narration. */
export const PipelineMap: React.FC<{ phaseAt: number[]; toolsAt: number }> = ({ phaseAt, toolsAt }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = phaseAt.filter((at) => frame >= at).length - 1;

  return (
    <PaperBackdrop ringOpacity={0.5}>
      <AbsoluteFill style={{ fontFamily: BRAND_FONT, padding: "92px 120px" }}>
        <RiseWords text="Seven steps. One Growth Engine." frame={frame - 4} size={82} weight={800} fire={["Growth", "Engine"]} />
      </AbsoluteFill>

      <div style={{ position: "absolute", left: 120, top: 300, display: "flex", alignItems: "stretch", gap: 30, fontFamily: BRAND_FONT }}>
        {PHASES.map((phase, i) => {
          const p = spring({ frame: frame - (i === 0 ? 10 : phaseAt[i] - 6), fps, config: { damping: 18, stiffness: 140 } });
          const on = interpolate(frame, [phaseAt[i], phaseAt[i] + 10], [0, 1], clamp);
          const current = i === active;
          const appear = i === 0 ? spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 140 } }) : Math.max(0.35, p);
          return (
            <React.Fragment key={phase.label}>
              {i > 0 ? (
                <div style={{ display: "flex", alignItems: "center", opacity: 0.3 + on * 0.7 }}>
                  <ArrowRight size={44} color={on > 0.5 ? C.red : C.lavender} strokeWidth={2.6} />
                </div>
              ) : null}
              <div
                style={{
                  position: "relative",
                  width: 500,
                  padding: "34px 36px",
                  borderRadius: 30,
                  background: C.white,
                  border: `1px solid ${C.mist}`,
                  boxShadow: current ? `0 30px 70px rgba(196,0,0,0.16)` : "0 18px 44px rgba(64,0,149,0.08)",
                  opacity: (i === 0 ? appear : 0.35 + on * 0.65) * Math.min(1, appear + 0.2),
                  transform: `translateY(${current ? -10 * on : 0}px)`,
                }}
              >
                {current ? (
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 30,
                      padding: 4,
                      background: FIRE_X,
                      WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                      WebkitMaskComposite: "xor",
                      maskComposite: "exclude",
                      opacity: on,
                    }}
                  />
                ) : null}
                <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 6, textTransform: "uppercase", color: on > 0.5 ? C.red : C.gray }}>
                  {phase.label}
                </div>
                <div style={{ fontSize: 34, fontWeight: 800, color: C.ink, marginTop: 10, letterSpacing: -0.5, lineHeight: 1.1 }}>{phase.line}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 30 }}>
                  {phase.steps.map(({ n, name, icon: StepIcon }, k) => {
                    const s = spring({ frame: frame - (i === 0 ? phaseAt[0] : phaseAt[i]) - k * 6, fps, config: { damping: 17, stiffness: 160 } });
                    return (
                      <div key={n} style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 20px", borderRadius: 20, background: C.paper, opacity: 0.4 + s * 0.6, transform: `translateX(${(1 - s) * 18}px)` }}>
                        <div style={{ width: 48, height: 48, borderRadius: 24, background: s > 0.5 ? FIRE : C.mist, color: s > 0.5 ? C.white : C.gray, fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                          {n}
                        </div>
                        <span style={{ flex: 1, fontSize: 30, fontWeight: 700, color: C.ink }}>{name}</span>
                        <StepIcon size={30} color={C.purple} strokeWidth={2} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* The three tools around the seven steps. */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 92, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, fontFamily: BRAND_FONT }}>
        <span style={{ fontSize: 30, fontWeight: 300, fontStyle: "italic", color: C.gray, opacity: interpolate(frame, [toolsAt, toolsAt + 12], [0, 1], clamp) }}>Plus</span>
        {TOOLS.map(({ name, icon: ToolIcon }, i) => {
          const t = spring({ frame: frame - toolsAt - 6 - i * 7, fps, config: { damping: 17, stiffness: 160 } });
          return (
            <div key={name} style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 28px", borderRadius: 999, background: C.white, border: `1.5px solid ${C.lavender}`, fontSize: 28, fontWeight: 600, color: C.ink, opacity: t, transform: `translateY(${(1 - t) * 20}px)` }}>
              <ToolIcon size={28} color={C.violet} strokeWidth={2.2} />
              {name}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 120, bottom: 0, height: 6, width: interpolate(frame, [phaseAt[0], toolsAt + 30], [0, 1680], { ...clamp, easing: Easing.inOut(Easing.cubic) }), backgroundImage: FIRE_X }} />
    </PaperBackdrop>
  );
};
