import type { ComponentType } from "react";

export type DemoProps = {
  /** When false, the demo is a live thumbnail: visible, but not interactive. */
  interactive?: boolean;
};

export type Platform = "web" | "mobile";
export type FrameKind = "browser" | "phone" | "tablet";
export type DemoKind = "concept" | "client";

export type Category =
  | "schools-parents"
  | "schools"
  | "churches"
  | "business"
  | "education"
  | "web"
  | "mobile";

export type LiveView = { label: string; url: string };

export type ClientSpec = {
  id: string;
  name: string;
  summary: string;
  details: string;
  category: Category;
  categoryLabel: string;
  platform: Platform;
  frame: FrameKind;
  url: string;
  liveUrl: string;
  views?: LiveView[];
  featured?: boolean;
  note?: string;
  accent: string;
  thumbnail?: string;
};

export type DemoDef = {
  id: string;
  name: string;
  platform: Platform;
  frame: FrameKind;
  design: { w: number; h: number };
  url: string;
  summary: string;
  kind: DemoKind;
  category: Category;
  categoryLabel: string;
  featured?: boolean;
  /** When true, this demo is one of the scrolling hero samples. */
  heroFeatured?: boolean;
  /** Longer client-facing copy, shown on the embed and the fallback. */
  details?: string;
  /** Real site. Present only for live client builds. */
  liveUrl?: string;
  views?: LiveView[];
  /** Shown as a small label, e.g. sample-data concepts. */
  note?: string;
  accent?: string;
  Component: ComponentType<DemoProps>;
};
