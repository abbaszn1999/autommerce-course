import React from "react";
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  CreditCard,
  KeyRound,
  LayoutDashboard,
  Map as MapIcon,
  PanelTop,
  Settings,
  Users,
} from "lucide-react";
import { LogoOpen } from "../scenes/LogoOpen";
import { Outro } from "../lesson/Outro";
import { assemble, Piece, type Bed, type Part } from "./engine/assemble";
import type { CaptureLog } from "./engine/types";
import { lessonBeds } from "./music";
import { chapterCard, screenPart, slidePart } from "./parts";
import { CourseMapSlide, WorkspaceStoreSlide } from "./slides";
import { vo, VOICES, type Voice, type Vo } from "./vo";
import signinLog from "./captures/l1-signin.json";
import createLog from "./captures/l1-create-workspace.json";
import switchLog from "./captures/l1-switch.json";
import headerLog from "./captures/l1-header.json";
import sidebarLog from "./captures/l1-sidebar.json";
import dashLog from "./captures/l1-dash.json";
import settingsLog from "./captures/l1-settings.json";
import teamLog from "./captures/l1-team.json";
import usageLog from "./captures/l1-usage.json";
import subscriptionLog from "./captures/l1-subscription.json";

const HOST = "platform.autommerce.com";
const KICKER = "Getting started";

const logo: Part = {
  name: "logo",
  dur: 120,
  node: <LogoOpen lesson="01" />,
  sfx: [
    { name: "whoosh", at: 2, volume: 0.42 },
    { name: "whip", at: 16, volume: 0.32 },
    { name: "ding", at: 50, volume: 0.3 },
  ],
};

const courseMap = (v: Vo) =>
  slidePart("course-map", "l1-intro", v, (s) => (
    <CourseMapSlide at={[s + v.at("l1-intro", "First, getting started"), s + v.at("l1-intro", "Then Catalog Intelligence"), s + v.at("l1-intro", "And finally, the agents")]} />
  ));

const signin = (v: Vo) =>
  screenPart(
    "signin",
    {
      log: signinLog as CaptureLog,
      url: `${HOST}/login`,
      label: "Lesson 1 · Your account",
      cuts: [{ from: "start+0.3", to: "click:signin+0.9" }],
      camera: [{ at: "move:google", box: ["move:google", "click:password", "spot:forgot"], zoom: 1.9 }],
      callouts: [
        { at: "move:google", until: "click:email", box: "move:google", label: "Sign in with Google" },
        { at: "spot:forgot", until: "click:signin", box: "spot:forgot", label: "Reset your password", side: "right" },
      ],
      vo: [
        {
          id: "l1-signin",
          anchors: [
            { phrase: "Sign in with Google", at: "move:google" },
            { phrase: "Forgot your password", at: "move:forgot" },
          ],
        },
      ],
    },
    v
  );

const workspaceWhat = (v: Vo) =>
  slidePart("workspace-what", "l1-workspace-what", v, (s) => (
    <WorkspaceStoreSlide
      groupAt={s + v.at("l1-workspace-what", "Think of it as one store")}
      at={["catalog projects", "categories", "team", "agents"].map((p) => s + v.at("l1-workspace-what", p))}
    />
  ));

const createWorkspace = (v: Vo) =>
  screenPart(
    "create-workspace",
    {
      log: createLog as CaptureLog,
      url: [
        { at: "start", url: `${HOST}/workspaces` },
        { at: "mark:form-0.3", url: `${HOST}/workspaces/new` },
        { at: "mark:dashboard-0.4", url: `${HOST}/w/acme-electronics` },
      ],
      label: "Lesson 1 · Your first workspace",
      cuts: [
        { from: "start+0.3", to: "click:new-workspace+0.5" },
        { from: "mark:form-0.3", to: "click:create+0.5" },
        { from: "mark:dashboard-0.4", to: "end" },
      ],
      camera: [
        { at: "mark:form", box: "spot:form", zoom: 1.9 },
        { at: "mark:dashboard", box: null },
      ],
      callouts: [
        { at: "move:new-workspace", until: "click:new-workspace+0.5", box: "move:new-workspace", label: "New Workspace" },
        { at: "typed:name", until: "click:cms", box: "spot:slug", label: "Fills in by itself" },
        // The menu's "Available now" rows (Shopify and WooCommerce) sit under the logged Shopify item.
        { at: "spot:cms-menu", until: "click:shopify", box: { x: 819, y: 257, w: 248, h: 76 }, label: "Shopify or WooCommerce" },
      ],
      vo: [
        {
          id: "l1-workspace-create",
          anchors: [
            { phrase: "create a new one", at: "click:new-workspace" },
            { phrase: "Give the workspace a name", at: "click:name" },
            { phrase: "choose your platform", at: "click:cms" },
            { phrase: "Add a short description", at: "click:desc" },
            { phrase: "then create the workspace", at: "click:create" },
          ],
        },
      ],
    },
    v
  );

