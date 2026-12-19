import { useState } from "react";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type Cat = "Movies" | "TV Series" | "Editors Pick" | "Interviews";

const titles = [
  { id: "ash", name: "Ash & Cedar", kind: "Movie" as const, rating: "8.6", time: "2h 14m", year: "2026", img: photo.forest, blurb: "A cartographer disappears into a forest that redraws itself every night.", pick: true },
  { id: "tide", name: "The Long Tide", kind: "Movie" as const, rating: "8.1", time: "1h 58m", year: "2025", img: photo.ocean, blurb: "Two sisters race a storm to return a lighthouse lens before the coast goes dark.", pick: true },
  { id: "harbor", name: "Glass Harbor", kind: "Series" as const, rating: "8.4", time: "6 episodes", year: "2026", img: photo.city, blurb: "A night ferry becomes the only honest room in a city of glass.", pick: false },
  { id: "sun", name: "Low Red Sun", kind: "Movie" as const, rating: "7.9", time: "2h 02m", year: "2024", img: photo.desert, blurb: "A survey crew finds a town that exists only at dusk.", pick: true },
  { id: "marlow", name: "Marlow's Keep", kind: "Series" as const, rating: "8.8", time: "8 episodes", year: "2025", img: photo.mountains, blurb: "An archivist inherits a fortress and the letters it never sent.", pick: false },
  { id: "orchard", name: "Night Orchard", kind: "Movie" as const, rating: "7.6", time: "1h 44m", year: "2026", img: photo.night, blurb: "Fruit that ripens only under floodlights, and the family that guards it.", pick: false },
  { id: "white", name: "White Meridian", kind: "Series" as const, rating: "8.2", time: "5 episodes", year: "2023", img: photo.snow, blurb: "Scientists wintering at a station that starts answering the radio.", pick: true },
];

const interviews = [
  { who: "Inez Calder", role: "Director, Ash & Cedar", quote: "We shot the forest like a character that refuses eye contact." },
  { who: "Jonah Pell", role: "DP, The Long Tide", quote: "Every frame is a weather report. If the light is polite, we waited." },
  { who: "Amina Shah", role: "Showrunner, Glass Harbor", quote: "The ferry is the living room. The city is the argument." },
];

