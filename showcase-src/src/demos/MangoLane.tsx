import { useState } from "react";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type Item = { id: string; name: string; price: number; note: string; panel: string; ink: string };

const menu: Item[] = [
  { id: "cobb", name: "Cobb Salad", price: 15.5, note: "Chicken, egg, avocado, ranch on the side.", panel: "bg-[#2f6bff]", ink: "text-white" },
  { id: "goddess", name: "Green Goddess", price: 14.5, note: "Herbs, cucumber, pistachio, lemon.", panel: "bg-[#ffe14a]", ink: "text-[#1a1a1a]" },
  { id: "juice", name: "Cold-Pressed", price: 8, note: "Ginger citrus or leafy green. 12 oz.", panel: "bg-[#ff3b3b]", ink: "text-white" },
  { id: "acai", name: "Açaí Bowl", price: 13, note: "Berry base, coconut, cacao nibs.", panel: "bg-[#14b8a6]", ink: "text-white" },
];

type Line = { id: string; name: string; price: number; qty: number };

export function MangoLane({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"home" | "menu" | "cart">("home");
  const [openBook, setOpenBook] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const [slot, setSlot] = useState("12:30");
  const [placed, setPlaced] = useState(false);

  const add = (item: Item) => {
    setLines((prev) => {
      const found = prev.find((line) => line.id === item.id);
      if (found) return prev.map((line) => (line.id === item.id ? { ...line, qty: line.qty + 1 } : line));
      return [...prev, { id: item.id, name: item.name, price: item.price, qty: 1 }];
    });
  };

  const total = lines.reduce((sum, line) => sum + line.price * line.qty, 0);

  return (
    <div data-mode={interactive ? "live" : "preview"} className="flex h-full w-full flex-col bg-[#f4efe4] text-[#1a1a1a]">
      <header className="flex items-center justify-between px-8 py-4">
        <button type="button" onClick={() => setView("home")} className="text-sm font-semibold tracking-[0.18em]">
          MANGO LANE
        </button>
        <nav className="flex items-center gap-4 text-sm">
          <button type="button" onClick={() => setView("menu")}>Menu</button>
          <button type="button" onClick={() => setView("cart")} className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
            Pickup {lines.reduce((n, l) => n + l.qty, 0)}
          </button>
        </nav>
      </header>

      {view === "home" && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="grid flex-1 grid-cols-2 items-center px-10">
            <div>
              <p className="text-sm text-black/50">Silver Lake, Los Angeles</p>
              <h1 className="mt-2 font-['Syne'] text-[84px] font-extrabold leading-[0.86] tracking-tight">
                Big salads,
                <br />
                cold juice.
              </h1>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setOpenBook(true);
                    window.setTimeout(() => setView("menu"), 380);
                  }}
                  className="rounded-full bg-[#2f6bff] px-5 py-3 text-sm font-semibold text-white"
                >
                  See the full menu
                </button>
                <button type="button" onClick={() => setView("cart")} className="rounded-full bg-[#ffe14a] px-5 py-3 text-sm font-semibold">
                  Order pickup
                </button>
              </div>
            </div>
            <button type="button" onClick={() => setOpenBook((v) => !v)} className="relative mx-auto h-[320px] w-[420px] [perspective:900px]" aria-label="Open the menu booklet">
              <div className="absolute inset-y-6 right-6 w-[190px] rounded-r-2xl bg-[#efe4cf] shadow-xl" />
              <div
                className={cx(
                  "absolute inset-y-6 left-6 w-[200px] origin-right rounded-l-2xl bg-[#f7f1e2] shadow-2xl transition-transform duration-500",
                  openBook && "[transform:rotateY(-46deg)]",
                )}
              >
                <div className="flex h-full flex-col justify-between p-5 text-left">
                  <p className="font-['Syne'] text-3xl font-extrabold leading-none">
                    Today's
                    <br />
                    booklet
                  </p>
                  <SaladArt />
                </div>
              </div>
            </button>
          </div>
          <div className="overflow-hidden border-y border-black/10 bg-[#efe8d8]">
            <div className="marquee-track flex w-max gap-8 py-3 text-sm font-semibold uppercase tracking-[0.22em]">
              {[0, 1].map((copy) => (
                <span key={copy} className="flex gap-8">
                  <span>Green goddess</span>
                  <span>·</span>
                  <span>Cold-pressed juice</span>
                  <span>·</span>
                  <span>Cobb salad</span>
                  <span>·</span>
                  <span>Açaí bowl</span>
                  <span>·</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === "menu" && (
        <div className="grid min-h-0 flex-1 grid-cols-4">
          {menu.map((item) => (
            <article key={item.id} className={cx("flex flex-col justify-between p-6", item.panel, item.ink)}>
              <div>
                <p className="text-xs uppercase tracking-[0.16em] opacity-70">Mango Lane</p>
                <h2 className="mt-3 font-['Syne'] text-4xl font-extrabold leading-none">{item.name}</h2>
                <p className="mt-3 text-sm opacity-80">{item.note}</p>
                <FoodSketch name={item.id} />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">${item.price.toFixed(2)}</p>
                <button type="button" onClick={() => add(item)} className="rounded-full bg-black px-3 py-1.5 text-xs font-semibold text-white">
                  Add
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {view === "cart" && (
        <div className="mx-auto w-full max-w-xl px-8 py-6">
          <h2 className="font-['Syne'] text-4xl font-extrabold">Pickup order</h2>
          {placed ? (
            <p className="mt-4 rounded-2xl bg-white p-4 text-sm">
              See you at {slot}. We'll have it at the window on Sunset.
            </p>
          ) : (
            <>
              {lines.length === 0 && <p className="mt-3 text-sm text-black/50">Your bag is empty. The menu is four colors wide.</p>}
              <ul className="mt-4 space-y-2">
                {lines.map((line) => (
                  <li key={line.id} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm">
                    <span>{line.name}</span>
                    <span className="flex items-center gap-3">
                      <button type="button" aria-label={`Less ${line.name}`} onClick={() => setLines((prev) => prev.flatMap((item) => (item.id === line.id ? (item.qty > 1 ? [{ ...item, qty: item.qty - 1 }] : []) : [item])))}>
                        −
                      </button>
                      {line.qty}
                      <button type="button" aria-label={`More ${line.name}`} onClick={() => setLines((prev) => prev.map((item) => (item.id === line.id ? { ...item, qty: item.qty + 1 } : item)))}>
                        +
                      </button>
                      <span className="w-14 text-right">${(line.price * line.qty).toFixed(2)}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm font-semibold">Pickup window</p>
              <div className="mt-2 flex gap-2">
                {["12:15", "12:30", "12:45", "1:00"].map((time) => (
                  <button key={time} type="button" onClick={() => setSlot(time)} className={cx("rounded-full px-3 py-1.5 text-sm", slot === time ? "bg-black text-white" : "bg-white")}>
                    {time}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!lines.length}
                onClick={() => setPlaced(true)}
                className="mt-5 rounded-full bg-[#2f6bff] px-5 py-3 text-sm font-semibold text-white disabled:opacity-40"
              >
                Place pickup · ${total.toFixed(2)}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function SaladArt() {
  return (
    <svg viewBox="0 0 140 90" className="h-24 w-full" aria-hidden>
      <ellipse cx="70" cy="58" rx="52" ry="22" fill="#f0d48a" />
      <circle cx="48" cy="48" r="14" fill="#6fbf4a" />
      <circle cx="70" cy="42" r="16" fill="#3d9a40" />
      <circle cx="92" cy="50" r="13" fill="#8bc34a" />
      <circle cx="62" cy="56" r="6" fill="#e15b4a" />
      <circle cx="84" cy="40" r="5" fill="#f2c14e" />
    </svg>
  );
}

function FoodSketch({ name }: { name: string }) {
  if (name === "juice") {
    return (
      <svg viewBox="0 0 120 80" className="mt-6 h-20" aria-hidden>
        <path d="M40 10 h40 l-6 58 h-28z" fill="rgba(255,255,255,.35)" />
        <path d="M44 28 h32 l-4 36 h-24z" fill="#ffd1a8" />
      </svg>
    );
  }
  if (name === "acai") {
    return (
      <svg viewBox="0 0 120 80" className="mt-6 h-20" aria-hidden>
        <ellipse cx="60" cy="48" rx="36" ry="16" fill="rgba(255,255,255,.3)" />
        <circle cx="46" cy="40" r="8" fill="#7a2f6b" />
        <circle cx="64" cy="36" r="9" fill="#5b214e" />
        <circle cx="78" cy="42" r="6" fill="#f2d27a" />
      </svg>
    );
  }
  return <SaladArt />;
}
