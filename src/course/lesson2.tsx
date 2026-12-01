import React from "react";
import {
  Bot,
  Download,
  FilePlus2,
  FolderTree,
  Image as ImageIcon,
  Images,
  LayoutPanelLeft,
  Link2,
  ScanSearch,
  Sparkles,
  Tags,
  Wand2,
} from "lucide-react";
import { LogoOpen } from "../scenes/LogoOpen";
import { Outro } from "../lesson/Outro";
import { assemble, Piece, type Part } from "./engine/assemble";
import type { CaptureLog, Cut } from "./engine/types";
import { lessonBeds } from "./music";
import { chapterCard, screenPart, slidePart } from "./parts";
import { AccuracyLoopSlide, ModesMapSlide, ParentVariantSlide } from "./slides";
import { vo, VOICES, type Voice, type Vo } from "./vo";
import categoriesLog from "./captures/l2-categories.json";
import newProjectLog from "./captures/l2-new-project.json";
import variantsLog from "./captures/l2-variants.json";
import tourLog from "./captures/l2-tour.json";
import enrichSetupLog from "./captures/l2-enrich-setup.json";
import enrichRunLog from "./captures/l2-enrich-run.json";
import enrichResultLog from "./captures/l2-enrich-result.json";
import categorizeLog from "./captures/l2-categorize.json";
import sourcesLog from "./captures/l2-sources.json";
import imagesLog from "./captures/l2-images.json";
import lensLog from "./captures/l2-lens.json";
import protipLog from "./captures/l2-protip.json";
import exportLog from "./captures/l2-export.json";
import gallerySetupLog from "./captures/l2-gallery-setup.json";
import galleryRunLog from "./captures/l2-gallery-run.json";
import visualizerLog from "./captures/l2-visualizer.json";
import agentLog from "./captures/l2-agent.json";

const HOST = "platform.autommerce.com";
const WS = `${HOST}/w/acme-electronics`;
const CI = `${WS}/catalog-intelligence`;
const KICKER = "Catalog Intelligence";
const L = (chapter: string) => `Lesson 2 · ${chapter}`;

/** A sheet column with its first rows, for framing what a run wrote. */
const column = (x: number, w = 240, h = 330) => ({ x, y: 141, w, h });
/** The settings panel on the left, from `y` down `h` pixels. */
const panel = (y: number, h: number) => ({ x: 56, y, w: 320, h });
/** Plays the typing of `name` faster, without a speed chip. */
const typed = (name: string, rate: number): Cut => ({ from: `type:${name}`, to: `typed:${name}`, rate });

const logo: Part = {
  name: "logo",
  dur: 120,
  node: <LogoOpen lesson="02" />,
  sfx: [
    { name: "whoosh", at: 2, volume: 0.42 },
    { name: "whip", at: 16, volume: 0.32 },
    { name: "ding", at: 50, volume: 0.3 },
  ],
};

const intro = (v: Vo) =>
  slidePart("intro", "l2-intro", v, (s) => (
    <ModesMapSlide
      at={["Enrichment", "Categorize", "Source Finder", "Image Finder", "Lens Source Checker"].map((p) => s + v.at("l2-intro", p))}
      toolsAt={s + v.at("l2-intro", "Products Gallery and")}
    />
  ));

const FLAT_LIST = { x: 290, y: 455, w: 1250, h: 60 };

const categories = (v: Vo) =>
  screenPart(
    "categories",
    {
      log: categoriesLog as CaptureLog,
      url: `${WS}/categories`,
      label: L("Categories first"),
      cuts: [
        { from: "start+0.3", to: "click:drop+0.8" },
        { from: "mark:mapped-0.4", to: "end" },
      ],
      camera: [
        { at: "start+0.3", box: "spot:hero", zoom: 1.6 },
        { at: "start+1.4", box: FLAT_LIST, zoom: 1.3 },
        { at: "click:new+0.1", box: null },
        { at: "spot:form", box: "spot:form", zoom: 1.7 },
        { at: "mark:added", box: null },
        { at: "spot:upload-dialog", box: "spot:upload-dialog", zoom: 1.5 },
        { at: "spot:mapping", box: "spot:mapping", zoom: 1.5 },
        { at: "spot:modes", box: "spot:modes", zoom: 1.8 },
        { at: "click:import", box: null },
      ],
      callouts: [
        { at: "start+1.4", until: "click:new", box: FLAT_LIST, label: "Shopify: one flat list of collections" },
        { at: "move:merge", until: "click:import", box: "move:merge", label: "Merge adds and updates" },
        { at: "mark:list", until: "end", box: { x: 300, y: 330, w: 1240, h: 520 } },
      ],
      vo: [
        {
          id: "l2-cat-1",
          anchors: [
            { phrase: "Start with your categories", at: "start+0.6" },
            { phrase: "On Shopify", at: "start+1.5" },
          ],
        },
        {
          id: "l2-cat-2",
          anchors: [
            { phrase: "Add one by hand", at: "click:new" },
            { phrase: "Or import them all", at: "click:upload" },
            { phrase: "Merge adds and updates", at: "move:merge" },
            { phrase: "they're all here", at: "mark:list" },
          ],
        },
      ],
    },
    v
  );