export function Visura({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"home" | "browse" | "detail" | "interviews">("home");
  const [cat, setCat] = useState<Cat>("Movies");
  const [detailId, setDetailId] = useState(titles[0]!.id);
  const [trailer, setTrailer] = useState(false);
  const [playing, setPlaying] = useState(false);
  const detail = titles.find((t) => t.id === detailId) ?? titles[0]!;

  const openBrowse = (next: Cat) => {
    setCat(next);
    setView("browse");
  };

  const filtered = titles.filter((t) => {
    if (cat === "Movies") return t.kind === "Movie";
    if (cat === "TV Series") return t.kind === "Series";
    if (cat === "Editors Pick") return t.pick;
    return true;
  });

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative h-full w-full overflow-hidden bg-[#07080c] text-white">
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent px-8 py-4">
        <button type="button" onClick={() => setView("home")} className="text-lg font-semibold tracking-[0.18em]">
          VISURA
        </button>
        <nav className="flex items-center gap-5 text-sm text-white/80">
          <button type="button" onClick={() => setView("home")} className={cx(view === "home" && "text-white")}>
            Home
          </button>
          <button type="button" onClick={() => openBrowse("Movies")}>Movies</button>
          <button type="button" onClick={() => openBrowse("TV Series")}>TV Series</button>
          <button type="button" onClick={() => openBrowse("Editors Pick")}>Editors Pick</button>
          <button type="button" onClick={() => setView("interviews")}>Interviews</button>
        </nav>
      </header>

      {view === "home" && (
        <div className="relative h-full" onMouseMove={() => undefined}>
          <HeroStill
            img={photo.redwood}
            interactive={interactive}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/30" />
          <div className="absolute bottom-16 left-12 max-w-xl">
            <p className="text-xs uppercase tracking-[0.28em] text-white/70">Featured · {titles[0]!.rating} · {titles[0]!.time}</p>
            <h1 className="mt-3 font-serif text-7xl leading-[0.9] tracking-tight">
              Step Into.
              <span className="block italic">Another World.</span>
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80">{titles[0]!.blurb}</p>
            <div className="mt-6 flex gap-3">
              <button type="button" onClick={() => setTrailer(true)} className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black">
                ▶ Play trailer
              </button>
              <button
                type="button"
                onClick={() => {
                  setDetailId(titles[0]!.id);
                  setView("detail");
                }}
                className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-semibold ring-1 ring-white/30"
              >
                More info
              </button>
            </div>
          </div>
        </div>
      )}

      {view === "browse" && (
        <div className="demo-scroll h-full overflow-y-auto px-8 pb-10 pt-20">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-4xl">{cat}</h2>
            <div className="flex gap-2">
              {(["Movies", "TV Series", "Editors Pick"] as Cat[]).map((item) => (
                <button key={item} type="button" onClick={() => setCat(item)} className={cx("rounded-full px-3 py-1 text-xs", cat === item ? "bg-white text-black" : "bg-white/10")}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 grid grid-cols-4 gap-4">
            {filtered.map((title) => (
              <button
                key={title.id}
                type="button"
                onClick={() => {
                  setDetailId(title.id);
                  setView("detail");
                }}
                className="group overflow-hidden rounded-2xl bg-white/5 text-left"
              >
                <div className="relative h-36">
                  <Img src={title.img} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[11px]">{title.rating}</span>
                </div>
                <div className="p-3">
                  <p className="font-medium">{title.name}</p>
                  <p className="text-xs text-white/50">{title.kind} · {title.time}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {view === "detail" && (
        <div className="demo-scroll h-full overflow-y-auto">
          <div className="relative h-[380px]">
            <Img src={detail.img} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-black/30 to-black/40" />
            <div className="absolute bottom-8 left-10">
              <p className="text-xs uppercase tracking-[0.22em] text-white/70">{detail.kind} · {detail.year} · {detail.time}</p>
              <h2 className="font-serif text-6xl">{detail.name}</h2>
              <p className="mt-2 text-sm text-white/80">Rated {detail.rating}</p>
            </div>
          </div>
          <div className="grid grid-cols-[1.4fr_.8fr] gap-8 px-10 py-8">
            <div>
              <p className="max-w-xl text-lg leading-relaxed text-white/85">{detail.blurb}</p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60">
                Shot across the Pacific coast with a cast of unknowns and one very patient forest. Visura presents it the way it was cut: slow, close, and a little too quiet.
              </p>
              <button type="button" onClick={() => setTrailer(true)} className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black">
                ▶ Play trailer
              </button>
            </div>
            <aside className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
              <p className="text-xs uppercase tracking-[0.16em] text-white/50">Also in this world</p>
              <ul className="mt-3 space-y-2">
                {titles
                  .filter((t) => t.id !== detail.id)
                  .slice(0, 4)
                  .map((t) => (
                    <li key={t.id}>
                      <button type="button" onClick={() => setDetailId(t.id)} className="text-left text-sm hover:underline">
                        {t.name}
                        <span className="ml-2 text-white/40">{t.rating}</span>
                      </button>
                    </li>
                  ))}
              </ul>
            </aside>
          </div>
        </div>
      )}

      {view === "interviews" && (
        <div className="demo-scroll h-full overflow-y-auto px-10 pb-10 pt-24">
          <h2 className="font-serif text-5xl">Interviews</h2>
          <div className="mt-6 grid gap-4">
            {interviews.map((item) => (
              <article key={item.who} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10">
                <p className="font-serif text-2xl italic leading-snug">“{item.quote}”</p>
                <p className="mt-3 text-sm text-white/70">
                  {item.who} · {item.role}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {trailer && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-black/80 p-10">
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-black ring-1 ring-white/15">
            <div className="relative aspect-video bg-zinc-900">
              <Img src={detail.img} alt="" className={cx("h-full w-full object-cover", playing && "animate-ken")} />
              <div className="absolute inset-0 bg-black/30" />
              <div className="absolute inset-0 grid place-items-center">
                <button type="button" onClick={() => setPlaying(true)} className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-black">
                  {playing ? "Playing" : "▶ Play"}
                </button>
              </div>
              {playing && <div className="absolute bottom-0 left-0 h-1 w-1/2 bg-white" />}
            </div>
            <div className="flex items-center justify-between px-5 py-4 text-sm">
              <p>{detail.name} · Trailer</p>
              <button
                type="button"
                onClick={() => {
                  setTrailer(false);
                  setPlaying(false);
                }}
                className="rounded-full bg-white/10 px-3 py-1"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HeroStill({ img, interactive }: { img: string; interactive: boolean }) {
  const [shift, setShift] = useState({ x: 0, y: 0 });
  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onMouseMove={
        interactive
          ? (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setShift({
                x: (e.clientX - r.left) / r.width - 0.5,
                y: (e.clientY - r.top) / r.height - 0.5,
              });
            }
          : undefined
      }
    >
      <Img
        src={img}
        alt="Mist in a redwood forest"
        className="animate-ken h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ transform: `translate(${shift.x * -24}px, ${shift.y * -16}px)` }}
      >
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent" />
      </div>
    </div>
  );
}
