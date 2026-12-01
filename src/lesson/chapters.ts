import { step, steps, type Box } from "./captures";
import type { Beat, Caption } from "./ScreenPlayer";

export const F = (stage: string, name: string) => step(stage, name).file;
export const B = (stage: string, name: string, key: string): Box => {
  const box = step(stage, name).boxes[key];
  if (!box) throw new Error(`Box not captured: ${stage}/${name}/${key}`);
  return box;
};
export const cap = (kicker: string, title: string, line?: string): Caption => ({ kicker, title, line });
/** A captured box grown by `p` px on every side, so a ring sits just outside the element. */
export const grow = (box: Box, p = 3): Box => ({ x: box.x - p, y: box.y - p, w: box.w + p * 2, h: box.h + p * 2 });

// Areas measured on the 1600×900 captures (see qa/grid.py).
const SIDEBAR_TOP: Box = { x: 182, y: 104, w: 312, h: 420 };
const RAIL_AND_GRID: Box = { x: 0, y: 112, w: 620, h: 320 };
const RAIL = {
  enrich: { x: 8, y: 157, w: 159, h: 39 },
  categorize: { x: 8, y: 200, w: 159, h: 39 },
  finder: { x: 8, y: 243, w: 159, h: 39 },
  lens: { x: 8, y: 286, w: 159, h: 39 },
  tools: { x: 8, y: 343, w: 159, h: 39 },
};
const NAV = {
  products: { x: 8, y: 125, w: 199, h: 32 },
  categories: { x: 8, y: 159, w: 199, h: 32 },
  catalog: { x: 8, y: 193, w: 199, h: 32 },
};
/** Frames `box` together with the app's left navigation, so viewers always see where they are. */
export const nav = (box: Box): Box => ({ x: 0, y: box.y, w: box.x + box.w, h: box.h });
/** A results-grid column, header to last row, and a camera that keeps the whole ring on screen. */
const col = (x: number, w: number): Box => ({ x, y: 143, w, h: 551 });
const colView = (x: number, w: number): Pick<Beat, "focus" | "maxZoom"> => ({
  focus: { x: Math.max(0, x - 240), y: 120, w: Math.min(1600, w + 480), h: 590 },
  maxZoom: 1.3,
});

/** Time-lapse of a real run: the progress screenshots, sped up, with a badge. */
export const timelapse = (stage: string, prefix: string, each: number, badge: string): Beat[] =>
  steps(stage, prefix).map((s) => ({ file: s.file, dur: each, enter: "cut" as const, badge, fixed: true }));

export const typing = (stage: string, names: string[], each: number, focus: Box, maxZoom = 2.2): Beat[] =>
  names.map((name) => ({ file: F(stage, name), dur: each, enter: "cut" as const, focus, maxZoom, fixed: true }));

// ── Getting started: dashboard, then the two optional tabs ─────────────────
const CI = (name: string) => `captures/ci-intro/${name}.png`;

const OVERVIEW: Box = { x: 257, y: 60, w: 843, h: 330 };

export const TOUR: Beat[] = [
  { file: CI("dashboard"), dur: 50, caption: cap("Getting started", "Your Automerce dashboard.", "One catalog, one store and one memory for every agent.") },
  { file: CI("dashboard"), dur: 26, cursor: NAV.products, click: true },
  {
    file: CI("products"),
    dur: 80,
    vo: "products",
    focus: nav(OVERVIEW),
    callout: { box: { x: 257, y: 278, w: 670, h: 64 }, label: "997 products you already sell", side: "bottom" },
    caption: cap("Optional · Products", "Your master catalog.", "Needed to split each supplier sheet into new and existing items."),
  },
  { file: CI("products"), dur: 90, callout: { box: { x: 258, y: 495, w: 1305, h: 374 }, label: "Every new sheet is matched against this", side: "top" } },
  { file: CI("products"), dur: 26, cursor: NAV.categories, click: true },
  {
    file: CI("categories"),
    dur: 60,
    vo: "categories",
    focus: nav(OVERVIEW),
    callout: { box: { x: 257, y: 318, w: 670, h: 66 }, label: "Your 10 collections", side: "bottom" },
    caption: cap("Optional · Categories", "Your store's taxonomy.", "Needed to file products into your own collections."),
  },
  { file: CI("categories"), dur: 60, focus: nav(OVERVIEW), callout: { box: { x: 254, y: 255, w: 584, h: 38 }, label: "Used by Categorize", side: "right" } },
];

