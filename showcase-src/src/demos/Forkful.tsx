import { useEffect, useState } from "react";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type Dish = { id: string; name: string; price: number; note: string };
type Restaurant = {
  id: string;
  name: string;
  kind: string;
  meta: string;
  fee: string;
  rating: string;
  img: string;
  cats: string[];
  deal?: string;
  menu: Dish[];
};

const spots: Restaurant[] = [
  {
    id: "katsu",
    name: "Katsu Sando",
    kind: "Japanese · Ramen",
    meta: "25–35 min",
    fee: "$0 delivery",
    rating: "4.8",
    img: photo.ramen,
    cats: ["Deals", "Healthy"],
    deal: "20% off",
    menu: [
      { id: "tono", name: "Tonkotsu Ramen", price: 16.49, note: "Pork broth, chashu, egg" },
      { id: "miso", name: "Spicy Miso Ramen", price: 16.49, note: "Chili oil, corn, bamboo" },
      { id: "sando", name: "Katsu Sando", price: 13.99, note: "Pork cutlet, cabbage, milk bread" },
    ],
  },
  {
    id: "stack",
    name: "Stack House",
    kind: "Burgers",
    meta: "20–30 min",
    fee: "$0 delivery",
    rating: "4.7",
    img: photo.burger,
    cats: ["Burgers", "Deals"],
    deal: "Free fries",
    menu: [
      { id: "smash", name: "Smash Burger", price: 12.5, note: "Double patty, pickles" },
      { id: "shack", name: "Shroom Stack", price: 13.5, note: "Swiss, grilled onion" },
    ],
  },
  {
    id: "hana",
    name: "Hana Counter",
    kind: "Sushi",
    meta: "30–40 min",
    fee: "$1.99 delivery",
    rating: "4.9",
    img: photo.sushi,
    cats: ["Sushi"],
    menu: [
      { id: "set", name: "Chef's set", price: 24, note: "8 pieces, miso" },
      { id: "roll", name: "Citrus roll", price: 14, note: "Hamachi, yuzu" },
    ],
  },
  {
    id: "ember",
    name: "Ember Slice",
    kind: "Pizza",
    meta: "25–35 min",
    fee: "$0 delivery",
    rating: "4.6",
    img: photo.pizza,
    cats: ["Pizza", "Deals"],
    menu: [
      { id: "marg", name: "Margherita", price: 16, note: "Basil, olive oil" },
      { id: "pep", name: "Pepperoni cup", price: 18, note: "Hot honey" },
    ],
  },
  {
    id: "green",
    name: "Green Circuit",
    kind: "Healthy",
    meta: "15–25 min",
    fee: "$0 delivery",
    rating: "4.5",
    img: photo.poke,
    cats: ["Healthy"],
    menu: [
      { id: "bowl", name: "Citrus bowl", price: 14.5, note: "Greens, seeds, chili" },
    ],
  },
];

type Line = { id: string; name: string; price: number; qty: number };

