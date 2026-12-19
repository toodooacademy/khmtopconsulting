import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type Stay = {
  id: string;
  name: string;
  place: string;
  price: number;
  rating: string;
  kind: "Villas" | "Apartments" | "Cabins";
  img: string;
  photos: string[];
  hot?: boolean;
  beds: number;
  baths: number;
};

const stays: Stay[] = [
  { id: "maldives", name: "Luxury Beach Villa", place: "Baa Atoll, Maldives", price: 299, rating: "4.9", kind: "Villas", img: photo.maldives, photos: [photo.maldives, photo.pool, photo.interior], hot: true, beds: 4, baths: 3 },
  { id: "bali", name: "Rice Terrace House", place: "Ubud, Bali", price: 180, rating: "4.8", kind: "Villas", img: photo.bali, photos: [photo.villa, photo.interior, photo.pool], beds: 3, baths: 2 },
  { id: "paris", name: "Left Bank Apartment", place: "Paris, France", price: 240, rating: "4.7", kind: "Apartments", img: photo.paris, photos: [photo.paris, photo.interior, photo.villa2], beds: 2, baths: 1 },
  { id: "dubai", name: "Marina Sky Flat", place: "Dubai, UAE", price: 210, rating: "4.6", kind: "Apartments", img: photo.dubai, photos: [photo.dubai, photo.villa2, photo.interior], beds: 2, baths: 2 },
  { id: "cabin", name: "Cedar Cabin", place: "Big Sur, California", price: 260, rating: "4.9", kind: "Cabins", img: photo.cabin, photos: [photo.cabin, photo.beach, photo.interior], beds: 3, baths: 2 },
];

const slides = [
  { title: "Live Like a Local", body: "Handpicked homes in the places locals love most.", img: photo.villa, cta: "Get started" },
  { title: "Travel Smarter Today", body: "Save favourites, plan trips, and pay in a single tap.", img: photo.beach, cta: "Start exploring" },
  { title: "Find Your Dream Stay", body: "Villas, apartments, and cabins with the lights already on.", img: photo.pool, cta: "Discover stays" },
];