// ── Chapter 1: create a project ─────────────────────────────────────────────
const KINDS: Box = { x: 270, y: 370, w: 840, h: 130 };
/** The upload step, scrolled so the whole Supplier File widget and the session name are on screen. */
const UPLOAD: Box = { x: 281, y: 300, w: 813, h: 480 };
const MATCH: Box = { x: 260, y: 330, w: 580, h: 130 };
const SHEETS: Box = { x: 520, y: 80, w: 600, h: 200 };
const DROPZONE = B("a2", "upload-empty", "dropzone");

export const CREATE_PROJECT: Beat[] = [
  {
    file: F("a", "projects"),
    dur: 50,
    vo: "new-project",
    callout: { box: NAV.catalog, label: "You are here: Catalog Intelligence", side: "right" },
    caption: cap("Step 1 · Upload file", "Start a new project.", "A guided workflow in four steps."),
  },
  { file: F("a", "projects"), dur: 30, cursor: B("a", "projects", "newProject"), click: true },
  { file: F("a", "new-empty"), dur: 60, callout: { box: grow(B("a", "new-empty", "stepper"), 1), label: "Upload · Matching · Review · Enrichment", side: "bottom" } },
  {
    file: F("a", "new-empty"),
    dur: 50,
    vo: "mode",
    focus: nav(KINDS),
    callout: { box: grow(B("a", "new-empty", "productKind")), label: "Supplier catalogs", side: "bottom" },
    caption: cap("Choose the mode", "Products or PLP pages?", "Product enrichment for supplier catalogs. PLP enrichment for category pages."),
  },
  { file: F("a", "new-empty"), dur: 50, focus: nav(KINDS), callout: { box: grow(B("a", "new-empty", "plpKind")), label: "Category pages · SEO", side: "bottom" } },
  { file: F("a", "new-empty"), dur: 24, focus: nav(KINDS), cursor: B("a", "new-empty", "productKind"), click: true },
  {
    file: F("a2", "upload-empty"),
    dur: 60,
    vo: "upload",
    focus: nav(UPLOAD),
    cursor: { x: DROPZONE.x + DROPZONE.w / 2, y: DROPZONE.y + 60 },
    callout: { box: grow(DROPZONE), label: "Excel or CSV, as your supplier sent it", side: "top" },
    caption: cap("Upload", "Drop the supplier sheet.", "Excel or CSV, exactly as your supplier sends it."),
  },
  { file: F("a2", "upload-empty"), dur: 20, focus: nav(UPLOAD), cursor: { x: DROPZONE.x + DROPZONE.w / 2, y: DROPZONE.y + 60 }, click: true },
  { file: F("a2", "upload-done"), dur: 40, focus: nav(UPLOAD), callout: { box: grow(B("a2", "upload-done", "dropzone")), label: "Acme Electronics Q4.xlsx", side: "top" } },
  { file: F("a2", "upload-done"), dur: 50, focus: nav(UPLOAD), callout: { box: grow(B("a2", "upload-done", "sessionName")), label: "Named from the file", side: "bottom" } },
  {
    file: F("a", "ready-to-continue"),
    dur: 50,
    vo: "validate",
    focus: nav({ x: 278, y: 100, w: 820, h: 210 }),
    callout: { box: { x: 278, y: 108, w: 819, h: 200 }, label: "Supplier & a note for your team", side: "bottom" },
    caption: cap("Supplier & check", "Add the supplier. Check the sheet.", "Rows, columns and a preview, before matching."),
  },
  { file: F("a", "ready-to-continue"), dur: 50, focus: nav({ x: 276, y: 540, w: 822, h: 300 }), callout: { box: { x: 276, y: 554, w: 822, h: 64 }, label: "10 rows · 6 columns", side: "top" } },
  { file: F("a", "ready-to-continue"), dur: 24, focus: nav({ x: 276, y: 540, w: 822, h: 300 }), cursor: B("a", "ready-to-continue", "continue"), click: true },
  { file: F("b", "rules"), dur: 30, vo: "matching", focus: nav(MATCH), caption: cap("Step 2 · Matching", "Match it to your catalog.", "The supplier's product name, against your catalog's title.") },
  { file: F("b", "supplier-column"), dur: 50, focus: nav(MATCH), cursor: B("b", "supplier-column", "supplierColumn"), click: true, callout: { box: grow(B("b", "supplier-column", "supplierColumn")), label: "Supplier · Product Name", side: "bottom" } },
  { file: F("b", "master-column"), dur: 50, focus: nav(MATCH), cursor: B("b", "master-column", "masterColumn"), click: true, callout: { box: grow(B("b", "master-column", "masterColumn")), label: "Your catalog · Title", side: "bottom" } },
  {
    file: F("b", "master-column"),
    dur: 26,
    vo: "preview",
    cursor: B("b", "master-column", "preview"),
    click: true,
    caption: cap("Preview", "New or existing, sorted.", "Existing items get updated. New items get imported."),
  },
  { file: F("b", "preview"), dur: 70, callout: { box: { x: 1136, y: 484, w: 426, h: 233 }, label: "2 to update · 8 to import", side: "left" } },
  {
    file: F("b", "review-existing"),
    dur: 60,
    vo: "review",
    callout: { box: { x: 257, y: 432, w: 1304, h: 116 }, label: "Every changed field, marked", side: "bottom" },
    caption: cap("Step 3 · Review", "See exactly what changes.", "Nothing is written before you continue."),
  },
  { file: F("b", "review-existing"), dur: 26, cursor: B("b", "review-existing", "continue"), click: true },
  {
    file: F("b", "workspace"),
    dur: 45,
    vo: "split",
    caption: cap("Step 4 · Enrichment tool", "Two sheets: New and Existing.", "The split from your Products tab, enriched separately."),
  },
  { file: F("b", "workspace"), dur: 50, focus: SHEETS, callout: { box: { x: 654, y: 104, w: 180, h: 33 }, label: "Two sheets", side: "bottom" } },
  { file: F("b", "workspace"), dur: 50, focus: SHEETS, callout: { box: grow(B("b", "workspace", "newTab")), label: "New · 8 items to import", side: "bottom" } },
  { file: F("b", "workspace"), dur: 50, focus: SHEETS, callout: { box: grow(B("b", "workspace", "existingTab")), label: "Existing · 2 items to update", side: "bottom" } },
  { file: F("b", "workspace"), dur: 26, vo: "tools", focus: RAIL_AND_GRID, maxZoom: 2, cursor: RAIL.enrich, callout: { box: RAIL.enrich, label: "Enrichment · write any column", side: "right" }, caption: cap("Five tools", "One sheet. Five tools.", "Everything happens right next to your data.") },
  { file: F("b", "workspace"), dur: 26, focus: RAIL_AND_GRID, maxZoom: 2, cursor: RAIL.categorize, callout: { box: RAIL.categorize, label: "Categorize · your collections", side: "right" } },
  { file: F("b", "workspace"), dur: 26, focus: RAIL_AND_GRID, maxZoom: 2, cursor: RAIL.finder, callout: { box: RAIL.finder, label: "Source / Image Finder · pages & photos", side: "right" } },
  { file: F("b", "workspace"), dur: 26, focus: RAIL_AND_GRID, maxZoom: 2, cursor: RAIL.lens, callout: { box: RAIL.lens, label: "Lens Source Checker · search by image", side: "right" } },
  { file: F("b", "workspace"), dur: 26, focus: RAIL_AND_GRID, maxZoom: 2, cursor: RAIL.tools, callout: { box: RAIL.tools, label: "Sheet Tools · bulk edits", side: "right" } },
];