const newProject = (v: Vo) =>
  screenPart(
    "new-project",
    {
      log: newProjectLog as CaptureLog,
      url: [
        { at: "start", url: CI },
        { at: "mark:form", url: `${CI}/new` },
        { at: "mark:opened-0.3", url: CI },
      ],
      label: L("Create a project"),
      cuts: [
        { from: "start+0.3", to: "click:file+0.6" },
        { from: "mark:preview-0.3", to: "click:continue+0.6" },
        { from: "mark:opened-0.3", to: "end" },
      ],
      camera: [
        { at: "mark:form", box: "spot:modes", zoom: 1.7 },
        { at: "click:name", box: ["move:name", "move:supplier-name"], zoom: 1.6 },
        { at: "click:file", box: "move:file", zoom: 1.8 },
        { at: "mark:to-preview", box: ["spot:stats", "spot:preview"], zoom: 1.5 },
        { at: "mark:opened-0.3", box: null },
      ],
      callouts: [
        { at: "move:parent", until: "move:variable", box: "move:parent", label: "Parent products" },
        { at: "move:variable", until: "click:parent-pick", box: "move:variable", label: "Variable products" },
        { at: "spot:preview", until: "click:continue", box: "spot:preview", label: "A preview before anything runs" },
      ],
      vo: [
        {
          id: "l2-new-1",
          anchors: [
            { phrase: "start a new project", at: "click:new" },
            { phrase: "Parent products", at: "move:parent" },
            { phrase: "or Variable products", at: "move:variable" },
          ],
        },
        {
          id: "l2-new-2",
          anchors: [
            { phrase: "Name the project", at: "click:name" },
            { phrase: "pick the supplier", at: "click:supplier" },
            { phrase: "and drop in the supplier file", at: "click:file" },
            { phrase: "You get a preview", at: "spot:preview" },
            { phrase: "Then open the project", at: "click:continue" },
          ],
        },
      ],
    },
    v
  );

const variantsSlide = (v: Vo) =>
  slidePart("variants-slide", "l2-variants-1", v, (s) => (
    <ParentVariantSlide
      parentAt={s + v.at("l2-variants-1", "A parent product is")}
      variantsAt={s + v.at("l2-variants-1", "A variant is one")}
      handleAt={s + v.at("l2-variants-1", "In a Variable sheet")}
    />
  ));

const variants = (v: Vo) =>
  screenPart(
    "variants",
    {
      log: variantsLog as CaptureLog,
      url: CI,
      label: L("Parent products and variants"),
      cuts: [{ from: "start+0.3", to: "end" }],
      camera: [
        { at: "spot:badge", box: "spot:badge", zoom: 2.1 },
        { at: "spot:variants-badge", box: { x: 372, y: 170, w: 700, h: 120 }, zoom: 2 },
        { at: "mark:expanded", box: { x: 372, y: 170, w: 1228, h: 300 }, zoom: 1.3 },
        { at: "click:expand-all", box: null },
      ],
      callouts: [
        { at: "spot:badge", until: "spot:variants-badge", box: "spot:badge", label: "3 products, 7 rows", side: "left" },
        { at: "spot:variants-badge", until: "click:expand", box: "spot:variants-badge", label: "3 variants" },
        { at: "mark:expanded", until: "move:expand-all", box: { x: 372, y: 236, w: 1228, h: 194 } },
        { at: "move:expand-all", until: "mark:all+1", box: "move:expand-all", label: "Expand all" },
      ],
      vo: [
        {
          id: "l2-variants-2",
          anchors: [
            { phrase: "So you enrich the parent once", at: "spot:variants-badge" },
            { phrase: "and expand it", at: "click:expand" },
          ],
        },
      ],
    },
    v
  );

