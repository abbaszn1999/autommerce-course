import type { Box } from "./captures";
import { B, cap, F, grow } from "./chapters";
import type { Beat, LessonInfo } from "./ScreenPlayer";

export const LESSON03: LessonInfo = {
  number: "03",
  title: "Growth Engine",
  chapters: ["Discover", "Build collections", "Rank & authority", "Keep growing"],
};

// Areas measured on the 1600×900 captures (see qa/grid.py).
const GE_NAV: Box = { x: 8, y: 296, w: 199, h: 187 };
const NAV_VIEW: Box = { x: 0, y: 200, w: 640, h: 380 };
const PROJECTS_VIEW: Box = { x: 1040, y: 56, w: 560, h: 420 };
/** Stage tabs while the research chat is open (brief view). */
const BRIEF_TAB = {
  niches: { x: 737, y: 65, w: 71, h: 28 },
  catalog: { x: 814, y: 65, w: 76, h: 28 },
  seeds: { x: 897, y: 65, w: 96, h: 28 },
};
/** Stage tabs in the full workspace (tabs 4-7). */
const DEEP_TAB = {
  collections: { x: 443, y: 71, w: 96, h: 28 },
  strategy: { x: 632, y: 71, w: 128, h: 28 },
};
const PROJECTS_NICHES_TAB: Box = { x: 642, y: 67, w: 69, h: 24 };
const STEPPER_BRIEF: Box = { x: 737, y: 63, w: 655, h: 32 };
const RIGHT_PANE: Box = { x: 730, y: 110, w: 800, h: 560 };
const CHAT: Box = { x: 9, y: 59, w: 713, h: 826 };

const NICHE_HEAD: Box = { x: 745, y: 192, w: 762, h: 49 };
const CATALOG_ROWS: Box = { x: 745, y: 241, w: 762, h: 420 };
const CATALOG_SUMMARY: Box = { x: 747, y: 693, w: 760, h: 175 };
const TIP: Box = { x: 950, y: 122, w: 167, h: 25 };

const SEED_FAMILY: Box = { x: 746, y: 256, w: 781, h: 53 };
const SEED_ROWS: Box = { x: 746, y: 312, w: 781, h: 236 };
const MARKET: Box = { x: 745, y: 123, w: 762, h: 36 };
const SEEDS_TOP: Box = { x: 730, y: 110, w: 800, h: 110 };
const SELECTED_SEEDS: Box = { x: 746, y: 425, w: 781, h: 76 };
const SEED_METRICS_HEAD: Box = { x: 1172, y: 220, w: 336, h: 27 };
const SEED_METRICS_ROW: Box = { x: 1172, y: 431, w: 336, h: 27 };
const SEED_FAMILY_TOTAL: Box = { x: 1172, y: 383, w: 336, h: 28 };
const SEEDS_RIGHT: Box = { x: 950, y: 200, w: 580, h: 300 };
const SEED_SAMPLE: Box = { x: 746, y: 463, w: 781, h: 110 };
const SEED_TOTALS: Box = { x: 745, y: 686, w: 762, h: 185 };
const SEED_PRICE: Box = { x: 1314, y: 736, w: 175, h: 50 };

const EXTRACT_TOP: Box = { x: 0, y: 120, w: 1600, h: 640 };
const VOL_KD_COL: Box = { x: 939, y: 297, w: 119, h: 490 };
const CLASS_COL: Box = { x: 1058, y: 297, w: 448, h: 490 };
const EXTRACT_FILTERS: Box = { x: 30, y: 211, w: 1477, h: 67 };
const EXCLUDED_ROW: Box = { x: 31, y: 337, w: 1475, h: 38 };

