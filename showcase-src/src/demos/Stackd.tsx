import { useId, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type Food = {
  id: string;
  name: string;
  kind: "Burger" | "Sushi" | "Sides" | "Salad";
  price: number;
  rating: string;
  time: string;
  kcal: number;
  save?: string;
  blurb: string;
};

const foods: Food[] = [
  { id: "deluxe", name: "Double Deluxe Burger", kind: "Burger", price: 13.9, rating: "4.8", time: "12 min", kcal: 740, save: "18%", blurb: "Two smashed patties, house sauce, pickles." },
  { id: "garden", name: "Garden Stack Burger", kind: "Burger", price: 11.9, rating: "4.6", time: "17 min", kcal: 650, blurb: "Crisp lettuce, tomato, a patty with a little char." },
  { id: "salmon", name: "Salmon Sushi Set", kind: "Sushi", price: 16.5, rating: "4.9", time: "22 min", kcal: 540, save: "10%", blurb: "Eight pieces, ginger, a citrus dip." },
  { id: "fries", name: "Truffle Loaded Fries", kind: "Sides", price: 6.5, rating: "4.7", time: "9 min", kcal: 480, blurb: "Shoestring fries, truffle salt, aioli." },
  { id: "dragon", name: "Dragon Roll", kind: "Sushi", price: 14.2, rating: "4.8", time: "20 min", kcal: 490, blurb: "Eel, avocado, a lacquer of sweet soy." },
  { id: "caesar", name: "Grilled Caesar Salad", kind: "Salad", price: 9.4, rating: "4.5", time: "14 min", kcal: 390, blurb: "Charred romaine, parmesan, anchovy crumb." },
  { id: "dog", name: "Garden Hotdog", kind: "Sides", price: 7.2, rating: "4.4", time: "11 min", kcal: 520, blurb: "A snappy dog, mustard, pickled onion." },
];

type Line = { id: string; qty: number; double: boolean };

export function Stackd({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"home" | "discover" | "detail" | "orders">("home");
  const [cat, setCat] = useState<"All" | Food["kind"]>("All");
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState("garden");
  const [saved, setSaved] = useState<string[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [size, setSize] = useState<"Single" | "Double">("Single");
  const [qty, setQty] = useState(1);
  const [toast, setToast] = useState("");

  const food = foods.find((f) => f.id === current) ?? foods[1]!;
  const unit = size === "Double" ? food.price + 2 : food.price;
  const count = lines.reduce((n, l) => n + l.qty, 0);

  const open = (id: string) => {
    setCurrent(id);
    setSize("Single");
    setQty(1);
    setView("detail");
  };

  const add = (id: string, double = false, q = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.id === id && l.double === double);
      if (found) return prev.map((l) => (l === found ? { ...l, qty: l.qty + q } : l));
      return [...prev, { id, qty: q, double }];
    });
    const name = foods.find((f) => f.id === id)?.name ?? "Item";
    setToast(`${name} added`);
    window.setTimeout(() => setToast(""), 1400);
  };

  const shown = foods.filter((f) => (cat === "All" || f.kind === cat) && f.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative flex h-full w-full flex-col bg-gradient-to-b from-[#fff6ee] to-[#ffe7d4] text-[#3a2416]">
      <div className="demo-scroll min-h-0 flex-1 overflow-y-auto pb-20">
        {view === "home" && (
          <div className="px-4 pt-12">
            <p className="text-xs font-semibold text-[#ff6a2a]">Stack'd</p>
            <label className="mt-2 flex items-center gap-2 rounded-2xl bg-white px-3 py-3 text-sm shadow-sm">
              ⌕
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search the stack" aria-label="Search" className="w-full bg-transparent outline-none" />
            </label>
            <button type="button" onClick={() => open("deluxe")} className="mt-3 flex w-full items-center gap-3 overflow-hidden rounded-3xl bg-gradient-to-r from-[#ff8a3d] to-[#ff6a2a] p-4 text-left text-white shadow">
              <FoodGlyph kind="burger" className="h-24 w-24 shrink-0" />
              <span>
                <span className="block text-lg font-semibold leading-tight">Double Deluxe Burger</span>
                <span className="mt-1 block text-xs text-white/80">Order now · ${foods[0]!.price.toFixed(2)}</span>
              </span>
            </button>
            <div className="mt-3 flex gap-2">
              {(["All", "Burger", "Sushi", "Salad", "Sides"] as const).map((item) => (
                <button key={item} type="button" onClick={() => setCat(item)} className={cx("rounded-full px-3 py-1.5 text-xs", cat === item ? "bg-[#ff6a2a] text-white" : "bg-white")}>
                  {item}
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm font-semibold">Popular now</p>
              <button type="button" onClick={() => setView("discover")} className="text-xs font-semibold text-[#ff6a2a]">
                See all
              </button>
            </div>
            <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
              {shown.slice(0, 4).map((item) => (
                <button key={item.id} type="button" onClick={() => open(item.id)} className="w-28 shrink-0 rounded-2xl bg-white p-2 text-left shadow-sm">
                  <FoodGlyph kind={glyphKind(item.kind)} className="h-16 w-full" />
                  <p className="mt-1 text-xs font-semibold leading-tight">{item.name}</p>
                  <p className="text-[11px] text-[#ff6a2a]">${item.price.toFixed(2)}</p>
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm font-semibold">Recommended</p>
            <ul className="mt-2 space-y-2">
              {shown.map((item) => (
                <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-white p-2 shadow-sm">
                  <button type="button" onClick={() => open(item.id)} className="flex flex-1 items-center gap-2 text-left">
                    <FoodGlyph kind={glyphKind(item.kind)} className="h-14 w-14" />
                    <span>
                      <span className="block text-sm font-semibold">{item.name}</span>
                      <span className="text-[11px] text-black/45">★ {item.rating} · {item.time}</span>
                    </span>
                  </button>
                  <button type="button" onClick={() => add(item.id)} className="rounded-full bg-[#ff6a2a] px-3 py-1 text-xs font-semibold text-white">
                    Add
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {view === "discover" && (
          <div className="h-full snap-y snap-mandatory overflow-y-auto">
            {foods.map((item) => (
              <article key={item.id} className="flex h-full snap-start flex-col justify-end bg-gradient-to-b from-[#fff6ee] to-[#ffd8bf] px-5 pb-8 pt-16">
                {item.save && <span className="mb-2 w-max rounded-full bg-[#ffe14a] px-2 py-0.5 text-[11px] font-bold">Save {item.save}</span>}
                <FoodGlyph kind={glyphKind(item.kind)} className="mx-auto h-52 w-52" />
                <h2 className="mt-4 text-3xl font-semibold leading-tight">{item.name}</h2>
                <p className="text-sm text-black/55">★ {item.rating} · {item.time} · {item.kcal} kcal</p>
                <div className="mt-3 flex items-center justify-between">
                  <p className="text-xl font-bold text-[#ff6a2a]">${item.price.toFixed(2)}</p>
                  <div className="flex gap-2">
                    <button type="button" aria-label="Save" onClick={() => setSaved((prev) => (prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]))} className={cx("grid h-10 w-10 place-items-center rounded-full bg-white", saved.includes(item.id) ? "text-[#ff4d6a]" : "text-black/30")}>
                      ♥
                    </button>
                    <button type="button" onClick={() => open(item.id)} className="rounded-full bg-[#ff6a2a] px-4 text-sm font-semibold text-white">
                      + Add
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {view === "detail" && (
          <div className="px-4 pt-12">
            <button type="button" onClick={() => setView("home")} className="text-xs font-semibold text-black/50">
              Back
            </button>
            <div className="mt-2 grid place-items-center rounded-[32px] bg-white py-4 shadow-sm">
              <FoodGlyph kind={glyphKind(food.kind)} className="h-48 w-48" />
            </div>
            <h2 className="mt-3 text-2xl font-semibold">{food.name}</h2>
            <p className="text-sm text-black/55">
              ★ {food.rating} · {food.time} · {food.kcal + (size === "Double" ? 180 : 0)} kcal
            </p>
            <p className="mt-2 text-sm">{food.blurb}</p>
            <div className="mt-3 flex gap-2">
              {(["Single", "Double"] as const).map((option) => (
                <button key={option} type="button" onClick={() => setSize(option)} className={cx("rounded-full px-4 py-2 text-sm", size === option ? "bg-[#ff6a2a] text-white" : "bg-white")}>
                  {option}
                </button>
              ))}
            </div>
            <div className="mt-3 flex gap-2 text-2xl">
              {["🍞", "🥩", "🥬", "🍅", "🧀"].map((icon) => (
                <span key={icon} className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-lg">
                  {icon}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-3 rounded-full bg-white px-3 py-1">
                <button type="button" aria-label="Decrease" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span className="w-4 text-center text-sm font-semibold">{qty}</span>
                <button type="button" aria-label="Increase" onClick={() => setQty((q) => q + 1)}>
                  +
                </button>
              </div>
              <button type="button" onClick={() => add(food.id, size === "Double", qty)} className="rounded-full bg-[#ff6a2a] px-4 py-3 text-sm font-semibold text-white">
                Add · ${(unit * qty).toFixed(2)}
              </button>
            </div>
          </div>
        )}

        {view === "orders" && (
          <div className="px-4 pt-12">
            <h2 className="text-2xl font-semibold">Your stack</h2>
            {lines.length === 0 && <p className="mt-2 text-sm text-black/50">Nothing stacked yet.</p>}
            <ul className="mt-3 space-y-2">
              {lines.map((line) => {
                const item = foods.find((f) => f.id === line.id)!;
                const price = (line.double ? item.price + 2 : item.price) * line.qty;
                return (
                  <li key={`${line.id}-${line.double}`} className="flex items-center justify-between rounded-2xl bg-white px-3 py-3 text-sm">
                    <span>
                      {item.name}
                      {line.double ? " · Double" : ""} × {line.qty}
                    </span>
                    <span>${price.toFixed(2)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {view !== "discover" && (
        <nav className="absolute bottom-3 left-4 right-4 grid grid-cols-3 rounded-full bg-white/95 py-2 text-center text-[11px] shadow-lg">
          {(
            [
              ["home", "Home"],
              ["discover", "Discover"],
              ["orders", `Orders${count ? ` ${count}` : ""}`],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setView(id)} className={cx(view === id && "font-bold text-[#ff6a2a]")}>
              {label}
            </button>
          ))}
        </nav>
      )}
      {toast && (
        <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="absolute bottom-20 left-4 right-4 rounded-full bg-[#1c140f] px-4 py-2 text-center text-xs text-white">
          {toast}
        </motion.div>
      )}
    </div>
  );
}

function glyphKind(kind: Food["kind"]) {
  if (kind === "Burger") return "burger" as const;
  if (kind === "Sushi") return "sushi" as const;
  if (kind === "Salad") return "salad" as const;
  return "fries" as const;
}

function FoodGlyph({ kind, className }: { kind: "burger" | "sushi" | "fries" | "salad"; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const bun = `bun-${uid}`;
  const shine = `shine-${uid}`;
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <defs>
        <linearGradient id={bun} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd7a1" />
          <stop offset="100%" stopColor="#e39a45" />
        </linearGradient>
        <radialGradient id={shine} cx="30%" cy="30%" r="60%">
          <stop offset="0%" stopColor="white" stopOpacity="0.7" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>
      {kind === "burger" && (
        <g>
          <ellipse cx="60" cy="86" rx="40" ry="12" fill={`url(#${bun})`} />
          <rect x="24" y="70" width="72" height="14" rx="6" fill="#6b3a22" />
          <path d="M26 70 q10 -8 20 0 q8 -8 18 0 q10 -8 20 0 q8 -6 14 0" fill="#7dce55" />
          <rect x="30" y="62" width="60" height="8" rx="3" fill="#ff5a4a" />
          <path d="M22 58 h76 v8 q-38 10 -76 0z" fill="#f2c14e" />
          <path d="M24 40 q36 -28 72 0 v18 h-72z" fill={`url(#${bun})`} />
          <circle cx="46" cy="46" r="2" fill="#f4e2c0" />
          <circle cx="70" cy="44" r="2" fill="#f4e2c0" />
          <ellipse cx="48" cy="42" rx="18" ry="8" fill={`url(#${shine})`} />
        </g>
      )}
      {kind === "sushi" && (
        <g>
          <ellipse cx="36" cy="68" rx="24" ry="20" fill="#f6f0e4" />
          <ellipse cx="36" cy="58" rx="22" ry="12" fill="#ff7d6e" />
          <ellipse cx="84" cy="68" rx="24" ry="20" fill="#f6f0e4" />
          <ellipse cx="84" cy="58" rx="22" ry="12" fill="#ffb15a" />
          <ellipse cx="60" cy="78" rx="16" ry="12" fill="#2a2a2a" />
          <ellipse cx="48" cy="52" rx="12" ry="5" fill={`url(#${shine})`} />
        </g>
      )}
      {kind === "fries" && (
        <g>
          <path d="M28 58 h64 l10 40 h-84z" fill="#e23b32" />
          <rect x="38" y="22" width="10" height="52" rx="4" fill="#f2c14e" transform="rotate(-10 43 48)" />
          <rect x="54" y="16" width="10" height="58" rx="4" fill="#e0a83a" />
          <rect x="70" y="24" width="10" height="48" rx="4" fill="#f6d56a" transform="rotate(8 75 48)" />
          <ellipse cx="60" cy="52" rx="24" ry="8" fill={`url(#${shine})`} />
        </g>
      )}
      {kind === "salad" && (
        <g>
          <path d="M24 58 h72 l-8 28 h-56z" fill="#f4efe4" />
          <circle cx="48" cy="62" r="14" fill="#6fbf4a" />
          <circle cx="70" cy="58" r="16" fill="#3d9a40" />
          <circle cx="60" cy="72" r="8" fill="#e15b4a" />
          <ellipse cx="58" cy="56" rx="16" ry="6" fill={`url(#${shine})`} />
        </g>
      )}
    </svg>
  );
}