const tour = (v: Vo) =>
  screenPart(
    "tour",
    {
      log: tourLog as CaptureLog,
      url: CI,
      label: L("The workspace"),
      cuts: [{ from: "start+0.3", to: "end" }],
      camera: [
        { at: "move:modes", box: "spot:modes", zoom: 2 },
        { at: "move:panel", box: panel(60, 420), zoom: 1.6 },
        { at: "move:resize", box: null },
        { at: "click:row-1#1", box: { x: 56, y: 150, w: 700, h: 320 }, zoom: 1.5 },
      ],
      callouts: [
        { at: "move:sheet", until: "move:modes", box: "spot:sheet", label: "Your sheet" },
        { at: "move:modes", until: "move:panel", box: "spot:modes", label: "The modes" },
        { at: "move:panel", until: "move:resize", box: panel(60, 420), label: "Settings for the open mode", side: "right" },
        { at: "move:count", until: "end", box: "spot:count", label: "How many will run", side: "right" },
      ],
      vo: [
        {
          id: "l2-tour",
          anchors: [
            { phrase: "Your sheet is on the right", at: "move:sheet" },
            { phrase: "The modes sit at the top", at: "move:modes" },
            { phrase: "The settings for the open mode", at: "move:panel" },
            { phrase: "and you can resize", at: "click:resize:down" },
            { phrase: "Tick the rows", at: "click:row-1#1" },
            { phrase: "The count up here", at: "move:count" },
          ],
        },
      ],
    },
    v
  );

const COLUMNS = panel(170, 340);

const enrichSetup = (v: Vo) =>
  screenPart(
    "enrich-setup",
    {
      log: enrichSetupLog as CaptureLog,
      url: CI,
      label: L("Enrichment"),
      cuts: [
        { from: "start+0.3", to: "start+2.5" },
        { from: "move:on-titleTag-0.5", to: "type:specs-instruction" },
        typed("specs-instruction", 2.5),
        { from: "typed:specs-instruction", to: "type:ksp-instruction" },
        typed("ksp-instruction", 2),
        { from: "typed:ksp-instruction", to: "type:global-instruction" },
        typed("global-instruction", 2),
        { from: "typed:global-instruction", to: "end" },
      ],
      camera: [
        { at: "move:on-titleTag-0.5", box: COLUMNS, zoom: 1.9 },
        { at: "click:expand-specs", box: ["move:expand-specs", "move:specs-instruction-open"], zoom: 1.9 },
        { at: "spot:specs-instruction-dialog", box: "spot:specs-instruction-dialog", zoom: 1.6 },
        { at: "click:specs-instruction-save+0.4", box: COLUMNS, zoom: 1.9 },
        { at: "click:add-column", box: ["move:add-column", "move:add-column-confirm"], zoom: 1.9 },
        { at: "spot:ksp-instruction-dialog", box: "spot:ksp-instruction-dialog", zoom: 1.6 },
        { at: "click:ksp-instruction-save+0.4", box: panel(380, 300), zoom: 1.8 },
        { at: "spot:sources", box: panel(550, 310), zoom: 1.7 },
        { at: "click:settings", box: ["move:settings", "move:language", "move:global-instruction-open"], zoom: 1.8 },
        { at: "spot:global-instruction-dialog", box: "spot:global-instruction-dialog", zoom: 1.6 },
        { at: "click:global-instruction-save+0.4", box: panel(180, 80), zoom: 2 },
        { at: "click:preset-save+0.3", box: ["type:preset-name", "move:preset-save-confirm"], zoom: 1.7 },
        { at: "mark:saved", box: panel(180, 80), zoom: 2 },
      ],
      callouts: [
        { at: "click:reorder:down", until: "mark:reorder:up+0.6", box: "move:reorder", label: "Drag to set the order", side: "right" },
        { at: "typed:column-name", until: "click:add-column-confirm+0.3", box: "move:add-column-confirm", label: "Your own column", side: "right" },
        { at: "move:none", until: "click:none+0.5", box: "move:none", label: "None", side: "left" },
        { at: "mark:saved", until: "end", box: "move:preset", label: "Saved setting", side: "right" },
      ],
      vo: [
        {
          id: "l2-enrich-1",
          anchors: [
            { phrase: "switch on the ones", at: "click:on-titleTag" },
            { phrase: "Drag to set the order", at: "click:reorder:down" },
          ],
        },
        {
          id: "l2-enrich-2",
          anchors: [
            { phrase: "Every column takes", at: "click:expand-specs" },
            { phrase: "Here we ask for", at: "type:specs-instruction" },
          ],
        },
        {
          id: "l2-enrich-3",
          anchors: [
            { phrase: "Add a new column", at: "click:add-column" },
            { phrase: "and instruct it", at: "click:ksp-instruction-open" },
          ],
        },
        {
          id: "l2-enrich-4",
          anchors: [
            { phrase: "Source Columns are what", at: "spot:sources" },
            { phrase: "Clear them with None", at: "click:none" },
            { phrase: "then tick exactly", at: "click:src-SKU" },
          ],
        },
        {
          id: "l2-enrich-5",
          anchors: [
            { phrase: "Under Settings", at: "click:settings" },
            { phrase: "add one instruction", at: "click:global-instruction-open" },
            { phrase: "save it as a setting", at: "click:preset-save" },
            { phrase: "and pick it again", at: "move:preset" },
          ],
        },
      ],
    },
    v
  );