// ── Chapter 2: Enrichment ───────────────────────────────────────────────────
const TOGGLES = ["on-title-tag", "on-product-description", "on-product-specifications", "on-faq-section"];
const OUTPUT_COLS: Box = { x: 188, y: 262, w: 306, h: 220 };
const NEW_TOGGLE: Box = { x: 361, y: 278, w: 51, h: 19 };
const EXISTING_TOGGLE: Box = { x: 412, y: 278, w: 65, h: 19 };
const ADD_CUSTOM: Box = { x: 215, y: 554, w: 265, h: 34 };
const ADD_FOCUS: Box = { x: 186, y: 470, w: 310, h: 200 };
const SOURCES_FOCUS: Box = { x: 186, y: 400, w: 310, h: 230 };

export const ENRICHMENT: Beat[] = [
  {
    file: F("c3", "enrich-open"),
    dur: 45,
    vo: "presets",
    caption: cap("Presets", "Set it up once.", "Save your columns and instructions, and load them for the next supplier sheet."),
  },
  { file: F("c3", "enrich-open"), dur: 70, focus: SIDEBAR_TOP, maxZoom: 1.9, callout: { box: { x: 190, y: 204, w: 292, h: 34 }, label: "Saved settings (presets)", side: "bottom" } },
  { file: F("c3", "enrich-open"), dur: 70, focus: SIDEBAR_TOP, maxZoom: 1.9, cursor: { x: 459, y: 221 }, callout: { box: { x: 438, y: 204, w: 44, h: 34 }, label: "Save as a preset", side: "bottom" } },
  {
    file: F("c3", "enrich-open"),
    dur: 92,
    vo: "columns",
    focus: OUTPUT_COLS,
    maxZoom: 2.2,
    callout: { box: { x: 214, y: 306, w: 268, h: 148 }, label: "Switch on what you need", side: "right" },
    caption: cap("AI output columns", "Ask for any column.", "Switch on the columns you need."),
  },
  ...TOGGLES.map((_, i): Beat => ({
    file: i === 0 ? F("c3", "enrich-open") : F("c3", TOGGLES[i - 1]),
    dur: 26,
    focus: OUTPUT_COLS,
    maxZoom: 2.2,
    cursor: B("c3", TOGGLES[i], "toggle"),
    click: true,
    enter: "cut",
  })),
  { file: F("c3", "on-faq-section"), dur: 40, focus: OUTPUT_COLS, maxZoom: 2.2, callout: { box: { x: 214, y: 306, w: 268, h: 148 }, label: "Four columns on", side: "right" } },
  {
    file: F("c3", "description-settings"),
    dur: 46,
    vo: "instruct",
    focus: { x: 186, y: 300, w: 310, h: 200 },
    maxZoom: 2.2,
    callout: { box: grow(B("c3", "description-settings", "row"), 2), label: "Each column, its own brief", side: "right" },
    caption: cap("Custom instructions", "Instruct every column.", "Layout, format, tone of voice, what to include or avoid."),
  },
  ...typing("c3", ["description-typing-1", "description-typing-2", "description-typing-3"], 30, B("c3", "description-typing-3", "dialog"), 1.75),
  { file: F("c3", "description-typing-3"), dur: 60, focus: B("c3", "description-typing-3", "dialog"), maxZoom: 1.75 },
  { file: F("c3", "description-instructed"), dur: 30, focus: { x: 186, y: 300, w: 310, h: 200 }, maxZoom: 2.2 },
  {
    file: F("c3", "description-instructed"),
    dur: 60,
    vo: "custom",
    focus: ADD_FOCUS,
    maxZoom: 2.2,
    cursor: ADD_CUSTOM,
    callout: { box: ADD_CUSTOM, label: "Any column you can imagine", side: "right" },
    caption: cap("Custom columns", "Add any column you can imagine.", "Name it, instruct it, and it's done for every product."),
  },
  { file: F("c3", "description-instructed"), dur: 20, focus: ADD_FOCUS, maxZoom: 2.2, cursor: ADD_CUSTOM, click: true },
  ...typing("c3", ["custom-name-4", "custom-name-9", "custom-name-14", "custom-name-18"], 12, { x: 186, y: 440, w: 310, h: 160 }, 2.2),
  { file: F("c3", "custom-added"), dur: 40, focus: { x: 186, y: 420, w: 310, h: 230 }, maxZoom: 2.2, callout: { box: grow(B("c3", "custom-added", "row"), 2), label: "Name it: Key Selling Points", side: "right" } },
  ...typing("c3", ["custom-typing-1", "custom-typing-2", "custom-typing-3"], 26, B("c3", "custom-typing-3", "dialog"), 1.75),
  { file: F("c3", "custom-typing-3"), dur: 40, focus: B("c3", "custom-typing-3", "dialog"), maxZoom: 1.75 },
  { file: F("c3", "custom-instructed"), dur: 40, focus: { x: 186, y: 420, w: 310, h: 240 }, maxZoom: 2.2, callout: { box: grow(B("c3", "custom-instructed", "row"), 2), label: "Instructed. Done.", side: "right" } },
  {
    file: F("c3", "on-faq-section"),
    dur: 70,
    vo: "new-existing",
    focus: SIDEBAR_TOP,
    maxZoom: 1.9,
    callout: { box: grow(NEW_TOGGLE, 3), label: "New: adds new columns", side: "bottom" },
    caption: cap("New vs Existing", "Create new, or upgrade what you have.", "New adds columns. Existing rewrites the columns you already have."),
  },
  { file: F("c3", "on-faq-section"), dur: 24, focus: SIDEBAR_TOP, maxZoom: 1.9, cursor: EXISTING_TOGGLE, click: true },
  { file: F("c3", "existing-view"), dur: 60, focus: { x: 186, y: 250, w: 310, h: 350 }, maxZoom: 2, callout: { box: grow(EXISTING_TOGGLE, 3), label: "Existing: improves current columns", side: "bottom" } },
  { file: F("c3", "existing-view"), dur: 80, focus: { x: 186, y: 250, w: 310, h: 350 }, maxZoom: 2, callout: { box: { x: 214, y: 378, w: 270, h: 208 }, label: "Your current columns", side: "right" } },
  { file: F("c3", "existing-view"), dur: 24, focus: { x: 186, y: 250, w: 310, h: 350 }, maxZoom: 2, cursor: NEW_TOGGLE, click: true },
  {
    file: F("c3", "enrich-sources"),
    dur: 80,
    vo: "sources",
    focus: SOURCES_FOCUS,
    maxZoom: 2.2,
    callout: { box: { x: 213, y: 421, w: 269, h: 192 }, label: "The columns in your sheet", side: "right" },
    caption: cap("Source columns", "Pick from your own columns.", "The ones that identify each product: name, brand, model."),
  },
  { file: F("c3", "enrich-sources"), dur: 90, focus: SOURCES_FOCUS, maxZoom: 2.2, callout: { box: { x: 213, y: 452, w: 269, h: 96 }, label: "Product identifiers", side: "right" } },
  {
    file: F("c3", "settings-open"),
    dur: 70,
    vo: "settings",
    focus: { x: 186, y: 540, w: 310, h: 200 },
    maxZoom: 2.2,
    callout: { box: { x: 196, y: 580, w: 287, h: 130 }, label: "Language · one brief for all", side: "right" },
    caption: cap("Settings", "Any language. One house style.", "A column's own instruction always wins."),
  },
  { file: F("c3", "enrich-ready"), dur: 30, vo: "run", cursor: B("c3", "enrich-ready", "header"), click: true, caption: cap("Run", "Select the rows. Enrich.", "Each row saves the moment it's done.") },
  { file: F("c3", "enrich-ready"), dur: 26, cursor: B("c3", "enrich-ready", "run"), click: true },
  ...timelapse("c3", "enrich-progress", 7, "Real run · 2 min, sped up"),
  { file: F("c3", "enrich-done"), dur: 20, fixed: true },
  { file: F("c3", "enrich-scroll-600"), dur: 60, vo: "results", sfx: "ding", caption: cap("Done", "Every row. Every column.", "From messy supplier codes to publish-ready data.") },
  { file: F("c3", "enrich-scroll-600"), dur: 80, ...colView(530, 922), callout: { box: col(530, 922), label: "Title tag · Description · Specs · FAQ", side: "top" } },
  {
    file: F("c3", "enrich-results-end"),
    dur: 90,
    vo: "custom-result",
    ...colView(1410, 180),
    callout: { box: col(1410, 180), label: "Your custom column", side: "left" },
    caption: cap("Custom column", "Key Selling Points, done.", "Written for every product, exactly as instructed."),
  },
  { file: F("c3b", "preview-top"), dur: 60, vo: "row", caption: cap("Row preview", "One product, fully enriched.", "Supplier data on top, every new column below.") },
  { file: F("c3b", "preview-scroll-2"), dur: 44 },
  { file: F("c3b", "preview-scroll-4"), dur: 44 },
  // An instruction can set the layout too: specifications as an HTML table, then the previewer.
  {
    file: F("c6", "specs-settings"),
    dur: 60,
    vo: "html-instruct",
    focus: { x: 186, y: 330, w: 310, h: 220 },
    maxZoom: 2.2,
    callout: { box: grow(B("c6", "specs-settings", "row"), 2), label: "Instruct the layout too", side: "right" },
    caption: cap("HTML layout", "Ask for HTML. Get HTML.", "A specifications table, ready for your CMS."),
  },
  ...typing("c6", ["specs-typing-2", "specs-typing-3"], 30, B("c6", "specs-typing-3", "dialog"), 1.75),
  { file: F("c6", "specs-typing-3"), dur: 50, focus: B("c6", "specs-typing-3", "dialog"), maxZoom: 1.75 },
  { file: F("c6", "specs-instructed"), dur: 30, focus: { x: 186, y: 330, w: 310, h: 220 }, maxZoom: 2.2 },
  { file: F("c6", "specs-ready"), dur: 26, cursor: B("c6", "specs-ready", "run"), click: true },
  ...timelapse("c6", "specs-progress", 5, "Real run · 87 s"),
  {
    file: F("c6", "specs-results"),
    dur: 60,
    vo: "html-preview",
    ...colView(1043, 200),
    callout: { box: col(1043, 200), label: "HTML badge on every row", side: "left" },
    caption: cap("HTML previewer", "See it as your store will.", "Preview, HTML code, or both side by side."),
  },
  { file: F("c6", "specs-results"), dur: 22, ...colView(1043, 200), cursor: B("c6", "specs-results", "htmlBadge"), click: true },
  { file: F("c6", "specs-preview"), dur: 90, focus: B("c6", "specs-preview", "dialog") },
  { file: F("c6", "specs-preview"), dur: 22, focus: B("c6", "specs-preview", "dialog"), cursor: B("c6", "specs-preview", "codeTab"), click: true },
  { file: F("c6", "specs-code"), dur: 60, focus: B("c6", "specs-code", "dialog") },
  {
    file: F("c6", "specs-results"),
    dur: 26,
    vo: "faq-popup",
    ...colView(1043, 200),
    cursor: B("c6", "specs-results", "faqCell"),
    click: true,
    caption: cap("FAQ", "Questions and answers, ready.", "Clean pairs for your product page."),
  },
  { file: F("c6", "faq-popup"), dur: 80, focus: B("c6", "faq-popup", "dialog") },
];

