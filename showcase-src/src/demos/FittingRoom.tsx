import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type Kind = "puffer" | "parka" | "bomber" | "fleece" | "hoodie";

type Jacket = { id: string; name: string; price: number; color: string; accent: string; kind: Kind };
type Pants = { id: string; name: string; price: number; color: string; cargo: boolean };

const jackets: Jacket[] = [
  { id: "glacier", name: "Glacier Puffer", price: 168, color: "#c5dcea", accent: "#8fb4cc", kind: "puffer" },
  { id: "night", name: "Night Puffer", price: 168, color: "#2c3138", accent: "#1b1f24", kind: "puffer" },
  { id: "signal", name: "Signal Parka", price: 188, color: "#c23b3b", accent: "#8d2424", kind: "parka" },
  { id: "trail", name: "Trail Bomber", price: 158, color: "#d9783a", accent: "#314056", kind: "bomber" },
  { id: "sand", name: "Sand Fleece", price: 128, color: "#e6d3b4", accent: "#c9b48c", kind: "fleece" },
  { id: "ink", name: "Ink Hoodie", price: 98, color: "#4c5662", accent: "#2e353e", kind: "hoodie" },
];

const pants: Pants[] = [
  { id: "black-cargo", name: "Black Cargo", price: 98, color: "#2a2a2a", cargo: true },
  { id: "stone", name: "Stone Cargo", price: 98, color: "#cbbda8", cargo: true },
  { id: "taupe", name: "Taupe Wide", price: 88, color: "#b09a82", cargo: false },
  { id: "slate", name: "Slate Relaxed", price: 84, color: "#8e949b", cargo: false },
  { id: "olive", name: "Olive Trouser", price: 92, color: "#6d7054", cargo: false },
  { id: "cream", name: "Cream Sweat", price: 78, color: "#efe6d6", cargo: false },
];

type Look = { id: string; jacket: Jacket; pants: Pants; size: string };