const enrichRun = (v: Vo) =>
  screenPart(
    "enrich-run",
    {
      log: enrichRunLog as CaptureLog,
      url: CI,
      label: L("Enrichment"),
      cuts: [
        { from: "start+0.3", to: "mark:enrich-start" },
        { from: "mark:enrich-start", to: "mark:enrich-done", rate: 9, tag: "sped" },
        { from: "mark:enrich-done", to: "end" },
      ],
      camera: [
        { at: "click:row-1#1", box: { x: 372, y: 170, w: 700, h: 300 }, zoom: 1.6 },
        { at: "move:enrich", box: "move:enrich", zoom: 2 },
        { at: "mark:enrich-start", box: null },
      ],
      vo: [
        {
          id: "l2-enrich-6",
          anchors: [
            { phrase: "Select your rows", at: "click:row-1#1" },
            { phrase: "and Enrich", at: "click:enrich" },
          ],
        },
      ],
    },
    v
  );

const enrichResult = (v: Vo) =>
  screenPart(
    "enrich-result",
    {
      log: enrichResultLog as CaptureLog,
      url: CI,
      label: L("Enrichment"),
      cuts: [{ from: "start+0.3", to: "end" }],
      camera: [
        { at: "mark:shown:enrich:titleTag", box: column(470, 420), zoom: 1.5 },
        { at: "mark:shown:enrich:productSpecifications", box: column(1190, 400), zoom: 1.5 },
        { at: "spot:specs-dialog", box: "spot:specs-dialog", zoom: 1.25 },
        { at: "spot:faq-dialog", box: "spot:faq-dialog", zoom: 1.3 },
        { at: "mark:faq-close", box: null },
        { at: "mark:shown:enrich:custom_key_selling_points", box: column(1300, 300), zoom: 1.7 },
      ],
      vo: [
        {
          id: "l2-enrich-7",
          anchors: [
            { phrase: "Open the specifications", at: "click:specs-cell" },
            { phrase: "and every question", at: "spot:faq-dialog" },
          ],
        },
      ],
    },
    v
  );

const categorize = (v: Vo) =>
  screenPart(
    "categorize",
    {
      log: categorizeLog as CaptureLog,
      url: CI,
      label: L("Categorize"),
      cuts: [
        { from: "start+0.3", to: "type:cat-instruction" },
        typed("cat-instruction", 2),
        { from: "typed:cat-instruction", to: "mark:categorize-start" },
        { from: "mark:categorize-start", to: "mark:categorize-done", rate: 5, tag: "sped" },
        { from: "mark:categorize-done", to: "end" },
      ],
      camera: [
        { at: "click:mode-categories", box: panel(280, 400), zoom: 1.8 },
        { at: "spot:cat-instruction-dialog", box: "spot:cat-instruction-dialog", zoom: 1.6 },
        { at: "mark:categorize-2#1", box: null },
        { at: "move:categorize", box: "move:categorize", zoom: 2 },
        { at: "mark:categorize-start", box: null },
        { at: "mark:shown:enrich:categories", box: column(1190), zoom: 1.9 },
      ],
      callouts: [
        { at: "move:store", until: "move:format", box: "spot:store", label: "Use my store categories", side: "right" },
        { at: "move:format", until: "move:max", box: "spot:format", label: "Follows your platform", side: "right" },
        { at: "mark:shown:enrich:categories", until: "end", box: column(1200, 200) },
      ],
      vo: [
        {
          id: "l2-categorize-1",
          anchors: [
            { phrase: "Switch on Use my store", at: "move:store" },
            { phrase: "in your platform's format", at: "move:format" },
            { phrase: "Choose how many", at: "move:max" },
            { phrase: "and add an instruction", at: "click:cat-instruction-open" },
          ],
        },
        {
          id: "l2-categorize-2",
          anchors: [
            { phrase: "Pick the source columns", at: "move:sources" },
            { phrase: "select the rows", at: "click:row-1#1" },
            { phrase: "and Categorize", at: "click:categorize" },
            { phrase: "Each product lands", at: "mark:shown:enrich:categories" },
          ],
        },
      ],
    },
    v
  );

