import { createElement, type ComponentType } from "react";
import { LiveEmbed } from "../components/LiveEmbed";
import site from "../content/site.json";
import type { ClientSpec, DemoDef, DemoProps } from "./types";
import { LenaUgc } from "./LenaUgc";
import { Visura } from "./Visura";
import { FittingRoom } from "./FittingRoom";
import { AeroRail } from "./AeroRail";
import { MangoLane } from "./MangoLane";
import { Halcyon } from "./Halcyon";
import { Sorrel } from "./Sorrel";
import { Zest } from "./Zest";
import { Forkful } from "./Forkful";
import { SoundSprouts } from "./SoundSprouts";
import { Nexora } from "./Nexora";
import { Stayora } from "./Stayora";
import { Pivot } from "./Pivot";
import { Hopscotch } from "./Hopscotch";
import { Stackd } from "./Stackd";
import { Marigold } from "./Marigold";
import { Lantern } from "./Lantern";
import { SignalSoul } from "./SignalSoul";
import { Sable } from "./Sable";

const browser = { w: 1280, h: 800 };
const phone = { w: 390, h: 844 };
const tablet = { w: 1024, h: 720 };

const concepts: Array<Omit<DemoDef, "kind" | "category" | "categoryLabel">> = [
  {
    id: "lena-ugc",
    name: "Lena UGC",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "lena.studio",
    summary: "Creator portfolio for beauty and lifestyle brands",
    Component: LenaUgc,
  },
  {
    id: "visura",
    name: "Visura",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "visura.film",
    summary: "Cinematic film and series house",
    Component: Visura,
  },
  {
    id: "fitting-room",
    name: "Fitting Room",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "fittingroom.shop",
    summary: "Outfit builder that dresses the form",
    Component: FittingRoom,
  },
  {
    id: "aerorail",
    name: "AeroRail",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "aerorail.travel",
    summary: "High-speed rail, from search to seat",
    Component: AeroRail,
  },
  {
    id: "mango-lane",
    name: "Mango Lane",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "mangolane.cafe",
    summary: "Salads and cold-pressed juice in Silver Lake",
    Component: MangoLane,
  },
  {
    id: "halcyon",
    name: "Halcyon",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "halcyon.studio",
    summary: "Design studio that leads with the work",
    Component: Halcyon,
  },
  {
    id: "sorrel",
    name: "Sorrel",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "sorrel.health",
    summary: "Personal health dashboard",
    Component: Sorrel,
  },
  {
    id: "zest",
    name: "Zest",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "zest.app",
    summary: "Rides, with a pull-cord light switch",
    Component: Zest,
  },
  {
    id: "forkful",
    name: "Forkful",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "forkful.app",
    summary: "Dinner delivery, from craving to courier",
    Component: Forkful,
  },
  {
    id: "soundsprouts",
    name: "SoundSprouts",
    platform: "mobile",
    frame: "tablet",
    design: tablet,
    url: "soundsprouts.app",
    summary: "Speech practice that feels like play",
    Component: SoundSprouts,
  },
  {
    id: "nexora",
    name: "Nexora AI",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "nexora.ai",
    summary: "A team of agents you can actually start",
    Component: Nexora,
  },
  {
    id: "stayora",
    name: "Stayora",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "stayora.app",
    summary: "Stays, saved and booked",
    Component: Stayora,
  },
  {
    id: "pivot",
    name: "Pivot",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "pivot.community",
    summary: "A community feed with a radial react menu",
    Component: Pivot,
  },
  {
    id: "hopscotch",
    name: "Hopscotch",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "hopscotch.delivery",
    summary: "Courier hops, from sign-in to the door",
    Component: Hopscotch,
  },
  {
    id: "stackd",
    name: "Stack'd",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "stackd.app",
    summary: "Glossy stacks you can swipe and size",
    Component: Stackd,
  },
  {
    id: "marigold",
    name: "Marigold",
    platform: "mobile",
    frame: "phone",
    design: phone,
    url: "marigold.market",
    summary: "A pastel grocery run through checkout",
    Component: Marigold,
  },
  {
    id: "lantern",
    name: "Lantern",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "lantern.bar",
    summary: "A crimson dining room and cocktail bar",
    Component: Lantern,
  },
  {
    id: "signal-soul",
    name: "Signal & Soul",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "signalandsoul.studio",
    summary: "A poster series that unfolds into focus",
    Component: SignalSoul,
  },
  {
    id: "sable",
    name: "Sable",
    platform: "web",
    frame: "browser",
    design: browser,
    url: "sable.studio",
    summary: "A pendulum that wipes the headline",
    Component: Sable,
  },
];

const conceptById = Object.fromEntries(concepts.map((demo) => [demo.id, demo.Component]));

export const demos: DemoDef[] = [...site.demos]
  .filter((entry) => entry.visible)
  .sort((a, b) => a.order - b.order)
  .flatMap((entry): DemoDef[] => {
    const design = entry.frame === "phone" ? phone : entry.frame === "tablet" ? tablet : browser;
    const shared = {
      id: entry.id,
      name: entry.name,
      platform: entry.platform as DemoDef["platform"],
      frame: entry.frame as DemoDef["frame"],
      category: entry.category as DemoDef["category"],
      categoryLabel: entry.categoryLabel,
      summary: entry.summary,
      details: entry.details,
      url: entry.url,
      liveUrl: entry.liveUrl,
      views: entry.views,
      featured: entry.featured,
      heroFeatured: Boolean(entry.heroFeatured),
      note: entry.note,
      accent: entry.accent,
      design,
    };
    if (entry.kind === "concept") {
      const Component = conceptById[entry.id];
      if (!Component) return [];
      return [{ ...shared, kind: "concept", Component }];
    }
    const spec: ClientSpec = {
      ...shared,
      details: entry.details || entry.summary,
      thumbnail: entry.thumbnail,
    };
    const Component: ComponentType<DemoProps> = ({ interactive }) => createElement(LiveEmbed, { interactive, spec });
    return [{ ...shared, kind: "client", Component }];
  });