/** Lesson 1, first minute: logo, the course map, signing in, what a workspace is, creating one. */
export function firstMinuteParts(v: Vo): Part[] {
  return [
    logo,
    courseMap(v),
    chapterCard("ch1", KICKER, 1, "Your account", "Sign in with Google, or with your email.", KeyRound),
    signin(v),
    chapterCard("ch2", KICKER, 2, "Your first workspace", "One workspace for each store.", Building2),
    workspaceWhat(v),
    createWorkspace(v),
  ];
}

const BEDS: Bed[] = [
  { file: "music/norm/raising-me-higher.mp3", from: "logo", to: "signin", level: 0.55, fadeIn: 6, fadeOut: 60 },
  { file: "music/norm/focus-on-yourself.mp3", from: "ch1", to: "end", level: 0.36, fadeIn: 50, fadeOut: 45 },
];

export const FIRST_MINUTE = Object.fromEntries(
  VOICES.map((name) => {
    const v = vo(name);
    const parts = firstMinuteParts(v);
    return [name, { v, parts, a: assemble(parts, v, BEDS) }];
  })
) as Record<Voice, { v: Vo; parts: Part[]; a: ReturnType<typeof assemble> }>;

export const FirstMinute: React.FC<{ voice: Voice }> = ({ voice }) => {
  const { v, parts, a } = FIRST_MINUTE[voice];
  return <Piece parts={parts} a={a} voice={v} />;
};

// ── The rest of Lesson 1 ─────────────────────────────────────────────────────
const WS = `${HOST}/w/acme-electronics`;

const switching = (v: Vo) =>
  screenPart(
    "switch",
    {
      log: switchLog as CaptureLog,
      url: [
        { at: "start", url: WS },
        { at: "mark:workspaces+0.7", url: `${HOST}/workspaces` },
        { at: "mark:back-0.4", url: WS },
      ],
      label: "Lesson 1 · Switching workspaces",
      cuts: [
        { from: "start+0.5", to: "click:all+0.3" },
        { from: "mark:workspaces+0.7", to: "click:acme-card+0.4" },
        { from: "mark:back-0.4", to: "end" },
      ],
      camera: [
        { at: "click:switcher", box: "spot:menu", zoom: 1.9 },
        { at: "mark:workspaces+0.7", box: null },
        { at: "click:user-menu", box: "spot:user-menu", zoom: 2 },
      ],
      callouts: [
        { at: "spot:menu", until: "click:all", box: "move:all", label: "All workspaces", side: "right" },
        { at: "move:acme-card", until: "click:acme-card+0.4", box: "move:acme-card", label: "Pick one" },
        { at: "move:switch-item", until: "mark:close", box: "move:switch-item", label: "Switch Workspace", side: "left" },
      ],
      // A client workspace's own description shows on its card; only workspace names may be seen.
      blurs: [{ from: "click:all", to: "click:acme-card+0.4", box: { x: 886, y: 300, w: 302, h: 26 } }],
      vo: [
        {
          id: "l1-switch",
          anchors: [
            { phrase: "Click the name at the top", at: "click:switcher" },
            { phrase: "or open All workspaces", at: "mark:workspaces+0.75" },
            { phrase: "and pick one", at: "click:acme-card" },
            { phrase: "The same list is in your user menu", at: "click:user-menu" },
          ],
        },
      ],
    },
    v
  );