const sources = (v: Vo) =>
  screenPart(
    "sources",
    {
      log: sourcesLog as CaptureLog,
      url: CI,
      label: L("Source Finder"),
      cuts: [
        { from: "start+0.3", to: "type:src-instruction" },
        typed("src-instruction", 2.5),
        { from: "typed:src-instruction", to: "mark:sources-start" },
        { from: "mark:sources-start", to: "mark:sources-done", rate: 8, tag: "sped" },
        { from: "mark:sources-done", to: "end" },
      ],
      camera: [
        { at: "spot:src-instruction-dialog", box: "spot:src-instruction-dialog", zoom: 1.6 },
        { at: "click:src-instruction-save+0.4", box: "move:market", zoom: 2 },
        { at: "click:row-1#1", box: null },
        { at: "mark:shown:enrich:sourceUrls", box: column(990), zoom: 1.9 },
      ],
      callouts: [{ at: "move:market", until: "click:row-1#1", box: "move:market", label: "Your market", side: "right" }],
      vo: [
        {
          id: "l2-sources-1",
          anchors: [
            { phrase: "Tell it how to search", at: "click:src-instruction-open" },
            { phrase: "and set the market", at: "click:market" },
          ],
        },
        {
          id: "l2-sources-2",
          anchors: [
            { phrase: "Run it", at: "click:sources" },
            { phrase: "and every row gets", at: "mark:shown:enrich:sourceUrls" },
          ],
        },
      ],
    },
    v
  );

const images = (v: Vo) =>
  screenPart(
    "images",
    {
      log: imagesLog as CaptureLog,
      url: CI,
      label: L("Image Finder"),
      cuts: [
        { from: "start+0.3", to: "mark:images-start" },
        { from: "mark:images-start", to: "mark:images-done", rate: 20, tag: "sped" },
        { from: "mark:images-done", to: "end" },
      ],
      camera: [
        { at: "spot:img-instruction-dialog", box: "spot:img-instruction-dialog", zoom: 1.6 },
        { at: "spot:rules-dialog", box: "spot:rules-dialog", zoom: 1.5 },
        { at: "click:rules-save+0.4", box: null },
        { at: "mark:shown:enrich:imageUrls", box: column(990), zoom: 1.9 },
      ],
      callouts: [{ at: "typed:never", until: "click:rules-save", box: "move:never", label: "Never use these sites" }],
      vo: [
        {
          id: "l2-images",
          anchors: [
            { phrase: "Give it an instruction", at: "click:img-instruction-open" },
            { phrase: "and choose which websites", at: "click:rules" },
            { phrase: "Then every row gets", at: "mark:shown:enrich:imageUrls" },
          ],
        },
      ],
    },
    v
  );

const lens = (v: Vo) =>
  screenPart(
    "lens",
    {
      log: lensLog as CaptureLog,
      url: CI,
      label: L("Lens Source Checker"),
      cuts: [
        { from: "start+0.3", to: "mark:lens-start" },
        { from: "mark:lens-start", to: "mark:lens-done", rate: 16, tag: "sped" },
        { from: "mark:lens-done", to: "end" },
      ],
      camera: [
        { at: "move:picture", box: ["move:picture", "move:pages"], zoom: 1.7 },
        { at: "click:row-1#1", box: null },
        { at: "mark:shown:enrich:lensFounds", box: column(1190), zoom: 1.9 },
      ],
      callouts: [
        { at: "move:picture", until: "move:matches", box: "move:picture", label: "Picture column", side: "right" },
        { at: "move:matches", until: "move:market", box: "move:matches", label: "Exact matches", side: "right" },
        { at: "move:market", until: "move:product-pages", box: "move:market", label: "Market", side: "right" },
        { at: "move:product-pages", until: "move:pages", box: "move:product-pages", label: "Product pages only", side: "right" },
        { at: "move:pages", until: "move:row-1#1", box: "move:pages", label: "Pages to keep", side: "right" },
      ],
      vo: [
        {
          id: "l2-lens",
          anchors: [
            { phrase: "Pick the image column", at: "move:picture" },
            { phrase: "ask for exact matches", at: "move:matches" },
            { phrase: "set the market", at: "move:market" },
            { phrase: "keep only product pages", at: "move:product-pages" },
            { phrase: "and choose how many", at: "move:pages" },
            { phrase: "and writes them into", at: "mark:shown:enrich:lensFounds" },
          ],
        },
      ],
    },
    v
  );

const protipSlide = (v: Vo) =>
  slidePart("protip-slide", "l2-protip", v, (s) => (
    <AccuracyLoopSlide
      chipsAt={["Add source URLs", "lens founds", "and the images"].map((p) => s + v.at("l2-protip", p))}
      engineAt={s + v.at("l2-protip", "as source columns")}
      resultAt={s + v.at("l2-protip", "the exact model")}
    />
  ));