// ── Chapter 3: Categorize ───────────────────────────────────────────────────
const CAT_FOCUS: Box = { x: 186, y: 230, w: 310, h: 340 };

export const CATEGORIZE: Beat[] = [
  {
    file: F("c4", "categorize-open"),
    dur: 70,
    vo: "categorize",
    focus: CAT_FOCUS,
    maxZoom: 1.9,
    callout: { box: { x: 191, y: 299, w: 290, h: 72 }, label: "Use my store categories", side: "right" },
    caption: cap("Categorize", "Into your own collections.", "From your Categories tab, or AI-suggested."),
  },
  { file: F("c4", "max-two"), dur: 60, focus: CAT_FOCUS, maxZoom: 1.9, cursor: B("c4", "max-two", "slider"), click: true, callout: { box: { x: 190, y: 500, w: 292, h: 62 }, label: "Max 2 per product", side: "right" } },
  { file: F("c4", "instruction"), dur: 46, vo: "categorize-run", focus: B("c4", "instruction", "dialog"), maxZoom: 1.75, caption: cap("Instruct & run", "Your rules, your sources.", "Including the description we just wrote.") },
  { file: F("c4", "categorize-sources"), dur: 46, focus: { x: 186, y: 520, w: 310, h: 240 }, maxZoom: 2.1, callout: { box: grow(B("c4", "categorize-sources", "description")), label: "The new description", side: "right" } },
  { file: F("c4", "categorize-ready"), dur: 26, cursor: B("c4", "categorize-ready", "run"), click: true },
  ...timelapse("c4", "categorize-progress", 10, "Real run · 20 s"),
  { file: F("c4", "categorize-results"), dur: 60, vo: "categorize-results", sfx: "ding", caption: cap("Result", "Filed where they belong.", "Every product in your store's own collections.") },
  { file: F("c4", "categorize-results"), dur: 80, ...colView(592, 200), callout: { box: col(592, 200), label: "Your collections", side: "right" } },
];