const header = (v: Vo) =>
  screenPart(
    "header",
    {
      log: headerLog as CaptureLog,
      url: WS,
      label: "Lesson 1 · The header",
      cuts: [{ from: "start+0.4", to: "end" }],
      camera: [
        { at: "move:logo", box: ["move:logo", "move:workspace"], zoom: 2 },
        { at: "move:messages", box: ["move:messages", "move:user-menu"], zoom: 2.1 },
        { at: "click:user-menu", box: "spot:user-menu", zoom: 2 },
      ],
      callouts: [
        { at: "move:logo", until: "move:workspace", box: "move:logo", label: "Home" },
        { at: "move:workspace", until: "move:messages", box: "move:workspace", label: "Your workspace" },
        { at: "move:messages", until: "move:theme", box: "move:messages", label: "Messages" },
        { at: "click:theme", until: "click:theme-back", box: "move:theme", label: "Light or dark" },
        { at: "move:signout", until: "mark:close", box: "move:signout", label: "Sign out", side: "left" },
      ],
      vo: [
        {
          id: "l1-header",
          anchors: [
            { phrase: "The logo takes you home", at: "move:logo" },
            { phrase: "Next to it", at: "move:workspace" },
            { phrase: "On the right, Messages", at: "move:messages" },
            { phrase: "Then light or dark mode", at: "click:theme" },
            { phrase: "and your user menu", at: "click:user-menu" },
          ],
        },
      ],
    },
    v
  );

const PALETTE = { x: 530, y: 160, w: 540, h: 140 };

const sidebar = (v: Vo) =>
  screenPart(
    "sidebar",
    {
      log: sidebarLog as CaptureLog,
      url: WS,
      label: "Lesson 1 · The sidebar",
      cuts: [{ from: "start+0.4", to: "end" }],
      camera: [
        { at: "move:search", box: ["move:search", "move:Categories"], zoom: 2 },
        { at: "mark:palette", box: PALETTE, zoom: 1.9 },
        { at: "mark:palette-close", box: ["move:Dashboard", "move:Categories"], zoom: 2 },
        { at: "mark:agents", box: ["move:Vera", "move:Meta Ads"], zoom: 2 },
        { at: "mark:workspace", box: ["move:Team", "move:Subscription"], zoom: 2 },
      ],
      callouts: [
        { at: "move:search", until: "mark:palette", box: "move:search", label: "Control K", side: "right" },
        { at: "move:Catalog Intelligence", until: "mark:agents", box: ["move:Catalog Intelligence", "move:Categories"], label: "Catalog", side: "right" },
        { at: "mark:agents", until: "mark:workspace", box: ["move:Vera", "move:Meta Ads"], label: "Agents", side: "right" },
        { at: "mark:workspace", until: "end", box: ["move:Team", "move:Subscription"], label: "Workspace", side: "right" },
      ],
      vo: [
        {
          id: "l1-sidebar-1",
          anchors: [
            { phrase: "At the top, Search", at: "move:search" },
            { phrase: "press Control K", at: "mark:palette" },
            { phrase: "Then your Dashboard", at: "move:Dashboard" },
            { phrase: "Catalog Intelligence, for supplier", at: "move:Catalog Intelligence" },
            { phrase: "and Categories", at: "move:Categories" },
          ],
        },
        {
          id: "l1-sidebar-2",
          anchors: [
            { phrase: "Under Agents", at: "move:Vera" },
            { phrase: "plus the Google Ads", at: "move:Google Ads" },
            { phrase: "And under Workspace", at: "move:Team" },
          ],
        },
      ],
    },
    v
  );

const CARDS = { x: 366, y: 312, w: 1116, h: 156 };

