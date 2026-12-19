import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type Poster = {
  id: string;
  tab: "Awareness" | "Concepts" | "Stories";
  kicker: string;
  title: string;
  body: string;
  img: string;
  ink: string;
  paper: string;
};

const posters: Poster[] = [
  { id: "air", tab: "Awareness", kicker: "Air", title: "THE AIR IS A ROOM", body: "We share the same ceiling. The series treats the sky as interior design — something a city can furnish or neglect.", img: photo.poster2, ink: "#f4f7ff", paper: "#123a86" },
  { id: "heat", tab: "Awareness", kicker: "Heat", title: "HOLD THE HEAT", body: "Shade, water, and a timetable. A poster about the hours a sidewalk becomes a decision.", img: photo.poster1, ink: "#1a1208", paper: "#f2c14e" },
  { id: "listen", tab: "Concepts", kicker: "Civic", title: "A CITY THAT LISTENS", body: "Meetings drawn like concerts. The concept asks who gets a microphone and who gets an echo.", img: photo.poster7, ink: "#f7f4ef", paper: "#0e2a4a" },
  { id: "water", tab: "Awareness", kicker: "Water", title: "WATER HAS A MEMORY", body: "A coast that keeps receipts. The image is a shoreline; the type is the invoice.", img: photo.poster4, ink: "#062033", paper: "#d7f1f6" },
  { id: "quiet", tab: "Stories", kicker: "Quiet", title: "QUIET IS A RIGHT", body: "A story from a night shift and a bird that still bothers to sing over a freeway.", img: photo.poster5, ink: "#f6f1e8", paper: "#1c2430" },
  { id: "feed", tab: "Stories", kicker: "Food", title: "FEED THE BLOCK", body: "A block party as infrastructure. The poster is a menu and a map of who cooked.", img: photo.poster6, ink: "#2a120c", paper: "#f6d7c3" },
  { id: "walk", tab: "Concepts", kicker: "Transit", title: "THE LONG WALK HOME", body: "Last buses, lit sidewalks, and the dignity of arriving without a favor.", img: photo.poster3, ink: "#f4f7ff", paper: "#16351f" },
  { id: "light", tab: "Concepts", kicker: "Housing", title: "LEAVE THE LIGHT ON", body: "A window as a policy. The series ends on a porch light that is not a metaphor.", img: photo.poster8, ink: "#1a120c", paper: "#f3e7c8" },
];

const tabs = ["Overview", "Awareness", "Concepts", "Stories"] as const;

export function SignalSoul({ interactive = false }: DemoProps) {
  const [tab, setTab] = useState<(typeof tabs)[number]>("Overview");
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const list = posters.filter((p) => tab === "Overview" || p.tab === tab);
  const safe = index % list.length;
  const detail = posters.find((p) => p.id === open);

  useEffect(() => {
    setIndex(0);
  }, [tab]);

  useEffect(() => {
    if (interactive || open) return;
    const t = window.setInterval(() => setIndex((i) => i + 1), 2400);
    return () => window.clearInterval(t);
  }, [interactive, open, list.length, tab]);

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#071642] via-[#0c2f86] to-[#07122e] text-white">
      <header className="flex items-center justify-between px-8 py-4">
        <p className="text-sm font-semibold tracking-[0.18em]">SIGNAL & SOUL</p>
        <nav className="flex gap-2 text-xs">
          {tabs.map((item) => (
            <button key={item} type="button" onClick={() => setTab(item)} className={cx("rounded-full px-3 py-1", tab === item ? "bg-white text-[#0c2f86]" : "text-white/70")}>
              {item}
            </button>
          ))}
        </nav>
      </header>
      <div className="px-8">
        <h1 className="font-serif text-4xl leading-tight">Conceptual Ad Series</h1>
        <div className="mt-2 flex gap-2 text-[11px]">
          {["Series 01", `${list.length} posters`, "Social & environmental"].map((badge) => (
            <span key={badge} className="rounded-full bg-white/10 px-2 py-1 ring-1 ring-white/15">
              {badge}
            </span>
          ))}
        </div>
      </div>
      <div className="relative mt-2 flex flex-1 items-center justify-center">
        <button type="button" aria-label="Previous poster" onClick={() => setIndex((i) => (i - 1 + list.length) % list.length)} className="absolute left-6 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/10">
          ‹
        </button>
        <div className="relative h-[430px] w-[760px]" style={{ perspective: "1400px" }}>
          {[-2, -1, 0, 1, 2].map((offset) => {
            const item = list[(safe + offset + list.length * 4) % list.length]!;
            const abs = Math.abs(offset);
            const flat = offset === 0;
            return (
              <motion.button
                key={`${item.id}-${offset}`}
                type="button"
                onClick={() => (flat ? setOpen(item.id) : setIndex((i) => i + offset))}
                animate={{
                  x: offset * 190,
                  rotateY: offset * -26,
                  rotate: flat ? 0 : offset * 7,
                  scale: flat ? 1 : 0.58,
                  zIndex: 10 - abs,
                }}
                transition={{ type: "spring", stiffness: 220, damping: 26 }}
                className="absolute left-1/2 top-6 w-[250px] -translate-x-1/2 overflow-hidden text-left shadow-2xl"
                style={{
                  borderRadius: flat ? 16 : 46,
                  transformStyle: "preserve-3d",
                  height: 340,
                  background: item.paper,
                  filter: flat ? "none" : "contrast(1.05) saturate(0.9)",
                }}
              >
                <Img src={item.img} alt="" className={cx("h-40 w-full object-cover", !flat && "scale-110 blur-[0.3px]")} />
                {!flat && <Crumple />}
                <div className="p-3" style={{ color: item.ink }}>
                  <p className="text-[10px] uppercase tracking-[0.16em] opacity-70">{item.kicker}</p>
                  <p className="font-display text-2xl leading-[0.9]">{item.title}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
        <button type="button" aria-label="Next poster" onClick={() => setIndex((i) => (i + 1) % list.length)} className="absolute right-6 z-20 grid h-10 w-10 place-items-center rounded-full bg-white/10">
          ›
        </button>
      </div>
      <p className="px-8 pb-4 text-center text-xs text-white/60">Click a side poster to bring it forward. Click the flat one to read it.</p>
      {detail && (
        <div className="absolute inset-0 z-30 grid grid-cols-2 bg-[#07122e]">
          <Img src={detail.img} alt="" className="h-full w-full object-cover" />
          <div className="flex flex-col justify-center px-10" style={{ background: detail.paper, color: detail.ink }}>
            <p className="text-xs uppercase tracking-[0.18em] opacity-70">{detail.tab} · {detail.kicker}</p>
            <h2 className="mt-2 font-display text-5xl leading-[0.9]">{detail.title}</h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed">{detail.body}</p>
            <button type="button" onClick={() => setOpen(null)} className="mt-6 w-max rounded-full bg-black/80 px-4 py-2 text-sm text-white">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Crumple() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background:
          "radial-gradient(circle at 20% 30%, rgba(255,255,255,.18), transparent 28%), radial-gradient(circle at 70% 60%, rgba(0,0,0,.25), transparent 32%), radial-gradient(circle at 40% 80%, rgba(255,255,255,.12), transparent 24%)",
        mixBlendMode: "overlay",
      }}
    />
  );
}