// ── Chapter 4: Source / Image Finder ────────────────────────────────────────
export const FINDER: Beat[] = [
  { file: F("c1", "finder-open"), dur: 70, vo: "finder", focus: { x: 186, y: 104, w: 310, h: 320 }, maxZoom: 1.9, caption: cap("Source / Image Finder", "Weak supplier data? Fix it.", "No images, no sources, unknown brands.") },
  {
    file: F("c1", "finder-open"),
    dur: 26,
    vo: "finder-sources",
    focus: { x: 186, y: 104, w: 310, h: 320 },
    maxZoom: 1.9,
    cursor: B("c1", "finder-open", "sourceUrlsToggle"),
    click: true,
    caption: cap("Source URLs", "Pages that sell this exact item.", "Brand sites, retailers and suppliers."),
  },
  { file: F("c1", "source-urls-on"), dur: 56, focus: { x: 186, y: 230, w: 310, h: 300 }, maxZoom: 2, callout: { box: grow(B("c1", "source-urls-on", "card"), 1), label: "Source URLs on", side: "right" } },
  { file: F("c1", "source-columns"), dur: 56, focus: { x: 186, y: 630, w: 310, h: 180 }, maxZoom: 2.1, callout: { box: { x: 212, y: 687, w: 271, h: 99 }, label: "Name · Brand · Model", side: "right" } },
  { file: F("c1", "rows-selected"), dur: 24, cursor: B("c1", "rows-selected", "header"), click: true },
  { file: F("c1", "rows-selected"), dur: 24, cursor: B("c1", "rows-selected", "run"), click: true },
  ...timelapse("c1", "sources-progress", 6, "Real run · 64 s"),
  {
    file: F("c1", "images-on"),
    dur: 50,
    vo: "finder-images",
    focus: { x: 186, y: 420, w: 310, h: 460 },
    maxZoom: 1.9,
    callout: { box: grow(B("c1", "images-on", "card"), 1), label: "Images on", side: "right" },
    caption: cap("Images", "Sources first, then images.", "Tick Source URLs as a source: those pages are opened first."),
  },
  { file: F("c1", "images-sources"), dur: 80, focus: { x: 186, y: 600, w: 310, h: 200 }, maxZoom: 2.1, callout: { box: grow(B("c1", "images-sources", "sourceUrls")), label: "The pages it just found", side: "right" } },
  { file: F("c1", "images-ready"), dur: 26, cursor: B("c1", "images-ready", "run"), click: true },
  ...timelapse("c1", "images-progress", 5, "Real run · 3 min, sped up"),
  { file: F("c1b", "finder-columns"), dur: 60, vo: "finder-results", sfx: "ding", caption: cap("Result", "New columns in your sheet.", "Source URLs, Image URLs and Image sources.") },
  { file: F("c1b", "finder-columns"), dur: 80, ...colView(1208, 202), callout: { box: col(1208, 202), label: "Real product photos", side: "left" } },
];