const TITLE_COL: Box = { x: 87, y: 253, w: 787, h: 510 };
const MATCHED_COL: Box = { x: 1114, y: 253, w: 160, h: 510 };
const DUP_COL: Box = { x: 1274, y: 253, w: 120, h: 510 };
const STATUS_COL: Box = { x: 1394, y: 253, w: 112, h: 510 };
const CHECKED_ROWS: Box = { x: 31, y: 293, w: 56, h: 335 };
const SECOND_MATCHED: Box = { x: 1143, y: 379, w: 102, h: 28 };
const MATCH_SCORE: Box = { x: 966, y: 200, w: 66, h: 22 };
const MATCH_REASON: Box = { x: 648, y: 238, w: 381, h: 28 };
const MATCHED_TOP: Box = { x: 544, y: 60, w: 512, h: 330 };

const PROPOSAL_STATS: Box = { x: 441, y: 202, w: 717, h: 108 };
const PROPOSAL_COST: Box = { x: 441, y: 330, w: 717, h: 80 };
const PROPOSAL_ECON: Box = { x: 441, y: 277, w: 717, h: 166 };
const PROPOSAL_SCENARIOS: Box = { x: 441, y: 497, w: 717, h: 256 };
const PROPOSAL_LINE: Box = { x: 441, y: 769, w: 717, h: 41 };

const CONTENT_COLS: Box = { x: 593, y: 187, w: 913, h: 265 };
const ONPAGE_VIEW: Box = { x: 0, y: 110, w: 1600, h: 420 };
const LINK_LIST: Box = { x: 600, y: 278, w: 400, h: 384 };
const PREVIEW_FAQ: Box = { x: 1042, y: 372, w: 541, h: 320 };
const PREVIEW_TITLE: Box = { x: 1042, y: 180, w: 541, h: 106 };
const PREVIEW_RELATED: Box = { x: 1042, y: 297, w: 541, h: 286 };
const PREVIEW_SNIPPET: Box = { x: 1042, y: 609, w: 541, h: 266 };

const STRATEGY_INFO_COL: Box = { x: 680, y: 231, w: 372, h: 420 };
const STRATEGY_METRICS: Box = { x: 1052, y: 231, w: 454, h: 420 };
const STRATEGY_FIRST_TITLE: Box = { x: 87, y: 280, w: 300, h: 30 };
const LINKS_OUT: Box = { x: 30, y: 320, w: 1477, h: 59 };
const ARTICLE_SEO: Box = { x: 20, y: 156, w: 759, h: 169 };
const ARTICLE_IMAGE: Box = { x: 20, y: 437, w: 759, h: 406 };
const ARTICLE_LINK: Box = { x: 275, y: 725, w: 131, h: 21 };
const ARTICLE_SCHEDULED: Box = { x: 18, y: 858, w: 196, h: 24 };
const DRAWER: Box = { x: 0, y: 0, w: 800, h: 900 };

const CUSTOMIZE_VIEW: Box = { x: 240, y: 280, w: 1340, h: 620 };
const FAQ_TEMPLATES: Box = { x: 258, y: 363, w: 336, h: 391 };
const TPL = {
  cards: { x: 273, y: 487, w: 306, h: 57 },
  accent: { x: 273, y: 619, w: 306, h: 57 },
};
const LINKS_WIDGET: Box = { x: 639, y: 445, w: 897, h: 227 };
const LINKS_VIEW: Box = { x: 240, y: 140, w: 1340, h: 560 };

const SYNC_RULE: Box = { x: 256, y: 489, w: 1304, h: 113 };
const SYNC_MODE: Box = { x: 1284, y: 507, w: 230, h: 28 };
const SYNC_WATCH: Box = { x: 569, y: 298, w: 462, h: 218 };
const SYNC_PROJECT: Box = { x: 569, y: 530, w: 462, h: 111 };
const SYNC_SCHEDULE: Box = { x: 569, y: 659, w: 462, h: 52 };
const WALLET_BALANCE: Box = { x: 358, y: 286, w: 353, h: 250 };

