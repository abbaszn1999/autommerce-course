import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Link2, ScanSearch, Shirt, Images, Sparkles } from "lucide-react";
import { BRAND_FONT } from "../../brand/fonts";
import { C, FIRE, FIRE_X } from "../../brand/tokens";
import { PaperBackdrop } from "../../components/Backdrop";
import { Kicker, RiseWords } from "../../components/Type";

const useIn = (at: number, stiffness = 130) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping: 17, stiffness } });
};

const Title: React.FC<{ kicker: string; title: string; fire?: string[] }> = ({ kicker, title, fire }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Kicker text={kicker} frame={frame - 2} />
      <div style={{ marginTop: 26 }}>
        <RiseWords text={title} frame={frame - 6} size={76} weight={800} fire={fire} letterSpacing={-2.4} />
      </div>
    </>
  );
};

/** A flowing connector drawn between two points, growing with `p`. */
const Wire: React.FC<{ x1: number; y1: number; x2: number; y2: number; p: number }> = ({ x1, y1, x2, y2, p }) => {
  const mx = (x1 + x2) / 2;
  const d = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
  return (
    <path d={d} fill="none" stroke="url(#fire)" strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
  );
};

const FireDefs = () => (
  <defs>
    <linearGradient id="fire" x1="0" x2="1">
      <stop offset="0%" stopColor={C.orange} />
      <stop offset="100%" stopColor={C.red} />
    </linearGradient>
  </defs>
);