// ── Chapter 5: Lens Source Checker ──────────────────────────────────────────
export const LENS: Beat[] = [
  {
    file: F("c2", "lens-open"),
    dur: 70,
    vo: "lens",
    focus: { x: 186, y: 104, w: 310, h: 420 },
    maxZoom: 1.9,
    callout: { box: grow(B("c2", "lens-open", "matches")), label: "Exact matches", side: "right" },
    caption: cap("Lens Source Checker", "Search by image.", "Google Lens exact-match search."),
  },
  {
    file: F("c2", "lens-picture-column"),
    dur: 60,
    vo: "lens-run",
    focus: { x: 186, y: 560, w: 310, h: 170 },
    maxZoom: 2.1,
    cursor: B("c2", "lens-picture-column", "imageUrls"),
    click: true,
    callout: { box: grow(B("c2", "lens-picture-column", "imageUrls")), label: "The picture column", side: "right" },
    caption: cap("Run it", "Pick the picture column.", "Then select the rows and run."),
  },
  { file: F("c2", "lens-ready"), dur: 24, cursor: B("c2", "lens-ready", "header"), click: true },
  { file: F("c2", "lens-ready"), dur: 24, cursor: B("c2", "lens-ready", "run"), click: true },
  ...timelapse("c2", "lens-progress", 8, "Real run · 40 s"),
  { file: F("c2", "lens-results"), dur: 50, sfx: "ding", caption: cap("Result", "Matches, in a new column.", "Lens founds: the pages that show the very same item.") },
  { file: F("c2", "lens-results"), dur: 80, ...colView(1410, 180), callout: { box: col(1410, 180), label: "Lens founds", side: "left" } },
];