export function Forkful({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"home" | "menu" | "track">("home");
  const [cat, setCat] = useState("All");
  const [saved, setSaved] = useState<string[]>(["katsu"]);
  const [spotId, setSpotId] = useState("katsu");
  const [tab, setTab] = useState("Popular");
  const [lines, setLines] = useState<Line[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [details, setDetails] = useState(false);
  const spot = spots.find((s) => s.id === spotId) ?? spots[0]!;
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const total = lines.reduce((n, l) => n + l.price * l.qty, 0);

  useEffect(() => {
    if (!interactive || view !== "track") return;
    const t = window.setInterval(() => setStep((s) => Math.min(3, s + 1)), 2800);
    return () => window.clearInterval(t);
  }, [interactive, view]);

  const add = (dish: Dish) => {
    setLines((prev) => {
      const found = prev.find((l) => l.id === dish.id);
      if (found) return prev.map((l) => (l.id === dish.id ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, qty: 1 }];
    });
  };

  const list = spots.filter((s) => cat === "All" || cat === "Saved" ? (cat === "Saved" ? saved.includes(s.id) : true) : s.cats.includes(cat) || (cat === "Deals" && s.deal));

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative flex h-full w-full flex-col bg-[#10120f] text-white">
      {view === "home" && (
        <div className="demo-scroll min-h-0 flex-1 overflow-y-auto pb-20">
          <div className="relative h-52">
            <Img src={photo.burger} alt="" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#10120f] via-black/20 to-black/30" />
            <div className="absolute left-4 top-12 text-xs text-white/80">418 Cedar Ave</div>
            <h1 className="absolute bottom-4 left-4 right-4 text-[28px] font-semibold leading-tight">
              Tonight, I'll eat
              <span className="block text-[#c6f54a]">something amazing</span>
            </h1>
          </div>
          <div className="px-4">
            <label className="flex items-center gap-2 rounded-2xl bg-white/10 px-3 py-3 text-sm">
              ⌕
              <input placeholder="Search restaurants or cuisines" aria-label="Search" className="w-full bg-transparent outline-none placeholder:text-white/40" />
            </label>
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {["All", "Deals", "Burgers", "Sushi", "Pizza", "Healthy", "Saved"].map((item) => (
                <button key={item} type="button" onClick={() => setCat(item)} className={cx("shrink-0 rounded-full px-3 py-1.5 text-xs", cat === item ? "bg-[#c6f54a] text-black" : "bg-white/10")}>
                  {item}
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm font-semibold">Just for you</p>
            <ul className="mt-2 space-y-3">
              {list.map((item) => (
                <li key={item.id}>
                  <article className="overflow-hidden rounded-3xl bg-[#1a1d16]">
                    <button type="button" onClick={() => { setSpotId(item.id); setTab("Popular"); setView("menu"); }} className="block w-full text-left">
                      <div className="relative h-32">
                        <Img src={item.img} alt="" className="h-full w-full object-cover" />
                        {item.deal && <span className="absolute left-3 top-3 rounded-full bg-[#c6f54a] px-2 py-0.5 text-[11px] font-semibold text-black">{item.deal}</span>}
                      </div>
                    </button>
                    <div className="flex items-start justify-between px-3 py-3">
                      <button type="button" onClick={() => { setSpotId(item.id); setView("menu"); }} className="text-left">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-xs text-white/50">
                          {item.kind} · ★ {item.rating} · {item.meta} · {item.fee}
                        </p>
                      </button>
                      <button
                        type="button"
                        aria-label={saved.includes(item.id) ? `Unsave ${item.name}` : `Save ${item.name}`}
                        onClick={() => setSaved((prev) => (prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]))}
                        className={cx("text-lg", saved.includes(item.id) ? "text-[#ff5a7a]" : "text-white/40")}
                      >
                        ♥
                      </button>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {view === "menu" && (
        <div className="demo-scroll relative min-h-0 flex-1 overflow-y-auto pb-24">
          <div className="relative h-48">
            <Img src={spot.img} alt="" className="h-full w-full object-cover" />
            <button type="button" onClick={() => setView("home")} className="absolute left-4 top-12 rounded-full bg-black/60 px-3 py-1 text-xs">
              Back
            </button>
          </div>
          <div className="px-4 pt-3">
            <h2 className="text-2xl font-semibold">{spot.name}</h2>
            <p className="text-xs text-white/55">
              {spot.kind} · ★ {spot.rating} · {spot.fee}
            </p>
            <div className="mt-3 flex gap-3 text-sm">
              {["Popular", "Ramen", "Donburi", "Sides", "Drinks"].map((item) => (
                <button key={item} type="button" onClick={() => setTab(item)} className={cx("pb-1", tab === item ? "border-b-2 border-[#c6f54a] font-semibold" : "text-white/50")}>
                  {item}
                </button>
              ))}
            </div>
            <ul className="mt-3 space-y-2">
              {(tab === "Popular" || tab === "Ramen" ? spot.menu : [{ id: "side", name: `${tab} special`, price: 6.5, note: "Ask the kitchen" }]).map((dish) => (
                <li key={dish.id} className="flex items-center justify-between rounded-2xl bg-[#1a1d16] px-3 py-3">
                  <div>
                    <p className="text-sm font-semibold">{dish.name}</p>
                    <p className="text-xs text-white/45">{dish.note}</p>
                    <p className="mt-1 text-sm">${dish.price.toFixed(2)}</p>
                  </div>
                  <button type="button" aria-label={`Add ${dish.name}`} onClick={() => add(dish)} className="grid h-8 w-8 place-items-center rounded-full bg-[#c6f54a] text-lg font-bold text-black">
                    +
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {view === "track" && (
        <div className="demo-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-12">
          <p className="text-xs text-[#c6f54a]">Help</p>
          <h2 className="text-3xl font-semibold">On the way!</h2>
          <p className="text-sm text-white/70">Arriving in {Math.max(6, 24 - step * 6)} min</p>
          <div className="relative mt-4 h-48 overflow-hidden rounded-3xl bg-[#d7e2c8]">
            <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden>
              <rect width="320" height="180" fill="#d5e4c4" />
              <rect x="20" y="20" width="70" height="40" fill="#b7c8a4" />
              <rect x="200" y="30" width="80" height="36" fill="#c3b48a" />
              <rect x="40" y="110" width="90" height="40" fill="#9db48a" />
              <path d="M30 150 C 80 140, 120 40, 180 70 S 260 130, 300 50" fill="none" stroke="#1c1c1c" strokeWidth="4" />
              <circle r="7" fill="#c6f54a" stroke="#111" className="courier-ride" style={{ offsetPath: "path('M30 150 C 80 140, 120 40, 180 70 S 260 130, 300 50')" }}>
                <title>Courier</title>
              </circle>
            </svg>
            <div className="absolute bottom-3 left-3 rounded-full bg-black/80 px-2 py-1 text-[11px]">Courier on bike</div>
          </div>
          <ol className="mt-4 grid grid-cols-4 gap-1 text-center text-[10px]">
            {["Confirmed", "Preparing", "On the way", "Delivered"].map((label, i) => (
              <li key={label} className={cx("rounded-full py-1", i <= step ? "bg-[#c6f54a] text-black" : "bg-white/10")}>
                {label}
              </li>
            ))}
          </ol>
          <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#1a1d16] px-3 py-3">
            <div>
              <p className="text-sm font-semibold">Alex · 4.9</p>
              <p className="text-xs text-white/50">Your courier · bike</p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs">Call</span>
          </div>
          <button type="button" onClick={() => setDetails((v) => !v)} className="mt-3 w-full rounded-2xl bg-[#1a1d16] px-3 py-3 text-left text-sm">
            Order details · ${total.toFixed(2)}
            {details && (
              <ul className="mt-2 space-y-1 text-xs text-white/70">
                {lines.map((line) => (
                  <li key={line.id}>
                    {line.qty}× {line.name}
                  </li>
                ))}
              </ul>
            )}
          </button>
          {step === 3 && (
            <button type="button" onClick={() => { setView("home"); setLines([]); setStep(0); }} className="mt-3 w-full rounded-full bg-[#c6f54a] py-3 text-sm font-semibold text-black">
              Done
            </button>
          )}
        </div>
      )}

      {count > 0 && view !== "track" && (
        <button type="button" onClick={() => setCartOpen(true)} className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-full bg-[#c6f54a] px-4 py-3 text-sm font-semibold text-black">
          <span>View cart · {count}</span>
          <span>${total.toFixed(2)}</span>
        </button>
      )}

      {cartOpen && (
        <div className="absolute inset-0 z-20 grid items-end bg-black/50">
          <div className="rounded-t-3xl bg-[#171a14] p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Your cart</p>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Close cart">
                ×
              </button>
            </div>
            <ul className="mt-3 space-y-2 text-sm">
              {lines.map((line) => (
                <li key={line.id} className="flex justify-between">
                  <span>
                    {line.qty}× {line.name}
                  </span>
                  <span>${(line.price * line.qty).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setCartOpen(false);
                setStep(0);
                setView("track");
              }}
              className="mt-4 w-full rounded-full bg-[#c6f54a] py-3 text-sm font-semibold text-black"
            >
              Place order · ${total.toFixed(2)}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