export function Stayora({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"intro" | "home" | "detail">(interactive ? "intro" : "home");
  const [slide, setSlide] = useState(0);
  const [cat, setCat] = useState<"All" | Stay["kind"]>("All");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [active, setActive] = useState(stays[0]!.id);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [reserved, setReserved] = useState<string[]>([]);
  const stay = stays.find((s) => s.id === active) ?? stays[0]!;

  useEffect(() => {
    if (interactive || view !== "intro") return;
    const t = window.setInterval(() => setSlide((s) => (s + 1) % slides.length), 2600);
    return () => window.clearInterval(t);
  }, [interactive, view]);

  const results = stays.filter((s) => (cat === "All" || s.kind === cat) && (`${s.name} ${s.place}`.toLowerCase().includes(query.toLowerCase())));

  const open = (id: string) => {
    setActive(id);
    setPhotoIdx(0);
    setView("detail");
  };

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative h-full w-full overflow-hidden bg-white text-[#1c1430]">
      {view === "intro" && (
        <div className="relative h-full">
          <Img src={slides[slide]!.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1c1430] via-black/20 to-black/20" />
          <div className="absolute inset-x-0 bottom-0 p-6 text-white">
            <h1 className="text-4xl font-semibold leading-tight">{slides[slide]!.title}</h1>
            <p className="mt-2 text-sm text-white/80">{slides[slide]!.body}</p>
            <div className="mt-4 flex gap-1.5">
              {slides.map((item, i) => (
                <button key={item.title} type="button" aria-label={item.title} onClick={() => setSlide(i)} className={cx("h-1.5 rounded-full", i === slide ? "w-6 bg-white" : "w-1.5 bg-white/50")} />
              ))}
            </div>
            <button
              type="button"
              onClick={() => (slide < slides.length - 1 ? setSlide(slide + 1) : setView("home"))}
              className="mt-4 w-full rounded-full bg-gradient-to-r from-[#7a5cff] to-[#c084fc] py-3 text-sm font-semibold"
            >
              {slides[slide]!.cta}
            </button>
            <button type="button" onClick={() => setView("home")} className="mt-2 w-full py-1 text-xs text-white/70">
              Skip
            </button>
          </div>
        </div>
      )}

      {view === "home" && (
        <div className="demo-scroll h-full overflow-y-auto pb-6">
          <div className="px-4 pt-12">
            <p className="text-xs text-[#7a5cff]">Stayora</p>
            <h1 className="text-[26px] font-semibold leading-tight">Discover Your Perfect Stay</h1>
            <p className="text-xs text-black/45">Apartments, villas, and more</p>
            <label className="mt-3 flex items-center gap-2 rounded-2xl bg-[#f4f1fb] px-3 py-3 text-sm">
              ⌕
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search destinations" aria-label="Search destinations" className="w-full bg-transparent outline-none" />
            </label>
            <div className="mt-3 flex gap-2">
              {(["All", "Villas", "Apartments", "Cabins"] as const).map((item) => (
                <button key={item} type="button" onClick={() => setCat(item)} className={cx("rounded-full px-3 py-1.5 text-xs", cat === item ? "bg-[#7a5cff] text-white" : "bg-[#f4f1fb]")}>
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-4 space-y-3 px-4">
            {results.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-3xl bg-[#f7f5fb] shadow-sm">
                <button type="button" onClick={() => open(item.id)} className="relative block h-40 w-full">
                  <Img src={item.img} alt="" className="h-full w-full object-cover" />
                  {item.hot && <span className="absolute left-3 top-3 rounded-full bg-[#ff5a7a] px-2 py-0.5 text-[11px] font-semibold text-white">Hot Deal</span>}
                </button>
                <div className="flex items-start justify-between p-3">
                  <button type="button" onClick={() => open(item.id)} className="text-left">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-xs text-black/50">
                      {item.place} · ★ {item.rating}
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#7a5cff]">${item.price}/night</p>
                  </button>
                  <button type="button" aria-label={saved.includes(item.id) ? "Unsave" : "Save"} onClick={() => setSaved((prev) => (prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]))} className={cx("text-xl", saved.includes(item.id) ? "text-[#ff4d6a]" : "text-black/25")}>
                    ♥
                  </button>
                </div>
              </article>
            ))}
          </div>
          <div className="px-4 pt-4">
            <p className="text-sm font-semibold">Popular destinations</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[
                ["Bali", photo.bali],
                ["Paris", photo.paris],
                ["Dubai", photo.dubai],
              ].map(([name, img]) => (
                <button key={name} type="button" onClick={() => setQuery(name!)} className="overflow-hidden rounded-2xl">
                  <Img src={img!} alt="" className="h-20 w-full object-cover" />
                  <span className="block bg-[#f4f1fb] py-1 text-center text-xs">{name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === "detail" && (
        <div className="demo-scroll h-full overflow-y-auto pb-6">
          <div className="relative h-56">
            <Img src={stay.photos[photoIdx] ?? stay.img} alt="" className="h-full w-full object-cover" />
            <button type="button" onClick={() => setView("home")} className="absolute left-4 top-12 rounded-full bg-white/90 px-3 py-1 text-xs">
              Back
            </button>
            <button type="button" aria-label="Save stay" onClick={() => setSaved((prev) => (prev.includes(stay.id) ? prev.filter((id) => id !== stay.id) : [...prev, stay.id]))} className={cx("absolute right-4 top-12 grid h-8 w-8 place-items-center rounded-full bg-white", saved.includes(stay.id) ? "text-[#ff4d6a]" : "text-black/40")}>
              ♥
            </button>
            <div className="absolute bottom-3 right-3 flex gap-1">
              <button type="button" aria-label="Previous photo" onClick={() => setPhotoIdx((i) => (i + stay.photos.length - 1) % stay.photos.length)} className="rounded-full bg-white/90 px-2 py-1 text-xs">
                ‹
              </button>
              <button type="button" aria-label="Next photo" onClick={() => setPhotoIdx((i) => (i + 1) % stay.photos.length)} className="rounded-full bg-white/90 px-2 py-1 text-xs">
                ›
              </button>
            </div>
          </div>
          <div className="px-4 pt-3">
            <h2 className="text-2xl font-semibold">{stay.name}</h2>
            <p className="text-sm text-black/50">
              {stay.place} · ★ {stay.rating}
            </p>
            <div className="relative mt-3 h-36 overflow-hidden rounded-3xl bg-[#d9e7f5]">
              <svg viewBox="0 0 320 140" className="h-full w-full" aria-hidden>
                <rect width="320" height="140" fill="#d5e6f2" />
                <path d="M0 90 C 60 70, 80 110, 140 90 S 220 50, 320 80 V140 H0Z" fill="#b7d4c4" />
                <path d="M0 40 H320" stroke="white" strokeWidth="6" />
                <circle cx="180" cy="72" r="18" fill="#7a5cff" />
              </svg>
              <div className="absolute left-[46%] top-6 rounded-xl bg-white px-2 py-1 text-xs font-semibold shadow">
                ${stay.price}
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-black/70">
              A quiet place with a pool, a long table, and enough bedrooms for the whole trip. Breakfast is fruit from the garden.
            </p>
            <ul className="mt-3 grid grid-cols-4 gap-2 text-center text-[11px]">
              {[
                [`${stay.beds} Beds`, "🛏"],
                [`${stay.baths} Baths`, "🛁"],
                ["Free Wi-Fi", "📶"],
                ["Pool", "🏊"],
              ].map(([label, icon]) => (
                <li key={label} className="rounded-2xl bg-[#f4f1fb] py-2">
                  <span className="block">{icon}</span>
                  {label}
                </li>
              ))}
            </ul>
            <motion.button
              type="button"
              onClick={() => setReserved((prev) => (prev.includes(stay.id) ? prev : [...prev, stay.id]))}
              animate={{ backgroundColor: reserved.includes(stay.id) ? "#16a34a" : "#7a5cff" }}
              className="mt-4 w-full rounded-full py-3 text-sm font-semibold text-white"
            >
              {reserved.includes(stay.id) ? "Reserved" : `Book Now · $${stay.price}/night`}
            </motion.button>
          </div>
        </div>
      )}
    </div>
  );
}