// ── Pro tip on the real screen (music only, after the narrated diagram) ─────
export const PROTIP_SCREEN: Beat[] = [
  {
    file: F("c3", "enrich-sources"),
    dur: 110,
    focus: { x: 186, y: 560, w: 310, h: 250 },
    maxZoom: 2.1,
    callout: { box: { x: 212, y: 617, w: 271, h: 154 }, label: "Tick what the finders found", side: "right" },
    caption: cap("Pro tip", "Feed enrichment the evidence.", "Source URLs, Image URLs and Lens founds, next to your identifiers."),
  },
];

// ── Chapter 6: Sheet Tools + Export ─────────────────────────────────────────
export const SHEET_TOOLS: Beat[] = [
  { file: F("c5", "tools-open"), dur: 40, vo: "tools-math", focus: SIDEBAR_TOP, maxZoom: 1.9, caption: cap("Sheet Tools", "Bulk edits in one click.", "Math, text, generate, clean, copy & fill.") },
  { file: F("c5", "column-picked"), dur: 40, focus: SIDEBAR_TOP, maxZoom: 1.9, cursor: B("c5", "column-picked", "column"), click: true, callout: { box: grow(B("c5", "column-picked", "column")), label: "Cost Price", side: "bottom" } },
  { file: F("c5", "markup-preview"), dur: 80, focus: { x: 186, y: 280, w: 310, h: 340 }, maxZoom: 2.1, callout: { box: { x: 219, y: 503, w: 254, h: 104 }, label: "+35% · live preview", side: "right" } },
  { file: F("c5", "markup-preview"), dur: 24, cursor: B("c5", "markup-preview", "apply"), click: true },
  { file: F("c5", "markup-applied"), dur: 60, ...colView(1250, 162), callout: { box: col(1250, 162), label: "Retail prices", side: "left" } },
  {
    ...typing("c5", ["ai-typing-18"], 16, { x: 186, y: 690, w: 310, h: 140 }, 2.2)[0],
    vo: "tools-ai",
    caption: cap("AI functions", "Describe it. It's done.", "“Create a URL handle from the Title tag.”"),
  },
  ...typing("c5", ["ai-typing-40", "ai-typing-74"], 16, { x: 186, y: 690, w: 310, h: 140 }, 2.2),
  { file: F("c5", "ai-applied"), dur: 30 },
  { file: F("c5", "tools-results"), dur: 70, ...colView(1124, 159), callout: { box: col(1124, 159), label: "New URL Handle column", side: "left" } },
  { file: F("c5", "export-button"), dur: 36, vo: "export", cursor: B("c5", "export-button", "exportButton"), click: true, caption: cap("Export", "Ready for your store.", "Selected rows, the New sheet, or the whole file.") },
  { file: F("c5", "export-dialog"), dur: 70, focus: B("c5", "export-dialog", "dialog"), maxZoom: 1.6 },
];