/** Parent vs variant: one product card, its three size rows sharing one Handle (the Northline demo sheet). */
export const ParentVariantSlide: React.FC<{ parentAt: number; variantsAt: number; handleAt: number }> = ({ parentAt, variantsAt, handleAt }) => {
  const parent = useIn(parentAt);
  const handle = useIn(handleAt, 90);
  const rows = [
    { sku: "NL-TEE01-WHI-S", size: "S" },
    { sku: "NL-TEE01-WHI-M", size: "M" },
    { sku: "NL-TEE01-WHI-L", size: "L" },
  ];
  const rowIns = rows.map((_, i) => useIn(variantsAt + i * 6));
  const rowY = (i: number) => 470 + i * 150;
  return (
    <PaperBackdrop ringOpacity={0.5}>
      <AbsoluteFill style={{ padding: "110px 130px", fontFamily: BRAND_FONT }}>
        <Title kicker="Parent and variant products" title="One product, many versions" fire={["versions"]} />
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <FireDefs />
        {rows.map((_, i) => (
          <Wire key={i} x1={760} y1={600} x2={1040} y2={rowY(i) + 55} p={Math.min(rowIns[i], handle)} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 130,
          top: 420,
          width: 600,
          padding: 36,
          borderRadius: 30,
          background: C.white,
          boxShadow: "0 24px 60px rgba(40,10,80,0.14), 0 0 0 1px rgba(64,0,149,0.07)",
          fontFamily: BRAND_FONT,
          opacity: parent,
          transform: `translateY(${(1 - parent) * 50}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ width: 96, height: 96, borderRadius: 26, backgroundImage: FIRE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shirt size={50} color="#fff" strokeWidth={1.8} />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: C.purple }}>Parent product</div>
            <div style={{ marginTop: 6, fontSize: 36, fontWeight: 800, color: C.ink, letterSpacing: -0.8 }}>Organic Cotton Crew Tee</div>
          </div>
        </div>
        <div style={{ marginTop: 26, fontSize: 22, color: C.gray }}>
          Handle <span style={{ fontWeight: 700, color: C.ink, background: `${C.orange}22`, padding: "3px 10px", borderRadius: 8, opacity: 0.4 + handle * 0.6 }}>organic-cotton-crew-tee</span>
        </div>
      </div>
      {rows.map((row, i) => (
        <div
          key={row.sku}
          style={{
            position: "absolute",
            left: 1040,
            top: rowY(i),
            width: 750,
            height: 110,
            padding: "0 30px",
            borderRadius: 24,
            background: C.white,
            boxShadow: "0 16px 40px rgba(40,10,80,0.1), 0 0 0 1px rgba(64,0,149,0.07)",
            display: "flex",
            alignItems: "center",
            gap: 24,
            fontFamily: BRAND_FONT,
            opacity: rowIns[i],
            transform: `translateX(${(1 - rowIns[i]) * 60}px)`,
          }}
        >
          <div style={{ width: 58, height: 58, borderRadius: 16, background: C.violet, color: C.white, fontSize: 28, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {row.size}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, letterSpacing: 2.5, textTransform: "uppercase", color: C.purple }}>Variant</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: C.ink }}>{row.sku}</div>
          </div>
          <div style={{ fontSize: 19, color: C.gray, opacity: handle }}>organic-cotton-crew-tee</div>
        </div>
      ))}
    </PaperBackdrop>
  );
};

/** The accuracy loop: what the finders found flows back into Enrichment as source columns. */
export const AccuracyLoopSlide: React.FC<{ chipsAt: number[]; engineAt: number; resultAt: number }> = ({ chipsAt, engineAt, resultAt }) => {
  const frame = useCurrentFrame();
  const chips = [
    { icon: Link2, text: "Source URLs" },
    { icon: ScanSearch, text: "Lens founds" },
    { icon: Images, text: "Image URLs" },
  ];
  const ins = chips.map((_, i) => useIn(chipsAt[i] ?? 0));
  const engine = useIn(engineAt);
  const result = interpolate(frame - resultAt, [0, 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const chipY = (i: number) => 440 + i * 150;
  return (
    <PaperBackdrop ringOpacity={0.5}>
      <AbsoluteFill style={{ padding: "110px 130px", fontFamily: BRAND_FONT }}>
        <Title kicker="Pro tip · the accuracy loop" title="Feed what you found back in" fire={["back", "in"]} />
      </AbsoluteFill>
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <FireDefs />
        {chips.map((_, i) => (
          <Wire key={i} x1={640} y1={chipY(i) + 50} x2={1010} y2={590} p={Math.min(ins[i], engine)} />
        ))}
      </svg>
      {chips.map((chip, i) => {
        const Icon = chip.icon;
        return (
          <div
            key={chip.text}
            style={{
              position: "absolute",
              left: 130,
              top: chipY(i),
              width: 510,
              height: 100,
              borderRadius: 24,
              background: C.white,
              boxShadow: "0 16px 40px rgba(40,10,80,0.1), 0 0 0 1px rgba(64,0,149,0.07)",
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "0 28px",
              fontFamily: BRAND_FONT,
              opacity: ins[i],
              transform: `translateX(${(1 - ins[i]) * -60}px)`,
            }}
          >
            <div style={{ width: 56, height: 56, borderRadius: 16, background: C.violet, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={30} color="#fff" strokeWidth={2} />
            </div>
            <div style={{ fontSize: 32, fontWeight: 700, color: C.ink }}>{chip.text}</div>
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: 1010,
          top: 470,
          width: 780,
          padding: "36px 40px",
          borderRadius: 32,
          backgroundImage: FIRE,
          color: C.white,
          fontFamily: BRAND_FONT,
          boxShadow: `0 30px 70px ${C.red}55`,
          opacity: engine,
          transform: `scale(${0.92 + engine * 0.08})`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Sparkles size={44} color="#fff" strokeWidth={2} />
          <div style={{ fontSize: 44, fontWeight: 800, letterSpacing: -1 }}>Enrichment</div>
        </div>
        <div style={{ marginTop: 14, fontSize: 26, fontWeight: 400, opacity: 0.92 }}>with the found columns ticked as source columns</div>
      </div>
      <div style={{ position: "absolute", left: 1010, top: 720, display: "flex", alignItems: "center", gap: 14, opacity: result, fontFamily: BRAND_FONT }}>
        <div style={{ width: 36 * result, height: 5, borderRadius: 3, backgroundImage: FIRE_X }} />
        <span style={{ fontSize: 30, fontWeight: 500, fontStyle: "italic", color: C.purple }}>The exact model. Its real specifications.</span>
      </div>
    </PaperBackdrop>
  );
};
