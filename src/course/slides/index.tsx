import React from "react";
import {
  BarChart3,
  Bot,
  Building2,
  Camera,
  CreditCard,
  Crown,
  Eye,
  FolderTree,
  Image as ImageIcon,
  Images,
  LayoutDashboard,
  Link2,
  Megaphone,
  MessagesSquare,
  Palette,
  Pencil,
  Rocket,
  ScanSearch,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Target,
  Users,
  Wand2,
} from "lucide-react";
import { CardSlide } from "./CardSlide";
import { AccuracyLoopSlide, ParentVariantSlide } from "./Diagrams";

export { AccuracyLoopSlide, ParentVariantSlide };

/** Each slide takes the frames its cards land on, so they can follow the narration. */
type At = number[];

export const CourseMapSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="Autommerce OS · The course"
    title="Three lessons, from the inside"
    fire={["inside"]}
    appear={at}
    cards={[
      { icon: Rocket, tag: "Lesson 1", title: "Getting started", line: "Your account, your workspace and the screens you use every day." },
      { icon: Sparkles, tag: "Lesson 2", title: "Catalog Intelligence", line: "Supplier sheets in, store-ready product data out." },
      { icon: Bot, tag: "Lesson 3", title: "The agents", line: "Agents that work on your store and your ads." },
    ]}
  />
);

export const WorkspaceStoreSlide: React.FC<{ groupAt: number; at: At }> = ({ groupAt, at }) => (
  <CardSlide
    kicker="Workspaces"
    title="One workspace is one store"
    fire={["one", "store"]}
    appear={at}
    group={{ icon: Store, title: "Acme Electronics", sub: "· Shopify", at: groupAt }}
    cards={[
      { icon: Sparkles, title: "Catalog projects" },
      { icon: FolderTree, title: "Categories" },
      { icon: Users, title: "Team" },
      { icon: Bot, title: "Agents" },
    ]}
  />
);

export const SidebarMapSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="The sidebar"
    title="Your map of the platform"
    fire={["map"]}
    appear={at}
    columns={4}
    cards={[
      { icon: Search, title: "Search", line: "Control K, jump anywhere." },
      { icon: LayoutDashboard, title: "Dashboard", line: "What needs you today." },
      { icon: Sparkles, title: "Catalog", line: "Catalog Intelligence and Categories." },
      { icon: Bot, title: "Agents", line: "Vera, Google Ads and Meta Ads." },
    ]}
  />
);

export const RolesSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="Team roles"
    title="Four roles, clear limits"
    fire={["clear"]}
    appear={at}
    cards={[
      { icon: Crown, title: "Owner", line: "Full control, billing included." },
      { icon: ShieldCheck, title: "Admin", line: "Runs the workspace, except billing and roles." },
      { icon: Pencil, title: "Editor", line: "Runs the tools and edits the catalog." },
      { icon: Eye, title: "Viewer", line: "Opens the pages, changes nothing." },
    ]}
  />
);

export const ModesMapSlide: React.FC<{ at: At; toolsAt: number }> = ({ at, toolsAt }) => (
  <CardSlide
    kicker="Catalog Intelligence"
    title="Five modes, one sheet"
    fire={["one", "sheet"]}
    appear={[...at, toolsAt, toolsAt + 5]}
    columns={4}
    cards={[
      { icon: Sparkles, title: "Enrichment", line: "Any column you ask for." },
      { icon: FolderTree, title: "Categorize", line: "Into your own categories." },
      { icon: Link2, title: "Source Finder", line: "The product's real pages." },
      { icon: ImageIcon, title: "Image Finder", line: "The product's real photos." },
      { icon: ScanSearch, title: "Lens Source Checker", line: "Search by image." },
      { icon: Images, tag: "Tool", title: "Products Gallery", line: "Full image sets." },
      { icon: Wand2, tag: "Tool", title: "Products Visualizer", line: "Visual descriptions." },
    ]}
  />
);

export const GalleryModesSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="Products Gallery"
    title="Find it, or generate it"
    fire={["generate"]}
    appear={at}
    columns={2}
    cards={[
      { icon: Search, title: "Scraping", line: "Finds the real gallery that already exists online." },
      { icon: Camera, title: "Generate", line: "New shots from the product photo, in your brand's style." },
    ]}
  />
);

export const AgentsPatternSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="The agents"
    title="Chat on the left, work on the right"
    fire={["work"]}
    appear={at}
    cards={[
      { icon: ShoppingBag, title: "Vera", line: "Your store agent." },
      { icon: Target, title: "Google Ads", line: "Campaigns and Merchant Center." },
      { icon: Megaphone, title: "Meta Ads", line: "Campaigns and creative." },
    ]}
  />
);

export const GoogleAdsSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="Google Ads agent"
    title="Campaigns and Merchant Center"
    fire={["Merchant", "Center"]}
    appear={at}
    columns={3}
    cards={[
      { icon: Rocket, title: "Plans" },
      { icon: CreditCard, title: "Budgets" },
      { icon: Search, title: "Keyword research" },
      { icon: Pencil, title: "Ad copy" },
      { icon: ShieldCheck, title: "Audits" },
      { icon: BarChart3, title: "Performance reports" },
    ]}
  />
);

export const MetaAdsSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="Meta Ads agent"
    title="Facebook and Instagram"
    fire={["Instagram"]}
    appear={at}
    columns={4}
    cards={[
      { icon: Megaphone, title: "Campaigns" },
      { icon: Users, title: "Audiences" },
      { icon: CreditCard, title: "Budgets" },
      { icon: Palette, title: "Creative" },
    ]}
  />
);

export const RecapSlide: React.FC<{ at: At }> = ({ at }) => (
  <CardSlide
    kicker="Autommerce OS"
    title="One catalog, one category tree"
    fire={["one"]}
    appear={at}
    cards={[
      { icon: Building2, title: "Workspace and settings", line: "Your store, your team, your plan." },
      { icon: Sparkles, title: "Catalog Intelligence", line: "Your product data, done." },
      { icon: MessagesSquare, title: "Agents", line: "For your store and your ads." },
    ]}
  />
);

/** Every slide with sample timing, for checking the look in the Studio. */
export const SLIDE_PREVIEWS: Array<{ id: string; node: React.ReactNode }> = [
  { id: "CourseMap", node: <CourseMapSlide at={[20, 40, 60]} /> },
  { id: "WorkspaceStore", node: <WorkspaceStoreSlide groupAt={16} at={[30, 38, 46, 54]} /> },
  { id: "SidebarMap", node: <SidebarMapSlide at={[20, 30, 40, 50]} /> },
  { id: "Roles", node: <RolesSlide at={[20, 30, 40, 50]} /> },
  { id: "ModesMap", node: <ModesMapSlide at={[20, 26, 32, 38, 44]} toolsAt={60} /> },
  { id: "GalleryModes", node: <GalleryModesSlide at={[20, 40]} /> },
  { id: "AgentsPattern", node: <AgentsPatternSlide at={[20, 30, 40]} /> },
  { id: "GoogleAds", node: <GoogleAdsSlide at={[20, 26, 32, 38, 44, 50]} /> },
  { id: "MetaAds", node: <MetaAdsSlide at={[20, 28, 36, 44]} /> },
  { id: "Recap", node: <RecapSlide at={[20, 34, 48]} /> },
  { id: "ParentVariant", node: <ParentVariantSlide parentAt={20} variantsAt={50} handleAt={80} /> },
  { id: "AccuracyLoop", node: <AccuracyLoopSlide chipsAt={[20, 30, 40]} engineAt={60} resultAt={90} /> },
];
