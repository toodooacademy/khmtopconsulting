import { useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type Product = {
  id: string;
  name: string;
  farm: string;
  price: number;
  was?: number;
  unit: string;
  cat: string;
  badge?: string;
  organic?: boolean;
  tint: string;
  emoji: string;
  kcal: string;
  origin: string;
};

const products: Product[] = [
  { id: "apple", name: "Crisp Orchard Apples", farm: "Marigold Farms", price: 4.49, was: 5.99, unit: "per kg", cat: "Fruits", badge: "-25%", organic: true, tint: "#ffd0e0", emoji: "🍎", kcal: "52 kcal", origin: "Hudson Valley" },
  { id: "berry", name: "Sunripe Strawberries", farm: "Marigold Farms", price: 3.49, was: 4.2, unit: "400 g", cat: "Fruits", badge: "-18%", tint: "#ffd6ea", emoji: "🍓", kcal: "32 kcal", origin: "Coast" },
  { id: "milk", name: "Whole Milk", farm: "Little Herd", price: 1.89, unit: "1 L", cat: "Dairy & Eggs", tint: "#e7f0ff", emoji: "🥛", kcal: "61 kcal", origin: "Local" },
  { id: "loaf", name: "Sourdough Loaf", farm: "Night Oven", price: 4.29, unit: "800 g", cat: "Bakery", tint: "#fff1d6", emoji: "🍞", kcal: "250 kcal", origin: "Baked today" },
  { id: "eggs", name: "Grove Eggs", farm: "Little Herd", price: 3.99, unit: "12", cat: "Dairy & Eggs", organic: true, tint: "#f3e8ff", emoji: "🥚", kcal: "78 kcal", origin: "Pasture" },
  { id: "greens", name: "Butter Lettuce", farm: "Marigold Farms", price: 2.49, unit: "head", cat: "Vegetables", tint: "#e5f8df", emoji: "🥬", kcal: "15 kcal", origin: "Greenhouse" },
];

const cats = [
  ["Fruits", "🍎", "#ffe1ea"],
  ["Vegetables", "🥕", "#e7f8df"],
  ["Dairy & Eggs", "🥛", "#e7f0ff"],
  ["Bakery", "🥐", "#fff3d6"],
];

const GOAL = 35;

export function Marigold({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"home" | "detail" | "cart" | "checkout" | "done">("home");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [current, setCurrent] = useState("apple");
  const [qty, setQty] = useState<Record<string, number>>({});
  const [detailQty, setDetailQty] = useState(1);
  const [toast, setToast] = useState("");
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [step, setStep] = useState(0);
  const [slot, setSlot] = useState("Today · 10:00 – 11:00");
  const [pay, setPay] = useState("Visa · 4242");
  const [burst, setBurst] = useState(false);

  const product = products.find((p) => p.id === current) ?? products[0]!;
  const count = Object.values(qty).reduce((n, v) => n + v, 0);
  const sub = products.reduce((sum, p) => sum + p.price * (qty[p.id] ?? 0), 0);
  const discount = applied ? 5 : 0;
  const delivery = sub - discount >= GOAL || sub === 0 ? 0 : 3.5;
  const total = Math.max(0, sub - discount) + delivery;
  const remain = Math.max(0, GOAL - (sub - discount));

  const add = (id: string, n = 1) => {
    setQty((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + n }));
    const name = products.find((p) => p.id === id)?.name ?? "Item";
    setToast(`${name} added to your cart`);
    window.setTimeout(() => setToast(""), 1400);
  };

  const setLine = (id: string, n: number) => {
    setQty((prev) => {
      const next = { ...prev };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });
  };

  const shown = products.filter((p) => (cat === "All" || p.cat === cat) && p.name.toLowerCase().includes(query.toLowerCase()));

  const place = () => {
    setBurst(true);
    setView("done");
    setQty({});
  };

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative flex h-full w-full flex-col bg-[#f3f1f8] text-[#241c33]">
      <div className="demo-scroll min-h-0 flex-1 overflow-y-auto pb-24">
        {view === "home" && (
          <div className="px-4 pt-12">
            <div className="flex items-center justify-between">
              <p className="text-lg font-semibold">Marigold</p>
              <span className="text-sm">♥</span>
            </div>
            <label className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-3 py-3 text-sm">
              ⌕
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search fruits, milk, bread…" aria-label="Search" className="w-full bg-transparent outline-none" />
            </label>
            <div className="mt-3 rounded-3xl bg-[#ffe56a] p-4">
              <p className="text-lg font-semibold leading-tight">Free delivery all weekend</p>
              <p className="text-xs">On every order over ${GOAL}. New deals each morning.</p>
            </div>
            <p className="mt-4 text-sm font-semibold">Shop by category</p>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {cats.map(([name, emoji, bg]) => (
                <button key={name} type="button" onClick={() => setCat(cat === name ? "All" : name)} className="rounded-2xl px-1 py-3 text-center text-[10px] font-semibold" style={{ background: bg }}>
                  <span className="block text-xl">{emoji}</span>
                  {name}
                </button>
              ))}
            </div>
            <p className="mt-4 text-sm font-semibold">Deals of the day</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {shown.map((item) => (
                <article key={item.id} className="rounded-3xl bg-white p-3">
                  <button type="button" onClick={() => { setCurrent(item.id); setDetailQty(1); setView("detail"); }} className="block w-full text-left">
                    <div className="relative grid h-24 place-items-center rounded-2xl text-4xl" style={{ background: item.tint }}>
                      {item.emoji}
                      {item.badge && <span className="absolute left-2 top-2 rounded-full bg-[#6d4aff] px-1.5 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>}
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-tight">{item.name}</p>
                    <p className="text-[11px] text-black/45">{item.unit}</p>
                  </button>
                  <div className="mt-2 flex items-center justify-between">
                    <p className="text-sm font-bold">${item.price.toFixed(2)}</p>
                    <span className="flex items-center gap-2 text-sm">
                      <button type="button" aria-label={`Less ${item.name}`} onClick={() => setLine(item.id, (qty[item.id] ?? 0) - 1)}>−</button>
                      <span className="w-3 text-center text-xs">{qty[item.id] ?? 0}</span>
                      <button type="button" aria-label={`More ${item.name}`} onClick={() => add(item.id)} className="grid h-6 w-6 place-items-center rounded-full bg-[#241c33] text-white">+</button>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {view === "detail" && (
          <div className="px-4 pt-12">
            <button type="button" onClick={() => setView("home")} className="text-xs text-black/45">Back</button>
            <div className="relative mt-2 grid h-56 place-items-center rounded-[32px] text-8xl" style={{ background: product.tint }}>
              {product.emoji}
              <div className="absolute left-3 top-3 flex gap-1">
                {product.organic && <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold">Organic</span>}
                {product.badge && <span className="rounded-full bg-[#6d4aff] px-2 py-0.5 text-[10px] font-bold text-white">{product.badge}</span>}
              </div>
            </div>
            <p className="mt-3 text-[11px] uppercase tracking-[0.14em] text-black/40">{product.farm}</p>
            <h2 className="text-2xl font-semibold">{product.name}</h2>
            <p className="text-sm text-black/50">★ 4.8 · 312 reviews</p>
            <p className="mt-1 text-xl font-bold">
              ${product.price.toFixed(2)} <span className="text-sm font-normal text-black/40">{product.unit}</span>
              {product.was && <span className="ml-2 text-sm font-normal text-black/30 line-through">${product.was.toFixed(2)}</span>}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <button type="button" aria-label="Decrease" onClick={() => setDetailQty((n) => Math.max(1, n - 1))} className="grid h-8 w-8 place-items-center rounded-full bg-white">−</button>
              <span className="font-semibold">{detailQty}</span>
              <button type="button" aria-label="Increase" onClick={() => setDetailQty((n) => n + 1)} className="grid h-8 w-8 place-items-center rounded-full bg-white">+</button>
            </div>
            <div className="mt-3 flex gap-2 text-[11px]">
              {[product.kcal, product.origin, product.cat].map((chip) => (
                <span key={chip} className="rounded-full bg-white px-2 py-1">{chip}</span>
              ))}
            </div>
            <button type="button" onClick={() => add(product.id, detailQty)} className="mt-4 w-full rounded-full bg-[#241c33] py-3 text-sm font-semibold text-white">
              Add to cart · ${(product.price * detailQty).toFixed(2)}
            </button>
          </div>
        )}

        {view === "cart" && (
          <div className="px-4 pt-12">
            <h2 className="text-2xl font-semibold">My cart</h2>
            <div className="mt-3 rounded-2xl bg-[#d9f5c8] px-3 py-2 text-xs font-semibold">
              {remain > 0 ? `Add $${remain.toFixed(2)} more for free delivery` : "You've got free delivery"}
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white">
                <div className="h-full bg-[#3d9a40]" style={{ width: `${Math.min(100, ((sub - discount) / GOAL) * 100)}%` }} />
              </div>
            </div>
            <ul className="mt-3 space-y-2">
              {products.filter((p) => qty[p.id]).map((item) => (
                <li key={item.id} className="flex items-center gap-3 rounded-2xl bg-white p-2">
                  <span className="grid h-12 w-12 place-items-center rounded-xl text-2xl" style={{ background: item.tint }}>{item.emoji}</span>
                  <span className="flex-1 text-sm">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="text-black/45">${item.price.toFixed(2)}</span>
                  </span>
                  <span className="flex items-center gap-2 text-sm">
                    <button type="button" aria-label="Less" onClick={() => setLine(item.id, (qty[item.id] ?? 0) - 1)}>−</button>
                    {qty[item.id]}
                    <button type="button" aria-label="More" onClick={() => add(item.id)}>+</button>
                  </span>
                </li>
              ))}
            </ul>
            {count === 0 && <p className="mt-3 text-sm text-black/45">Your basket is empty.</p>}
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                setApplied(coupon.trim().toUpperCase() === "BLOOM");
              }}
            >
              <input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon · try BLOOM" aria-label="Coupon" className="flex-1 rounded-full bg-white px-3 py-2 text-sm outline-none" />
              <button type="submit" className="rounded-full bg-white px-3 text-xs font-semibold">Apply</button>
            </form>
            {applied && <p className="mt-1 text-xs text-[#1c7a3e]">BLOOM took $5 off.</p>}
            <dl className="mt-3 space-y-1 text-sm">
              <Row k="Subtotal" v={`$${sub.toFixed(2)}`} />
              <Row k="You save" v={`$${discount.toFixed(2)}`} />
              <Row k="Delivery" v={delivery === 0 ? "Free" : `$${delivery.toFixed(2)}`} />
              <Row k="Total" v={`$${total.toFixed(2)}`} strong />
            </dl>
            <button type="button" disabled={count === 0} onClick={() => { setStep(0); setView("checkout"); }} className="mt-3 w-full rounded-full bg-[#241c33] py-3 text-sm font-semibold text-white disabled:opacity-40">
              Checkout · ${total.toFixed(2)}
            </button>
          </div>
        )}

        {view === "checkout" && (
          <div className="px-4 pt-12">
            <h2 className="text-2xl font-semibold">Checkout</h2>
            <div className="mt-3 grid grid-cols-3 gap-1 text-center text-[11px]">
              {["Address", "Delivery time", "Payment"].map((label, i) => (
                <button key={label} type="button" onClick={() => setStep(i)} className={cx("rounded-full py-2", step === i ? "bg-[#241c33] text-white" : "bg-white")}>
                  {label}
                </button>
              ))}
            </div>
            {step === 0 && (
              <div className="mt-4 rounded-3xl bg-white p-4 text-sm">
                <p className="font-semibold">Home</p>
                <p className="text-black/55">18 Fig Street, Apt 4</p>
                <p className="text-black/55">Oakland, CA 94607</p>
              </div>
            )}
            {step === 1 && (
              <div className="mt-4 grid gap-2">
                {["Today · 10:00 – 11:00", "Today · 16:00 – 18:00", "Tomorrow morning"].map((item) => (
                  <button key={item} type="button" onClick={() => setSlot(item)} className={cx("rounded-2xl px-3 py-3 text-left text-sm", slot === item ? "bg-[#241c33] text-white" : "bg-white")}>
                    {item}
                  </button>
                ))}
              </div>
            )}
            {step === 2 && (
              <div className="mt-4 grid gap-2">
                {["Visa · 4242", "Marigold Cash · $18"].map((item) => (
                  <button key={item} type="button" onClick={() => setPay(item)} className={cx("rounded-2xl px-3 py-3 text-left text-sm", pay === item ? "bg-[#241c33] text-white" : "bg-white")}>
                    {item}
                  </button>
                ))}
                <label className="grid gap-1 text-xs">
                  Note for the rider
                  <input placeholder="e.g. ring the bell twice" className="rounded-2xl bg-white px-3 py-2 text-sm outline-none" />
                </label>
              </div>
            )}
            <button
              type="button"
              onClick={() => (step < 2 ? setStep(step + 1) : place())}
              className="mt-4 w-full rounded-full bg-[#241c33] py-3 text-sm font-semibold text-white"
            >
              {step < 2 ? "Continue" : `Place order · $${total.toFixed(2)}`}
            </button>
          </div>
        )}

        {view === "done" && (
          <div className="relative grid min-h-full place-items-center px-6 py-16 text-center">
            {burst && <Confetti />}
            <div>
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#d9f5c8] text-3xl text-[#1c7a3e]">✓</div>
              <h2 className="mt-4 text-3xl font-semibold">Order placed!</h2>
              <p className="mt-2 text-sm text-black/55">We're packing your groceries. You'll get a message when the rider is on the way.</p>
              <p className="mt-3 text-xs text-black/45">Order #MG-24871 · {slot} · {pay}</p>
              <button type="button" onClick={() => { setView("home"); setBurst(false); }} className="mt-5 w-full rounded-full bg-[#241c33] py-3 text-sm font-semibold text-white">
                Continue shopping
              </button>
            </div>
          </div>
        )}
      </div>

      {view !== "done" && (
        <nav className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#1c1c1e] px-2 py-2 text-[11px] text-white shadow-xl">
          {(
            [
              ["home", "Home"],
              ["detail", "Shop"],
              ["cart", `Cart${count ? ` ${count}` : ""}`],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setView(id === "detail" ? "home" : id)} className={cx("rounded-full px-4 py-2", (view === id || (id === "home" && view === "detail")) && "bg-white text-[#1c1c1e]")}>
              {label}
            </button>
          ))}
        </nav>
      )}
      {toast && <div className="absolute bottom-20 left-4 right-4 rounded-full bg-[#1c1c1e] px-4 py-2 text-center text-xs text-white">{toast}</div>}
    </div>
  );
}

function Row({ k, v, strong }: { k: string; v: string; strong?: boolean }) {
  return (
    <div className={cx("flex justify-between", strong && "font-semibold")}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Confetti() {
  const bits = ["🍎", "🍓", "🥐", "🥛", "🥬", "🥚", "🍋", "🥕"];
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {bits.map((bit, i) => (
        <motion.span
          key={bit}
          className="absolute text-2xl"
          initial={{ x: 160, y: 280, opacity: 1, scale: 0.6 }}
          animate={{ x: 40 + (i % 4) * 80, y: 40 + (i % 3) * 30, opacity: 0, scale: 1.3 }}
          transition={{ duration: 0.9, delay: i * 0.04 }}
        >
          {bit}
        </motion.span>
      ))}
    </div>
  );
}