const protip = (v: Vo) =>
  screenPart(
    "protip",
    {
      log: protipLog as CaptureLog,
      url: CI,
      label: L("Pro tip"),
      cuts: [{ from: "move:fold-columns-0.3", to: "end-2" }],
      camera: [{ at: "spot:ai-sources", box: panel(490, 140), zoom: 2 }],
      callouts: [{ at: "click:ai-src-1#1", until: "end-2", box: ["move:ai-src-1#1", "move:ai-src-3#1"], label: "What you found, as sources", side: "right" }],
    },
    v
  );

const exporting = (v: Vo) =>
  screenPart(
    "export",
    {
      log: exportLog as CaptureLog,
      url: CI,
      label: L("Export"),
      cuts: [{ from: "start+0.3", to: "end" }],
      camera: [
        { at: "spot:rows", box: "spot:rows", zoom: 1.5 },
        { at: "spot:platform", box: "spot:platform", zoom: 1.4 },
        { at: "spot:formats", box: "spot:formats", zoom: 1.5 },
        { at: "spot:columns", box: "spot:columns", zoom: 1.5 },
        { at: "mark:ready", box: { x: 544, y: 300, w: 512, h: 300 }, zoom: 1.5 },
      ],
      vo: [
        {
          id: "l2-export",
          anchors: [
            { phrase: "export it", at: "click:export" },
            { phrase: "Choose the rows", at: "spot:rows" },
            { phrase: "then the platform", at: "spot:platform" },
            { phrase: "Pick the format", at: "spot:formats" },
            { phrase: "and the columns", at: "spot:columns" },
            { phrase: "then import the file", at: "mark:ready" },
          ],
        },
      ],
    },
    v
  );

const gallerySetup = (v: Vo) =>
  screenPart(
    "gallery-setup",
    {
      log: gallerySetupLog as CaptureLog,
      url: CI,
      label: L("Products Gallery"),
      cuts: [
        { from: "start+0.3", to: "type:scrape-instructions" },
        typed("scrape-instructions", 2.5),
        { from: "typed:scrape-instructions", to: "type:gen-instructions" },
        typed("gen-instructions", 2.5),
        { from: "typed:gen-instructions", to: "end" },
      ],
      camera: [
        { at: "click:scraping", box: ["move:scraping", "move:count"], zoom: 1.7 },
        { at: "click:scrape-instructions", box: "move:scrape-instructions", zoom: 2 },
        { at: "click:advanced", box: panel(720, 180), zoom: 1.8 },
        { at: "click:generate", box: ["move:generate", "move:premium", "move:gallery-count"], zoom: 1.8 },
        { at: "click:aspect", box: ["move:aspect", "move:style"], zoom: 1.9 },
        { at: "click:gen-instructions", box: "move:gen-instructions", zoom: 2 },
        { at: "click:scene", box: "move:scene", zoom: 1.9 },
        { at: "move:branding", box: "spot:branding", zoom: 2 },
      ],
      callouts: [
        { at: "click:scraping", until: "click:original", box: "move:scraping", label: "Scraping", side: "right" },
        { at: "click:generate", until: "click:standard", box: "move:generate", label: "Generate", side: "right" },
        { at: "move:branding", until: "end", box: "spot:branding", label: "Your logo and brand guide", side: "right" },
      ],
      vo: [
        {
          id: "l2-gallery-1",
          anchors: [
            { phrase: "Products Gallery builds", at: "click:mode-gallery" },
            { phrase: "Scraping finds the real", at: "click:scraping" },
            { phrase: "Pick the original image", at: "click:original" },
            { phrase: "how many new images", at: "click:count" },
            { phrase: "and your instructions", at: "click:scrape-instructions" },
            { phrase: "Advanced settings control", at: "click:advanced" },
          ],
        },
        {
          id: "l2-gallery-2",
          anchors: [
            { phrase: "Generate creates new shots", at: "click:generate" },
            { phrase: "Choose Standard for speed", at: "click:standard" },
            { phrase: "the number of images", at: "click:gallery-count" },
            { phrase: "the shape", at: "click:aspect" },
            { phrase: "and the style", at: "click:style" },
            { phrase: "Upload a scene", at: "click:scene" },
            { phrase: "and your logo", at: "move:branding" },
          ],
        },
      ],
    },
    v
  );

const GALLERY_COLUMN = { x: 1200, y: 141, w: 200, h: 230 };