// ── Chapter 1: Discover what to dominate (Niches, Catalog, Seed terms) ──────
export const DISCOVER: Beat[] = [
  {
    file: F("g1", "nav"),
    dur: 40,
    vo: "l3-nav",
    focus: NAV_VIEW,
    maxZoom: 1.7,
    callout: { box: GE_NAV, label: "Growth Engine", side: "right" },
    caption: cap("Growth Engine", "Start in Market research.", "Then Customize, Growth Sync and Wallet."),
  },
  { file: F("g1", "nav"), dur: 24, focus: NAV_VIEW, maxZoom: 1.7, cursor: B("g1", "nav", "research"), click: true },
  {
    file: F("g1", "landing"),
    dur: 34,
    vo: "l3-projects",
    callout: { box: grow(B("g1", "landing", "toggle")), label: "Your projects", side: "left" },
    caption: cap("Projects", "Every project, one click away.", "Switch between them, or start a new one."),
  },
  { file: F("g1", "landing"), dur: 20, cursor: B("g1", "landing", "toggle"), click: true },
  { file: F("g1", "projects"), dur: 40, focus: PROJECTS_VIEW, maxZoom: 1.6, callout: { box: grow(B("g1", "projects", "limit")), label: "New project", side: "left" } },
  {
    file: F("g1", "projects"),
    dur: 50,
    focus: PROJECTS_VIEW,
    maxZoom: 1.6,
    cursor: B("g1", "projects", "test"),
    click: true,
    callout: { box: grow(B("g1", "projects", "test")), label: "test · all 7 steps run", side: "left" },
  },
  { file: F("g1", "projects"), dur: 22, cursor: PROJECTS_NICHES_TAB, click: true },
  {
    file: F("g1", "niches"),
    dur: 50,
    vo: "l3-niches",
    callout: { box: STEPPER_BRIEF, label: "Seven tabs, left to right", side: "bottom" },
    caption: cap("Step 1 · Niches", "What you sell, read from your site.", "Navigation, categories and taxonomy."),
  },
  {
    file: F("g1", "niches"),
    dur: 70,
    focus: RIGHT_PANE,
    maxZoom: 1.5,
    callout: { box: grow(B("g1", "niches", "card")), label: "Parent niche", side: "bottom" },
  },
  { file: F("g1", "niches"), dur: 50, focus: CHAT, maxZoom: 1.2, callout: { box: CHAT, label: "Talk it through with the agent", side: "right" } },
  { file: F("g1", "niches"), dur: 22, cursor: BRIEF_TAB.catalog, click: true },
  {
    file: F("g1", "catalog"),
    dur: 50,
    vo: "l3-catalog",
    focus: RIGHT_PANE,
    maxZoom: 1.4,
    callout: { box: NICHE_HEAD, label: "Consumer Electronics · 255 products", side: "bottom" },
    caption: cap("Step 2 · Catalog", "Choose what to dominate.", "Categories, subcategories, brands and collections."),
  },
  { file: F("g1", "catalog"), dur: 60, focus: RIGHT_PANE, maxZoom: 1.4, callout: { box: CATALOG_ROWS, label: "Every collection, with its product count", side: "top" } },
  { file: F("g1", "catalog"), dur: 50, focus: { x: 730, y: 560, w: 800, h: 320 }, maxZoom: 1.5, callout: { box: CATALOG_SUMMARY, label: "What you'll study next", side: "top" } },
  {
    file: F("g1", "catalog"),
    dur: 50,
    vo: "l3-threshold",
    focus: { x: 1080, y: 150, w: 450, h: 200 },
    maxZoom: 2,
    callout: { box: grow(B("g1", "catalog", "products"), 5), label: "Depth: 100+ products", side: "bottom" },
  },
  {
    file: F("g1", "catalog"),
    dur: 26,
    vo: "l3-tip",
    focus: RIGHT_PANE,
    maxZoom: 1.4,
    cursor: TIP,
    click: true,
    callout: { box: grow(TIP), label: "Read this before you select", side: "bottom" },
    caption: cap("Pro tip", "Go narrow. Win faster.", "One subcategory, one clear search intent."),
  },
  { file: F("g1", "tip"), dur: 70, focus: B("g1", "tip", "dialog"), maxZoom: 1.6, callout: { box: grow(B("g1", "tip", "recommendation")), label: "Not the whole category", side: "right" } },
  { file: F("g1", "tip"), dur: 70, focus: B("g1", "tip", "dialog"), maxZoom: 1.6, callout: { box: grow(B("g1", "tip", "example")), label: "Pick the subcategory", side: "right" } },
  { file: F("g1", "catalog"), dur: 22, cursor: BRIEF_TAB.seeds, click: true },
  {
    file: F("g1", "seeds"),
    dur: 50,
    vo: "l3-seeds",
    focus: RIGHT_PANE,
    maxZoom: 1.4,
    callout: { box: SEED_FAMILY, label: "A seed family", side: "bottom" },
    caption: cap("Step 3 · Seed terms", "The entry keywords.", "Every related search contains one."),
  },
  { file: F("g1", "seeds"), dur: 60, focus: RIGHT_PANE, maxZoom: 1.4, callout: { box: SEED_ROWS, label: "Broad seed terms", side: "top" } },
  {
    file: F("g1", "seeds"),
    dur: 50,
    vo: "l3-seeds-select",
    focus: SEEDS_TOP,
    maxZoom: 1.8,
    callout: { box: MARKET, label: "Target market", side: "bottom" },
    caption: cap("Analyse", "Raw keywords, volume, price.", "For the market you target."),
  },
  { file: F("g1", "seeds-selected"), dur: 50, focus: RIGHT_PANE, maxZoom: 1.4, callout: { box: SELECTED_SEEDS, label: "Tick a family, or one term", side: "top" } },
  { file: F("g1", "seeds-right"), dur: 70, focus: SEEDS_RIGHT, maxZoom: 1.6, callout: { box: SEED_METRICS_HEAD, label: "Raw keywords · volume · price", side: "bottom" } },
  { file: F("g1", "seeds-right"), dur: 40, focus: SEEDS_RIGHT, maxZoom: 1.6, callout: { box: SEED_FAMILY_TOTAL, label: "The family: 552 keywords", side: "bottom" } },
  {
    file: F("g1", "seeds-sample"),
    dur: 60,
    vo: "l3-seeds-sample",
    focus: RIGHT_PANE,
    maxZoom: 1.4,
    callout: { box: SEED_SAMPLE, label: "A sample of what it returns", side: "bottom" },
  },
  { file: F("g1", "seeds-right"), dur: 50, focus: SEEDS_RIGHT, maxZoom: 1.6, callout: { box: SEED_METRICS_ROW, label: "125 keywords · $0.75", side: "bottom" } },
  {
    file: F("g1", "seeds"),
    dur: 50,
    vo: "l3-seeds-total",
    focus: SEED_TOTALS,
    maxZoom: 1.7,
    callout: { box: grow(SEED_TOTALS), label: "262 keywords", side: "top" },
    caption: cap("Before you pay", "Priced up front.", "$6 per 1,000 keywords."),
  },
  { file: F("g1", "seeds"), dur: 40, focus: SEED_TOTALS, maxZoom: 1.7, callout: { box: grow(SEED_PRICE), label: "$1.57", side: "top" } },
];