const dashboard = (v: Vo) =>
  screenPart(
    "dashboard",
    {
      log: dashLog as CaptureLog,
      url: WS,
      label: "Lesson 1 · The dashboard",
      cuts: [{ from: "start+0.4", to: "end" }],
      camera: [
        { at: "spot:attention", box: "spot:attention", zoom: 1.5 },
        { at: "mark:numbers", box: CARDS, zoom: 1.4 },
        { at: "spot:agents", box: "spot:agents", zoom: 1.6 },
        { at: "spot:runs", box: "spot:runs", zoom: 1.6 },
        { at: "spot:taxonomy", box: "spot:taxonomy", zoom: 1.5 },
        { at: "move:new-import", box: ["move:new-import", "move:ask-vera"], zoom: 2.1 },
      ],
      callouts: [
        { at: "move:connect", until: "mark:numbers", box: "move:connect", label: "Takes you straight there", side: "left" },
        { at: "move:taxonomy", until: "mark:up", box: "spot:taxonomy" },
        { at: "move:new-import", until: "end", box: ["move:new-import", "move:ask-vera"] },
      ],
      vo: [
        {
          id: "l1-dash-1",
          anchors: [
            { phrase: "Needs your attention", at: "spot:attention" },
            { phrase: "each with a button", at: "move:connect" },
          ],
        },
        {
          id: "l1-dash-2",
          anchors: [
            { phrase: "Below that, your numbers", at: "mark:numbers" },
            { phrase: "Then your agents", at: "move:agents" },
            { phrase: "your latest catalog runs", at: "move:runs" },
            { phrase: "and a shortcut", at: "move:taxonomy" },
            { phrase: "Two buttons at the top", at: "move:new-import" },
          ],
        },
      ],
    },
    v
  );

const SCOPES = { x: 489, y: 560, w: 622, h: 290 };

const settings = (v: Vo) =>
  screenPart(
    "settings",
    {
      log: settingsLog as CaptureLog,
      url: `${WS}/settings`,
      label: "Lesson 1 · Settings and your store",
      cuts: [{ from: "start+0.4", to: "end" }],
      camera: [
        { at: "spot:general", box: "spot:general", zoom: 1.4 },
        { at: "mark:integrations", box: "spot:integrations", zoom: 1.4 },
        { at: "click:connect", box: "spot:providers", zoom: 1.7 },
        { at: "mark:shopify", box: "spot:token", zoom: 1.4 },
        { at: "mark:scopes#2", box: SCOPES, zoom: 1.5 },
        { at: "click:back", box: "spot:providers", zoom: 1.7 },
        { at: "mark:woo", box: "spot:woo-form", zoom: 1.2 },
      ],
      callouts: [
        { at: "move:connect", until: "click:connect+0.3", box: "move:connect", label: "Connect", side: "left" },
        { at: "move:token", until: "mark:scopes", box: "move:token", label: "Admin API access token" },
        { at: "move:wp-pass", until: "mark:close", box: "move:wp-pass", label: "Application password, not your login" },
      ],
      vo: [
        {
          id: "l1-settings-1",
          anchors: [
            { phrase: "Under General", at: "move:name" },
            { phrase: "Under Integrations", at: "mark:integrations" },
          ],
        },
        {
          id: "l1-settings-2",
          anchors: [
            { phrase: "For Shopify", at: "click:shopify" },
            { phrase: "and an Admin API", at: "move:token" },
            { phrase: "with the permissions listed", at: "mark:scopes#2" },
          ],
        },
        {
          id: "l1-settings-3",
          anchors: [
            { phrase: "For WooCommerce", at: "click:woo" },
            { phrase: "your WordPress username", at: "move:wp-user" },
          ],
        },
      ],
    },
    v
  );

const team = (v: Vo) =>
  screenPart(
    "team",
    {
      log: teamLog as CaptureLog,
      url: `${WS}/team`,
      label: "Lesson 1 · Team",
      cuts: [{ from: "start+0.4", to: "end" }],
      camera: [
        { at: "click:invite", box: "spot:invite-form", zoom: 1.4 },
        { at: "mark:roles", box: "spot:roles", zoom: 1.35 },
      ],
      callouts: [
        { at: "move:role", until: "move:send", box: "move:role", label: "Pick a role" },
        { at: "move:send", until: "mark:to-roles", box: "move:send", label: "Send invite" },
      ],
      vo: [
        {
          id: "l1-team",
          anchors: [
            { phrase: "Type an email", at: "click:email" },
            { phrase: "pick a role", at: "click:role" },
            { phrase: "and send the invite", at: "move:send" },
            { phrase: "There are four roles", at: "mark:roles" },
          ],
        },
      ],
    },
    v
  );

const usage = (v: Vo) =>
  screenPart(
    "usage",
    {
      log: usageLog as CaptureLog,
      url: `${WS}/usage`,
      label: "Lesson 1 · Usage",
      cuts: [{ from: "start+0.4", to: "end" }],
      camera: [
        { at: "spot:uses", box: "spot:uses", zoom: 1.4 },
        { at: "spot:log", box: "spot:log", zoom: 1.3 },
      ],
      vo: [
        {
          id: "l1-usage",
          anchors: [
            { phrase: "what uses credits", at: "spot:uses" },
            { phrase: "and a log of every transaction", at: "spot:log" },
          ],
        },
      ],
    },
    v
  );