const galleryRun = (v: Vo) =>
  screenPart(
    "gallery-run",
    {
      log: galleryRunLog as CaptureLog,
      url: CI,
      label: L("Products Gallery"),
      cuts: [
        { from: "start+0.3", to: "mark:gallery-start" },
        { from: "mark:gallery-start", to: "mark:gallery-done", rate: 16, tag: "sped" },
        { from: "mark:gallery-done", to: "move:gallery-cell+0.2" },
      ],
      camera: [
        { at: "click:row-1#1", box: { x: 372, y: 170, w: 700, h: 200 }, zoom: 1.6 },
        { at: "move:gallery", box: "move:gallery", zoom: 2 },
        { at: "mark:gallery-start", box: null },
        { at: "mark:shown:enrich:galleryImages", box: GALLERY_COLUMN, zoom: 2.4 },
      ],
      callouts: [{ at: "mark:shown:enrich:galleryImages+0.4", until: "end", box: GALLERY_COLUMN, label: "Gallery images", side: "left" }],
      vo: [
        {
          id: "l2-gallery-3",
          anchors: [
            { phrase: "Run it on a few products", at: "click:gallery" },
            { phrase: "and here's the gallery", at: "mark:shown:enrich:galleryImages" },
          ],
        },
      ],
      tail: 60,
    },
    v
  );

const visualizer = (v: Vo) =>
  screenPart(
    "visualizer",
    {
      log: visualizerLog as CaptureLog,
      url: CI,
      label: L("Products Visualizer"),
      cuts: [
        { from: "start+0.3", to: "type:instructions" },
        typed("instructions", 3),
        { from: "typed:instructions", to: "mark:visualizer-start+1.5" },
        { from: "mark:visualizer-done-1", to: "end", tag: "later" },
      ],
      camera: [
        { at: "click:image-column", box: ["move:image-column", "move:standard"], zoom: 1.8 },
        { at: "click:instructions", box: "move:instructions", zoom: 2 },
        { at: "move:branding", box: "move:branding", zoom: 2.2 },
        { at: "click:visualizer", box: null },
        { at: "mark:shown:enrich:visualizerDescription", box: column(990, 240, 200), zoom: 2 },
        { at: "spot:visual-dialog", box: "spot:visual-dialog", zoom: 1.25 },
      ],
      callouts: [
        { at: "move:branding", until: "move:row-1#1", box: "move:branding", label: "Branding", side: "left" },
        { at: "spot:visual-dialog+0.5", until: "mark:visual-scroll", box: "spot:visual-dialog", label: "A laid-out description with lifestyle images", side: "top" },
      ],
      vo: [
        {
          id: "l2-visualizer",
          anchors: [
            { phrase: "Pick the image column", at: "click:image-column" },
            { phrase: "the quality", at: "click:standard" },
            { phrase: "your instructions", at: "click:instructions" },
            { phrase: "and branding", at: "move:branding" },
            { phrase: "and run it on a product", at: "click:visualizer" },
          ],
        },
      ],
    },
    v
  );

const COMPOSER = { x: 0, y: 560, w: 440, h: 300 };
const PLAN_TABLE = { x: 50, y: 140, w: 375, h: 200 };

const agent = (v: Vo) =>
  screenPart(
    "agent",
    {
      log: agentLog as CaptureLog,
      url: CI,
      label: L("Agent Mode"),
      cuts: [
        { from: "start+0.3", to: "type:request" },
        typed("request", 2),
        { from: "typed:request", to: "mark:sent+0.5" },
        { from: "mark:sent+0.5", to: "mark:sent+20", rate: 4, tag: "sped" },
        { from: "mark:plan-0.2", to: "move:away+0.6", tag: "later" },
        { from: "move:away+0.6", to: "mark:done", rate: 24, tag: "sped" },
        { from: "mark:done", to: "end" },
      ],
      camera: [
        { at: "click:composer", box: COMPOSER, zoom: 1.9 },
        { at: "mark:sent+0.5", box: { x: 0, y: 100, w: 440, h: 480 }, zoom: 1.5 },
        { at: "mark:plan-0.2", box: { x: 0, y: 130, w: 440, h: 600 }, zoom: 1.3 },
        { at: "click:composer-2#1", box: COMPOSER, zoom: 1.8 },
        { at: "mark:working", box: "spot:take", zoom: 2 },
        { at: "move:away+0.6", box: null },
        { at: "mark:shown:enrich:titleTag", box: { x: 470, y: 141, w: 600, h: 330 }, zoom: 1.4 },
      ],
      callouts: [
        { at: "mark:plan", until: "click:composer-2#1", box: PLAN_TABLE, label: "The cost, before anything runs" },
        { at: "spot:take", until: "move:away+0.6", box: "spot:take", label: "Take Control" },
      ],
      // The agent's plan quotes the account's credit balance on two lines; it stays covered to the end.
      blurs: [
        { from: "mark:sent+21", to: "end", box: { x: 348, y: 381, w: 80, h: 25 } },
        { from: "mark:sent+21", to: "end", box: { x: 76, y: 403, w: 165, h: 28 } },
      ],
      vo: [
        {
          id: "l2-agent-1",
          anchors: [
            { phrase: "open Agent Mode", at: "click:open" },
            { phrase: "The chat opens on the left", at: "mark:opened" },
          ],
        },
        { id: "l2-agent-2", anchors: [{ phrase: "It tells you what", at: "mark:plan" }] },
        {
          id: "l2-agent-3",
          anchors: [
            { phrase: "Then it works on its own", at: "mark:working" },
            { phrase: "Take control at any time", at: "move:take-hover" },
          ],
        },
      ],
    },
    v
  );