// ── Chapter 2: Every search, a collection (Extract, Collections) ────────────
export const BUILD: Beat[] = [
  {
    file: F("g2", "extract"),
    dur: 50,
    vo: "l3-extract",
    focus: EXTRACT_TOP,
    maxZoom: 1.2,
    callout: { box: grow(B("g2", "extract", "summary")), label: "Every keyword, pulled", side: "bottom" },
    caption: cap("Step 4 · Extract", "Every real search.", "What people actually type into Google."),
  },
  { file: F("g2", "extract"), dur: 50, focus: EXTRACT_TOP, maxZoom: 1.2, callout: { box: VOL_KD_COL, label: "Volume · difficulty", side: "left" } },
  {
    file: F("g2", "extract"),
    dur: 50,
    vo: "l3-classify",
    focus: EXTRACT_TOP,
    maxZoom: 1.2,
    callout: { box: CLASS_COL, label: "Intent, by AI", side: "left" },
    caption: cap("Intent", "Buy, learn, or out.", "Every term sorted by AI."),
  },
  { file: F("g2", "extract"), dur: 22, focus: EXTRACT_TOP, maxZoom: 1.2, cursor: B("g2", "extract", "suitable"), click: true },
  { file: F("g2", "extract-suitable"), dur: 50, focus: EXTRACT_TOP, maxZoom: 1.2, callout: { box: grow(B("g2", "extract-suitable", "suitable")), label: "Ready to buy: collections", side: "bottom" } },
  { file: F("g2", "extract-suitable"), dur: 22, vo: "l3-informational", focus: EXTRACT_TOP, maxZoom: 1.2, cursor: B("g2", "extract-suitable", "informational"), click: true },
  { file: F("g2", "extract-informational"), dur: 50, focus: EXTRACT_TOP, maxZoom: 1.2, callout: { box: grow(B("g2", "extract-informational", "informational")), label: "Want to learn: articles", side: "bottom" } },
  { file: F("g2", "extract-informational"), dur: 22, vo: "l3-excluded", focus: EXTRACT_TOP, maxZoom: 1.2, cursor: B("g2", "extract-informational", "excluded"), click: true },
  { file: F("g2", "extract-excluded"), dur: 50, focus: EXTRACT_TOP, maxZoom: 1.2, callout: { box: EXCLUDED_ROW, label: "Out of niche, with the reason", side: "bottom" } },
  {
    file: F("g2", "extract"),
    dur: 50,
    vo: "l3-clean",
    callout: { box: grow(B("g2", "extract", "cleaned")), label: "Same-intent terms cleaned", side: "top" },
    caption: cap("Clean & filter", "One wording per intent.", "The highest-volume one is kept."),
  },
  { file: F("g2", "extract"), dur: 50, focus: EXTRACT_TOP, maxZoom: 1.2, callout: { box: EXTRACT_FILTERS, label: "Word count · volume · difficulty", side: "bottom" } },
  { file: F("g2", "extract"), dur: 40, focus: EXTRACT_TOP, maxZoom: 1.2, callout: { box: grow(B("g2", "extract", "csv")), label: "Download all (CSV)", side: "right" } },
  { file: F("g2", "extract"), dur: 22, cursor: DEEP_TAB.collections, click: true },
  {
    file: F("g2", "collections"),
    dur: 50,
    vo: "l3-collections",
    callout: { box: grow(B("g2", "collections", "subtitle")), label: "18 collection opportunities", side: "bottom" },
    caption: cap("Step 5 · Collections", "Every search, a collection.", "Filled with the products that belong."),
  },
  { file: F("g2", "collections"), dur: 50, callout: { box: TITLE_COL, label: "One collection per search", side: "right" } },
  { file: F("g2", "collections"), dur: 70, callout: { box: MATCHED_COL, label: "Vector match + AI check", side: "left" } },
  { file: F("g2", "collections"), dur: 22, vo: "l3-matched", cursor: SECOND_MATCHED, click: true },
  { file: F("g2", "matched-5"), dur: 50, focus: MATCHED_TOP, maxZoom: 2, callout: { box: MATCH_SCORE, label: "Match score", side: "right" } },
  { file: F("g2", "matched-5"), dur: 50, focus: MATCHED_TOP, maxZoom: 2, callout: { box: MATCH_REASON, label: "Why it belongs", side: "bottom" } },
  {
    file: F("g2", "collections"),
    dur: 70,
    vo: "l3-duplicate",
    callout: { box: DUP_COL, label: "Checked against your live store", side: "left" },
    caption: cap("Duplicate check", "Never the same page twice.", "Compared with your live collections."),
  },
  {
    file: F("g2", "collections"),
    dur: 40,
    vo: "l3-proposal",
    callout: { box: CHECKED_ROWS, label: "Your selection", side: "right" },
    caption: cap("The proposal", "Live, from your selection.", "$5 per collection, one-time."),
  },
  { file: F("g2", "collections"), dur: 22, cursor: B("g2", "collections", "proposal"), click: true },
  { file: F("g2", "proposal"), dur: 60, focus: PROPOSAL_STATS, maxZoom: 1.6, callout: { box: PROPOSAL_STATS, label: "Selected · search volume · difficulty", side: "bottom" } },
  { file: F("g2", "proposal"), dur: 50, focus: PROPOSAL_COST, maxZoom: 1.6, callout: { box: PROPOSAL_COST, label: "$5 per collection", side: "bottom" } },
  {
    file: F("g2", "proposal-end"),
    dur: 50,
    vo: "l3-forecast",
    focus: PROPOSAL_ECON,
    maxZoom: 1.5,
    callout: { box: PROPOSAL_ECON, label: "Your AOV and conversion rate", side: "bottom" },
    caption: cap("Forecast", "What it's worth to you.", "If you capture 5%, 12% or 25%."),
  },
  { file: F("g2", "proposal-end"), dur: 90, focus: PROPOSAL_SCENARIOS, maxZoom: 1.4, callout: { box: PROPOSAL_SCENARIOS, label: "Capture 5% · 12% · 25%", side: "top" } },
  { file: F("g2", "proposal-end"), dur: 60, focus: PROPOSAL_LINE, maxZoom: 1.6, callout: { box: PROPOSAL_LINE, label: "Monthly sales vs. one-time cost", side: "top" } },
  {
    file: F("g2", "collections"),
    dur: 50,
    vo: "l3-push",
    cursor: B("g2", "collections", "push"),
    callout: { box: grow(B("g2", "collections", "push")), label: "Push to Store", side: "top" },
    caption: cap("Push to store", "Live on your website.", "Filled with the matched products."),
  },
  { file: F("g2", "collections"), dur: 50, callout: { box: STATUS_COL, label: "18 of 18 live", side: "left" } },
];