export function FittingRoom({ interactive = false }: DemoProps) {
  const [jacketId, setJacketId] = useState("signal");
  const [pantsId, setPantsId] = useState("black-cargo");
  const [size, setSize] = useState("M");
  const [cart, setCart] = useState<Look[]>([]);
  const [view, setView] = useState<"studio" | "cart" | "details">("studio");
  const [note, setNote] = useState("");

  const jacket = jackets.find((j) => j.id === jacketId) ?? jackets[2]!;
  const pant = pants.find((p) => p.id === pantsId) ?? pants[0]!;
  const total = useMemo(() => cart.reduce((sum, look) => sum + look.jacket.price + look.pants.price, 0), [cart]);

  const addLook = () => {
    setCart((prev) => [...prev, { id: `${jacket.id}-${pant.id}-${size}-${prev.length}`, jacket, pants: pant, size }]);
    setNote("Look added");
    window.setTimeout(() => setNote(""), 1400);
  };

  return (
    <div data-mode={interactive ? "live" : "preview"} className="flex h-full w-full flex-col bg-[#f7f6f3] text-[#1c1b19]">
      <header className="flex items-center justify-between border-b border-black/5 px-8 py-4">
        <button type="button" onClick={() => setView("studio")} className="text-sm font-semibold tracking-[0.22em]">
          FITTING ROOM
        </button>
        <nav className="flex items-center gap-5 text-sm">
          <button type="button" onClick={() => setView("studio")} className={cx(view === "studio" && "font-semibold")}>
            Studio
          </button>
          <button type="button" onClick={() => setView("details")} className={cx(view === "details" && "font-semibold")}>
            Details
          </button>
          <button type="button" onClick={() => setView("cart")} className="rounded-full bg-black px-3 py-1.5 text-xs font-semibold text-white">
            Cart {cart.length}
          </button>
        </nav>
      </header>

      {view === "studio" && (
        <div className="grid min-h-0 flex-1 grid-cols-[220px_1fr_220px]">
          <Rail title="Jackets" items={jackets} selected={jacketId} onSelect={setJacketId} />
          <div className="relative flex flex-col items-center justify-between py-4">
            <div className="flex gap-1 rounded-full bg-white p-1 text-xs shadow-sm">
              {["S", "M", "L", "XL"].map((s) => (
                <button key={s} type="button" onClick={() => setSize(s)} className={cx("rounded-full px-3 py-1", size === s ? "bg-black text-white" : "text-black/60")}>
                  {s}
                </button>
              ))}
            </div>
            <Figure jacket={jacket} pants={pant} />
            <div className="text-center">
              <p className="text-sm">
                {jacket.name} · {pant.name}
              </p>
              <p className="text-xs text-black/45">Size {size} · ${jacket.price + pant.price}</p>
              <button type="button" onClick={addLook} className="mt-3 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white">
                Add look to cart
              </button>
              <p className="mt-2 h-4 text-xs text-emerald-700">{note}</p>
            </div>
          </div>
          <Rail title="Pants" items={pants} selected={pantsId} onSelect={setPantsId} />
        </div>
      )}

      {view === "details" && (
        <div className="demo-scroll grid min-h-0 flex-1 grid-cols-2 gap-8 overflow-y-auto px-10 py-8">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-black/40">Currently on the form</p>
            <h2 className="mt-2 text-4xl font-semibold tracking-tight">{jacket.name}</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-black/70">
              Cut in a recycled shell with a matte hand-feel. The {jacket.kind} sits over a heavyweight tee. Pair it with the {pant.name.toLowerCase()} — pockets sit high so a phone doesn't swing when you walk.
            </p>
            <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <Info k="Jacket" v={`$${jacket.price}`} />
              <Info k="Pants" v={`$${pant.price}`} />
              <Info k="Size" v={size} />
              <Info k="Ships" v="2–4 days" />
            </dl>
          </div>
          <div className="grid place-items-center rounded-[32px] bg-white">
            <Figure jacket={jacket} pants={pant} />
          </div>
        </div>
      )}

      {view === "cart" && (
        <div className="demo-scroll min-h-0 flex-1 overflow-y-auto px-10 py-8">
          <h2 className="text-3xl font-semibold tracking-tight">Your looks</h2>
          {cart.length === 0 ? (
            <p className="mt-4 text-sm text-black/55">Nothing here yet. Build a look in the studio.</p>
          ) : (
            <ul className="mt-4 divide-y divide-black/10">
              {cart.map((look) => (
                <li key={look.id} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    {look.jacket.name} + {look.pants.name}
                    <span className="ml-2 text-black/40">Size {look.size}</span>
                  </span>
                  <span className="flex items-center gap-4">
                    <span>${look.jacket.price + look.pants.price}</span>
                    <button type="button" className="text-black/40 underline" onClick={() => setCart((prev) => prev.filter((item) => item.id !== look.id))}>
                      Remove
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-6 flex items-center justify-between">
            <p className="text-lg font-semibold">Total ${total}</p>
            <button
              type="button"
              disabled={cart.length === 0}
              onClick={() => {
                setCart([]);
                setNote("Order placed — we'll email a receipt.");
                setView("studio");
              }}
              className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
            >
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Info({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-2xl bg-white px-3 py-3">
      <dt className="text-xs text-black/40">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}

function Rail({
  title,
  items,
  selected,
  onSelect,
}: {
  title: string;
  items: Array<Jacket | Pants>;
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="demo-scroll overflow-y-auto border-black/5 px-4 py-4" style={{ borderLeft: title === "Pants" ? "1px solid rgba(0,0,0,.05)" : undefined, borderRight: title === "Jackets" ? "1px solid rgba(0,0,0,.05)" : undefined }}>
      <p className="px-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-black/40">{title}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cx("rounded-2xl bg-white p-2 text-left shadow-sm ring-1", selected === item.id ? "ring-black" : "ring-transparent")}
          >
            <span className="block h-14 rounded-xl" style={{ background: item.color }} />
            <span className="mt-1 block text-[11px] font-medium leading-tight">{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Figure({ jacket, pants }: { jacket: Jacket; pants: Pants }) {
  return (
    <div className="relative h-[430px] w-[280px]">
      <svg viewBox="0 0 280 520" className="h-full w-full">
        <ellipse cx="140" cy="492" rx="70" ry="12" fill="rgba(0,0,0,.08)" />
        <PantsShape pants={pants} />
        <path d="M122 470 h16 v18 h-16z M158 470 h16 v18 h-16z" fill="#1e1e1e" />
        <path d="M118 214 q22 10 44 0 l8 92 q-30 16 -60 0z" fill="#f4f4f1" />
        <AnimatePresence mode="wait">
          <motion.g
            key={jacket.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
          >
            <JacketShape jacket={jacket} />
          </motion.g>
        </AnimatePresence>
        <path d="M128 168 h24 v28 h-24z" fill="#e7cbb8" />
        <ellipse cx="140" cy="128" rx="32" ry="38" fill="#e8cbb6" />
        <path d="M112 124 Q140 78 168 124 Q158 104 140 100 Q122 104 112 124" fill="#2a241f" />
        <path d="M132 132 q4 6 0 10 M148 132 q4 6 0 10" stroke="#c9a892" strokeWidth="1.4" fill="none" />
      </svg>
    </div>
  );
}

function PantsShape({ pants }: { pants: Pants }) {
  return (
    <g>
      <path d="M104 300 h72 l10 168 h-34 l-8 -140 l-8 140 h-34 z" fill={pants.color} />
      <path d="M112 318 h56" stroke="rgba(255,255,255,.25)" strokeWidth="3" />
      {pants.cargo && (
        <>
          <rect x="100" y="360" width="22" height="28" rx="3" fill={pants.color} stroke="rgba(0,0,0,.25)" />
          <rect x="158" y="360" width="22" height="28" rx="3" fill={pants.color} stroke="rgba(0,0,0,.25)" />
        </>
      )}
    </g>
  );
}

function JacketShape({ jacket }: { jacket: Jacket }) {
  const { color, accent, kind } = jacket;
  if (kind === "hoodie") {
    return (
      <g>
        <path d="M108 150 Q140 132 172 150 Q186 168 176 196 L168 188 Q140 206 112 188 L104 196 Q94 168 108 150" fill={accent} />
        <path d="M92 196 q-8 70 6 120 h28 l6 -78 q8 10 16 10 q8 0 16 -10 l6 78 h28 q14 -50 6 -120 q-28 22 -56 22 q-28 0 -56 -22z" fill={color} />
        <path d="M140 214 v46" stroke={accent} strokeWidth="3" />
      </g>
    );
  }
  if (kind === "parka") {
    return (
      <g>
        <path d="M100 146 Q140 118 180 146 Q168 168 140 162 Q112 168 100 146" fill={accent} />
        <path d="M86 188 q-6 80 8 132 h28 l8 -90 q10 12 18 12 q8 0 18 -12 l8 90 h28 q14 -52 8 -132 q-30 26 -60 26 q-30 0 -64 -26z" fill={color} />
        <path d="M128 200 h24 v16 h-24z" fill="#f6f4ef" />
        <circle cx="140" cy="250" r="3" fill={accent} />
        <circle cx="140" cy="270" r="3" fill={accent} />
      </g>
    );
  }
  if (kind === "bomber") {
    return (
      <g>
        <path d="M108 176 h64 v16 h-64z" fill={accent} />
        <path d="M90 192 q-4 70 10 112 h22 l8 -70 q10 8 20 8 q10 0 20 -8 l8 70 h22 q14 -42 10 -112 q-26 18 -60 18 q-34 0 -60 -18z" fill={color} />
        <path d="M96 286 h28 M156 286 h28" stroke={accent} strokeWidth="8" strokeLinecap="round" />
        <path d="M140 208 v36" stroke="rgba(255,255,255,.35)" />
      </g>
    );
  }
  if (kind === "fleece") {
    return (
      <g>
        <path d="M112 178 h56 l-6 18 h-44z" fill={accent} />
        <path d="M96 194 q-2 64 8 108 h24 l6 -64 q8 8 14 8 q6 0 14 -8 l6 64 h24 q10 -44 8 -108 q-24 16 -52 16 q-28 0 -52 -16z" fill={color} />
        <path d="M140 214 v28" stroke={accent} strokeWidth="4" />
      </g>
    );
  }
  return (
    <g>
      <path d="M84 186 q-8 78 10 128 h26 l8 -86 q12 14 24 14 q12 0 24 -14 l8 86 h26 q18 -50 10 -128 q-32 24 -68 24 q-36 0 -68 -24z" fill={color} />
      <path d="M108 210 h64 M104 232 h72 M102 254 h76" stroke={accent} strokeWidth="3" opacity="0.7" />
      <path d="M126 188 h28 v14 h-28z" fill="#f7f7f4" />
    </g>
  );
}
