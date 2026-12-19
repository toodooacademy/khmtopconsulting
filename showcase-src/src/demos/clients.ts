import { createElement, type ComponentType } from "react";
import { LiveEmbed } from "../components/LiveEmbed";
import type { ClientSpec, DemoDef, DemoProps } from "./types";

const browser = { w: 1280, h: 800 };
const tablet = { w: 1024, h: 720 };

const specs: ClientSpec[] = [
  {
    id: "clover",
    name: "Clover Avenue Booster",
    summary: "A bilingual family hub for a school booster club: giving, events, volunteers, and the shop.",
    details:
      "Families can give, buy event tickets, sign up to volunteer, bid in the silent auction, book photos, and shop spirit wear. Sponsors, the newsletter, meeting minutes, and the budget sit alongside an admin dashboard. English and Spanish.",
    category: "schools-parents",
    categoryLabel: "Schools & parent groups",
    platform: "web",
    frame: "browser",
    url: "clover-booster-demo.onrender.com",
    liveUrl: "https://clover-booster-demo.onrender.com/",
    featured: true,
    accent: "#1f8a4c",
  },
  {
    id: "school-menu",
    name: "School menu",
    summary: "Breakfast, lunch, and afterschool in day or week view, across 10 languages.",
    details:
      "A visual school menu for breakfast, lunch, and afterschool. Switch between the day, the week, and a compare view. The interface is offered in 10 languages. This is a concept with sample data, in an LAUSD-style layout.",
    category: "schools",
    categoryLabel: "Schools",
    platform: "web",
    frame: "browser",
    url: "school-menu-app-preview.onrender.com",
    liveUrl: "https://school-menu-app-preview.onrender.com/lausd/",
    views: [
      { label: "Day", url: "https://school-menu-app-preview.onrender.com/lausd/" },
      { label: "Week", url: "https://school-menu-app-preview.onrender.com/lausd/?view=week" },
      { label: "Compare", url: "https://school-menu-app-preview.onrender.com/lausd/compare" },
    ],
    note: "Concept with sample data",
    accent: "#1d4ed8",
  },
  {
    id: "grace-harbor",
    name: "Grace Harbor Community Church",
    summary: "Livestream, plan a visit, sermons, groups, giving, and prayer — with Spanish.",
    details:
      "Service times and the livestream, Plan a Visit, sermons, events, groups, kids and youth, giving, and prayer requests. A Spanish option is included, and staff have an admin view.",
    category: "churches",
    categoryLabel: "Churches & nonprofits",
    platform: "web",
    frame: "browser",
    url: "toodooacademy.github.io",
    liveUrl: "https://toodooacademy.github.io/app-trailers/church-demo/",
    accent: "#1e3a5f",
  },
  {
    id: "chua-phat-to",
    name: "Chùa Phật Tổ",
    summary: "A Vietnamese and English temple site: ceremonies, teachings, youth, and charity.",
    details:
      "Ceremonies, teachings, the youth group, the kitchen and charity work, and ways to volunteer. The site reads in Vietnamese and English.",
    category: "churches",
    categoryLabel: "Churches & nonprofits",
    platform: "web",
    frame: "browser",
    url: "agency-landing-preview.onrender.com",
    liveUrl: "https://agency-landing-preview.onrender.com/demos/chuaphatto/",
    accent: "#9a3412",
  },
  {
    id: "rfid",
    name: "RFID jewelry inventory",
    summary: "UHF RFID counts, a keyboard-reader field, CSV paste, and a simulation.",
    details:
      "Count jewelry with UHF RFID. Scan into the keyboard-reader field, paste a CSV, or run the simulation. Try the sample tag “WINDOW BOX 5”.",
    category: "business",
    categoryLabel: "Business tools",
    platform: "web",
    frame: "browser",
    url: "toodooacademy.github.io",
    liveUrl: "https://toodooacademy.github.io/app-trailers/rfid-demo/",
    accent: "#334155",
  },
  {
    id: "robinson",
    name: "Robinson Pharma",
    summary: "A supplement manufacturer concept: catalog, capabilities, campus, and a quote.",
    details:
      "A concept site for a supplement manufacturer. Walk the catalog and capabilities, see the campus, and send a quote request.",
    category: "business",
    categoryLabel: "Business",
    platform: "web",
    frame: "browser",
    url: "agency-landing-preview.onrender.com",
    liveUrl: "https://agency-landing-preview.onrender.com/demos/robinsonpharma/",
    note: "Concept",
    accent: "#0f766e",
  },
  {
    id: "toodoo-music",
    name: "toodoo Music",
    summary: "Pick an instrument and join class with a teacher’s code.",
    details:
      "A music-room hub. Choose piano, Orff, xylophone, guitar, ukulele, bass, violin, recorder, or drums, then join with a teacher’s class code.",
    category: "education",
    categoryLabel: "Education apps",
    platform: "web",
    frame: "browser",
    url: "toodoo-music.pages.dev",
    liveUrl: "https://toodoo-music.pages.dev/",
    accent: "#6d28d9",
  },
  {
    id: "toodoo-piano",
    name: "toodoo Keys: Piano",
    summary: "Falling-note practice that listens to a real piano, for teachers and students.",
    details:
      "Notes fall toward the keyboard. The app listens to a real piano. Teachers and students each have a mode.",
    category: "education",
    categoryLabel: "Education apps",
    platform: "web",
    frame: "browser",
    url: "toodoo-piano-demo.pages.dev",
    liveUrl: "https://toodoo-piano-demo.pages.dev/",
    accent: "#111111",
  },
  {
    id: "toodoo-orff",
    name: "toodoo Orff",
    summary: "Kids play along on a xylophone. Teachers assign homework and see the stars.",
    details:
      "A play-along for the Orff xylophone. Teachers assign homework and can see accuracy, practice time, and stars.",
    category: "education",
    categoryLabel: "Education apps",
    platform: "mobile",
    frame: "tablet",
    url: "toodoo-orff-demo.pages.dev",
    liveUrl: "https://toodoo-orff-demo.pages.dev/",
    accent: "#c2410c",
  },
  {
    id: "glow-guitar",
    name: "Glow Guitar",
    summary: "A glowing fretboard for guitar practice at school or at home.",
    details: "Follow the glow on the fretboard. Built for practice that a student can do without a teacher in the room.",
    category: "education",
    categoryLabel: "Education apps",
    platform: "web",
    frame: "browser",
    url: "toodoo-guitar-glow.pages.dev",
    liveUrl: "https://toodoo-guitar-glow.pages.dev/",
    accent: "#f59e0b",
  },
];

function bind(spec: ClientSpec): DemoDef {
  const Component: ComponentType<DemoProps> = ({ interactive }) => createElement(LiveEmbed, { interactive, spec });
  return {
    id: spec.id,
    name: spec.name,
    platform: spec.platform,
    frame: spec.frame,
    design: spec.frame === "tablet" ? tablet : browser,
    url: spec.url,
    summary: spec.summary,
    kind: "client",
    category: spec.category,
    categoryLabel: spec.categoryLabel,
    featured: spec.featured,
    details: spec.details,
    liveUrl: spec.liveUrl,
    views: spec.views,
    note: spec.note,
    accent: spec.accent,
    Component,
  };
}

export const clientDemos: DemoDef[] = specs.map(bind);
