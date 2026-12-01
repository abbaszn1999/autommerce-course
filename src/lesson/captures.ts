import aNew from "../../public/captures/a-new-project/manifest.json";
import a2Upload from "../../public/captures/a2-upload/manifest.json";
import bMatch from "../../public/captures/b-matching/manifest.json";
import c1Finder from "../../public/captures/c1-finder/manifest.json";
import c1bResults from "../../public/captures/c1b-finder-results/manifest.json";
import c2Lens from "../../public/captures/c2-lens/manifest.json";
import c3Enrich from "../../public/captures/c3-enrich/manifest.json";
import c3bPreview from "../../public/captures/c3b-preview/manifest.json";
import c4Categorize from "../../public/captures/c4-categorize/manifest.json";
import c5Tools from "../../public/captures/c5-tools-export/manifest.json";
import c6Html from "../../public/captures/c6-html/manifest.json";
import v1Classify from "../../public/captures/v1-classify/manifest.json";
import v1rRun from "../../public/captures/v1r-run/manifest.json";
import v1bResult from "../../public/captures/v1b-result/manifest.json";
import v2Gallery from "../../public/captures/v2-gallery/manifest.json";
import v2rScrape from "../../public/captures/v2r-scrape/manifest.json";
import v2bGenerate from "../../public/captures/v2b-generate/manifest.json";
import v3Visualizer from "../../public/captures/v3-visualizer/manifest.json";
import v1cReady from "../../public/captures/v1c-ready/manifest.json";
import v2cFix from "../../public/captures/v2c-fix/manifest.json";
import v3bShowcase from "../../public/captures/v3b-showcase/manifest.json";
import g1Discover from "../../public/captures/g1-discover/manifest.json";
import g2Build from "../../public/captures/g2-build/manifest.json";
import g3Optimize from "../../public/captures/g3-optimize/manifest.json";
import g4Tools from "../../public/captures/g4-tools/manifest.json";
import g4bLinks from "../../public/captures/g4b-links/manifest.json";

export type Box = { x: number; y: number; w: number; h: number };
export type Step = { name: string; file: string; boxes: Record<string, Box> };
type Manifest = { stage: string; steps: Array<{ name: string; file: string; boxes: Record<string, Box> }> };

const MANIFESTS: Record<string, Manifest> = {
  a: aNew as unknown as Manifest,
  a2: a2Upload as unknown as Manifest,
  b: bMatch as unknown as Manifest,
  c1: c1Finder as unknown as Manifest,
  c1b: c1bResults as unknown as Manifest,
  c2: c2Lens as unknown as Manifest,
  c3: c3Enrich as unknown as Manifest,
  c3b: c3bPreview as unknown as Manifest,
  c4: c4Categorize as unknown as Manifest,
  c5: c5Tools as unknown as Manifest,
  c6: c6Html as unknown as Manifest,
  v1: v1Classify as unknown as Manifest,
  v1r: v1rRun as unknown as Manifest,
  v1b: v1bResult as unknown as Manifest,
  v2: v2Gallery as unknown as Manifest,
  v2r: v2rScrape as unknown as Manifest,
  v2b: v2bGenerate as unknown as Manifest,
  v3: v3Visualizer as unknown as Manifest,
  v1c: v1cReady as unknown as Manifest,
  v2c: v2cFix as unknown as Manifest,
  v3b: v3bShowcase as unknown as Manifest,
  g1: g1Discover as unknown as Manifest,
  g2: g2Build as unknown as Manifest,
  g3: g3Optimize as unknown as Manifest,
  g4: g4Tools as unknown as Manifest,
  g4b: g4bLinks as unknown as Manifest,
};

/** A captured step by stage key and step name, e.g. step("a", "uploaded"). */
export function step(stage: keyof typeof MANIFESTS | string, name: string): Step {
  const manifest = MANIFESTS[stage];
  const found = manifest?.steps.find((s) => s.name === name);
  if (!found) throw new Error(`Capture step not found: ${stage}/${name}`);
  return found;
}

/** All steps of a stage whose name starts with `prefix`, in capture order. */
export function steps(stage: string, prefix: string): Step[] {
  return (MANIFESTS[stage]?.steps ?? []).filter((s) => s.name.startsWith(prefix));
}

/** Centre of a box. */
export const centre = (box: Box) => ({ x: box.x + box.w / 2, y: box.y + box.h / 2 });