// ── Chapter 3: Make every page rank (On-page, Content strategy, Customize) ──
export const RANK: Beat[] = [
  {
    file: F("g3", "onpage"),
    dur: 40,
    vo: "l3-onpage",
    callout: { box: grow(B("g3", "onpage", "title")), label: "Step 6 · On-page", side: "bottom" },
    caption: cap("Step 6 · On-page", "Every page, optimised.", "SEO title, meta, copy and FAQ."),
  },
  { file: F("g3", "onpage"), dur: 80, focus: ONPAGE_VIEW, maxZoom: 1.3, callout: { box: CONTENT_COLS, label: "Written for every pushed collection", side: "bottom" } },
  {
    file: F("g3", "onpage"),
    dur: 30,
    vo: "l3-instruct",
    focus: ONPAGE_VIEW,
    maxZoom: 1.3,
    cursor: B("g3", "onpage", "faqTh"),
    click: true,
    callout: { box: grow(B("g3", "onpage", "faqTh")), label: "The sparkle", side: "bottom" },
  },
  { file: F("g3", "instruction"), dur: 50, focus: B("g3", "instruction", "dialog"), maxZoom: 1.8, callout: { box: grow(B("g3", "instruction", "input")), label: "Your instruction", side: "bottom" } },
  { file: F("g3", "onpage"), dur: 22, vo: "l3-faq", focus: ONPAGE_VIEW, maxZoom: 1.3, cursor: B("g3", "onpage", "faq"), click: true },
  { file: F("g3", "faq"), dur: 60, focus: B("g3", "faq", "dialog"), maxZoom: 1.5 },
  { file: F("g3", "onpage"), dur: 22, vo: "l3-links", focus: ONPAGE_VIEW, maxZoom: 1.3, cursor: B("g3", "onpage", "links"), click: true },
  {
    file: F("g3", "links"),
    dur: 90,
    focus: B("g3", "links", "dialog"),
    maxZoom: 1.45,
    callout: { box: LINK_LIST, label: "Related by vector similarity", side: "right" },
    caption: cap("Internal links", "A hub that links itself.", "Link equity stays in your category."),
  },
  { file: F("g3", "onpage"), dur: 22, vo: "l3-preview", cursor: B("g3", "onpage", "widgets"), click: true },
  { file: F("g3", "preview"), dur: 40, focus: { x: 1024, y: 0, w: 576, h: 900 }, maxZoom: 1.2, callout: { box: PREVIEW_TITLE, label: "Title tag", side: "left" } },
  { file: F("g3", "preview"), dur: 50, focus: { x: 1024, y: 0, w: 576, h: 900 }, maxZoom: 1.2, callout: { box: PREVIEW_FAQ, label: "FAQ above the products", side: "left" } },
  { file: F("g3", "preview-2"), dur: 50, focus: { x: 1024, y: 0, w: 576, h: 900 }, maxZoom: 1.2, callout: { box: PREVIEW_RELATED, label: "Related links below", side: "left" } },
  { file: F("g3", "preview-2"), dur: 50, focus: { x: 1024, y: 0, w: 576, h: 900 }, maxZoom: 1.2, callout: { box: PREVIEW_SNIPPET, label: "One snippet in your theme", side: "left" } },
  { file: F("g3", "onpage"), dur: 50, callout: { box: grow(B("g3", "onpage", "sync")), label: "Sync SEO to Store", side: "bottom" } },
  { file: F("g3", "onpage"), dur: 22, cursor: DEEP_TAB.strategy, click: true },
  {
    file: F("g3", "strategy"),
    dur: 50,
    vo: "l3-strategy",
    callout: { box: grow(B("g3", "strategy", "types")), label: "Guides · comparisons · FAQ hubs", side: "bottom" },
    caption: cap("Step 7 · Content strategy", "Content that builds authority.", "From the informational searches."),
  },
  { file: F("g3", "strategy"), dur: 50, callout: { box: STRATEGY_INFO_COL, label: "From the informational sheet", side: "bottom" } },
  { file: F("g3", "strategy"), dur: 50, callout: { box: STRATEGY_METRICS, label: "Volume · difficulty · priority", side: "left" } },
  { file: F("g3", "strategy"), dur: 22, cursor: STRATEGY_FIRST_TITLE, click: true },
  { file: F("g3", "strategy-row"), dur: 50, callout: { box: LINKS_OUT, label: "Links out to your collections", side: "bottom" } },
  { file: F("g3", "strategy-row"), dur: 22, vo: "l3-article", cursor: B("g3", "strategy", "scheduled"), click: true },
  {
    file: F("g4", "article"),
    dur: 50,
    focus: DRAWER,
    maxZoom: 1.1,
    callout: { box: ARTICLE_SEO, label: "SEO title & description", side: "right" },
    caption: cap("Every article", "Written, linked, scheduled.", "Topical authority for your new pages."),
  },
  { file: F("g4", "article"), dur: 40, focus: DRAWER, maxZoom: 1.1, callout: { box: ARTICLE_IMAGE, label: "Featured image", side: "right" } },
  { file: F("g4", "article-body"), dur: 70, focus: { x: 0, y: 260, w: 800, h: 560 }, maxZoom: 1.5, callout: { box: ARTICLE_LINK, label: "Links back to your collection", side: "top" } },
  { file: F("g4", "article-body"), dur: 50, focus: DRAWER, maxZoom: 1.1, callout: { box: ARTICLE_SCHEDULED, label: "Scheduled to your blog", side: "top" } },
  {
    file: F("g4", "customize"),
    dur: 40,
    vo: "l3-customize",
    callout: { box: grow(B("g1", "nav", "customize")), label: "Customize", side: "right" },
    caption: cap("Customize", "Widgets in your brand.", "How FAQ and links look on your pages."),
  },
  { file: F("g4", "customize"), dur: 40, focus: CUSTOMIZE_VIEW, maxZoom: 1.3, callout: { box: FAQ_TEMPLATES, label: "FAQ templates", side: "right" } },
  { file: F("g4", "customize-cards"), dur: 36, focus: CUSTOMIZE_VIEW, maxZoom: 1.3, callout: { box: TPL.cards, label: "Cards", side: "right" } },
  { file: F("g4", "customize-accent-bar"), dur: 36, focus: CUSTOMIZE_VIEW, maxZoom: 1.3, callout: { box: TPL.accent, label: "Accent bar", side: "right" } },
  { file: F("g4b", "links-image-tiles"), dur: 36, focus: LINKS_VIEW, maxZoom: 1.3, callout: { box: LINKS_WIDGET, label: "Image tiles", side: "top" } },
  { file: F("g4b", "links-pills"), dur: 34, focus: LINKS_VIEW, maxZoom: 1.3, callout: { box: B("g4b", "links-pills", "template"), label: "Pills", side: "right" } },
  { file: F("g4b", "links-circles"), dur: 36, focus: LINKS_VIEW, maxZoom: 1.3, callout: { box: LINKS_WIDGET, label: "Circles", side: "top" } },
  { file: F("g4", "customize"), dur: 40, callout: { box: grow(B("g4", "customize", "save")), label: "Save Changes", side: "left" } },
];