const PLANS = { x: 300, y: 370, w: 1240, h: 420 };

const subscription = (v: Vo) =>
  screenPart(
    "subscription",
    {
      log: subscriptionLog as CaptureLog,
      url: `${WS}/subscription`,
      label: "Lesson 1 · Subscription",
      cuts: [
        { from: "start+0.4", to: "mark:down-0.4" },
        { from: "mark:top+0.6", to: "end" },
      ],
      camera: [
        { at: "move:yearly", box: PLANS, zoom: 1.3 },
        { at: "move:billing", box: "move:billing", zoom: 2 },
      ],
      callouts: [
        { at: "click:yearly", until: "move:pro", box: { x: 840, y: 380, w: 180, h: 34 }, label: "Monthly or yearly" },
        { at: "move:billing", until: "end", box: "move:billing", label: "Manage Billing", side: "left" },
      ],
      vo: [
        {
          id: "l1-subscription",
          anchors: [
            { phrase: "switches between monthly", at: "click:yearly" },
            { phrase: "and manages billing", at: "move:billing" },
          ],
        },
      ],
    },
    v
  );

const L1_RECAP = [
  { icon: KeyRound, text: "Sign in" },
  { icon: Building2, text: "One workspace per store" },
  { icon: ArrowLeftRight, text: "Switch workspaces" },
  { icon: PanelTop, text: "The header" },
  { icon: MapIcon, text: "The sidebar" },
  { icon: LayoutDashboard, text: "Your dashboard" },
  { icon: Settings, text: "Settings and your store" },
  { icon: Users, text: "Team and roles" },
];

const outro1 = (v: Vo): Part => {
  const lead = 30;
  return {
    name: "outro",
    dur: 330,
    node: (
      <Outro
        logoAt={210}
        cardsAt={20}
        cardEvery={6}
        lineAt={100}
        copy={{
          kicker: "Lesson 1 · Getting started",
          headline: "Your platform,",
          fire: "ready to work.",
          recap: L1_RECAP,
          line: "Next: Catalog Intelligence and Categories.",
          complete: "Lesson 01 complete  ·  Getting started",
        }}
      />
    ),
    enter: "fade",
    vo: [{ id: "l1-outro", at: lead }],
    sfx: [{ name: "ding", at: 210, volume: 0.3 }],
  };
};

export function lesson1Parts(v: Vo): Part[] {
  return [
    ...firstMinuteParts(v),
    chapterCard("ch3", KICKER, 3, "Switching workspaces", "Every store in one list.", ArrowLeftRight),
    switching(v),
    chapterCard("ch4", KICKER, 4, "The header", "With you on every page.", PanelTop),
    header(v),
    chapterCard("ch5", KICKER, 5, "The sidebar", "Your map of the platform.", MapIcon),
    sidebar(v),
    chapterCard("ch6", KICKER, 6, "The dashboard", "Your morning briefing.", LayoutDashboard),
    dashboard(v),
    chapterCard("ch7", KICKER, 7, "Settings and your store", "Connect Shopify or WooCommerce.", Settings),
    settings(v),
    chapterCard("ch8", KICKER, 8, "Team", "Invite people, give them a role.", Users),
    team(v),
    chapterCard("ch9", KICKER, 9, "Usage", "Where your credits go.", BarChart3),
    usage(v),
    chapterCard("ch10", KICKER, 10, "Subscription", "Plans and billing.", CreditCard),
    subscription(v),
    outro1(v),
  ];
}

export const LESSON1 = Object.fromEntries(
  VOICES.map((name) => {
    const v = vo(name);
    const parts = lesson1Parts(v);
    return [name, { v, parts, a: assemble(parts, v, lessonBeds(parts, "ch1", [BEDS[0]])) }];
  })
) as Record<Voice, { v: Vo; parts: Part[]; a: ReturnType<typeof assemble> }>;

export const Lesson1: React.FC<{ voice: Voice }> = ({ voice }) => {
  const { v, parts, a } = LESSON1[voice];
  return <Piece parts={parts} a={a} voice={v} />;
};