const L2_RECAP = [
  { icon: FolderTree, text: "Categories first" },
  { icon: Sparkles, text: "Any column, instructed" },
  { icon: Tags, text: "Into your own categories" },
  { icon: Link2, text: "The product's real pages" },
  { icon: ImageIcon, text: "Real product images" },
  { icon: ScanSearch, text: "Search by picture" },
  { icon: Images, text: "Galleries and visuals" },
  { icon: Bot, text: "Agent Mode" },
];

const outro2 = (): Part => ({
  name: "outro",
  dur: 330,
  node: (
    <Outro
      logoAt={210}
      cardsAt={20}
      cardEvery={6}
      lineAt={100}
      copy={{
        kicker: "Lesson 2 · Catalog Intelligence",
        headline: "Supplier sheet in.",
        fire: "Store-ready catalog out.",
        recap: L2_RECAP,
        line: "Next: the agents for your store and your ads.",
        complete: "Lesson 02 complete  ·  Catalog Intelligence",
      }}
    />
  ),
  enter: "fade",
  vo: [{ id: "l2-outro", at: 30 }],
  sfx: [{ name: "ding", at: 210, volume: 0.3 }],
});

export function lesson2Parts(v: Vo): Part[] {
  return [
    logo,
    intro(v),
    chapterCard("ch1", KICKER, 1, "Categories first", "The taxonomy every agent uses.", FolderTree),
    categories(v),
    chapterCard("ch2", KICKER, 2, "Create a project", "Any supplier sheet, any columns.", FilePlus2),
    newProject(v),
    variantsSlide(v),
    variants(v),
    chapterCard("ch3", KICKER, 3, "The workspace", "Sheet, modes and settings.", LayoutPanelLeft),
    tour(v),
    chapterCard("ch4", KICKER, 4, "Enrichment", "Any column you can imagine.", Sparkles),
    enrichSetup(v),
    enrichRun(v),
    enrichResult(v),
    chapterCard("ch5", KICKER, 5, "Categorize", "Every product on its path.", Tags),
    categorize(v),
    chapterCard("ch6", KICKER, 6, "Source Finder", "The pages that sell the exact product.", Link2),
    sources(v),
    chapterCard("ch7", KICKER, 7, "Image Finder", "Real product pictures.", ImageIcon),
    images(v),
    chapterCard("ch8", KICKER, 8, "Lens Source Checker", "Search by picture.", ScanSearch),
    lens(v),
    protipSlide(v),
    protip(v),
    chapterCard("ch9", KICKER, 9, "Export", "A file ready for your store.", Download),
    exporting(v),
    chapterCard("ch10", KICKER, 10, "Products Gallery", "Find the gallery, or generate it.", Images),
    gallerySetup(v),
    galleryRun(v),
    chapterCard("ch11", KICKER, 11, "Products Visualizer", "Descriptions as visual stories.", Wand2),
    visualizer(v),
    chapterCard("ch12", KICKER, 12, "Agent Mode", "Ask, approve, and let it work.", Bot),
    agent(v),
    outro2(),
  ];
}

export const LESSON2 = Object.fromEntries(
  VOICES.map((name) => {
    const v = vo(name);
    const parts = lesson2Parts(v);
    const sting = { file: "music/norm/raising-me-higher.mp3", from: "logo", to: "categories", level: 0.55, fadeIn: 6, fadeOut: 60 };
    return [name, { v, parts, a: assemble(parts, v, lessonBeds(parts, "ch1", [sting])) }];
  })
) as Record<Voice, { v: Vo; parts: Part[]; a: ReturnType<typeof assemble> }>;

export const Lesson2: React.FC<{ voice: Voice }> = ({ voice }) => {
  const { v, parts, a } = LESSON2[voice];
  return <Piece parts={parts} a={a} voice={v} />;
};