// ── Chapter 4: Keep it growing (Growth Sync, Wallet) ────────────────────────
export const KEEP: Beat[] = [
  {
    file: F("g4", "sync"),
    dur: 50,
    vo: "l3-sync",
    callout: { box: SYNC_RULE, label: "A live sync rule", side: "top" },
    caption: cap("Growth Sync", "New products, placed for you.", "Into the collections you built."),
  },
  { file: F("g4", "sync"), dur: 40, callout: { box: SYNC_MODE, label: "Auto · every 24 h", side: "bottom" } },
  { file: F("g4", "sync"), dur: 22, cursor: B("g4", "sync", "newRule"), click: true },
  { file: F("g4", "sync-new"), dur: 50, focus: B("g4", "sync-new", "dialog"), maxZoom: 1.3, callout: { box: SYNC_WATCH, label: "Watch store collections", side: "right" } },
  { file: F("g4", "sync-new"), dur: 50, focus: B("g4", "sync-new", "dialog"), maxZoom: 1.3, callout: { box: SYNC_PROJECT, label: "Into a live project", side: "right" } },
  { file: F("g4", "sync-new"), dur: 40, focus: B("g4", "sync-new", "dialog"), maxZoom: 1.3, callout: { box: SYNC_SCHEDULE, label: "Auto · 24 h, or manual", side: "right" } },
  {
    file: F("g4", "wallet"),
    dur: 50,
    vo: "l3-wallet",
    callout: { box: WALLET_BALANCE, label: "Your balance", side: "right" },
    caption: cap("Wallet", "Pay only for what you run.", "$6 per 1,000 keywords · $5 per collection."),
  },
  { file: F("g4", "wallet"), dur: 22, cursor: B("g4", "wallet", "add"), click: true },
  { file: F("g4", "wallet-add"), dur: 60, focus: B("g4", "wallet-add", "dialog"), maxZoom: 1.5, callout: { box: grow(B("g4", "wallet-add", "dialog")), label: "Funds never expire", side: "right" } },
  { file: F("g4", "wallet"), dur: 60, callout: { box: grow(B("g4", "wallet", "how")), label: "How billing works", side: "left" } },
];
