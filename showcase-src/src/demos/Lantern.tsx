import { useId, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

const dishes = [
  { id: "chili", name: "Chili Crisp Chicken", price: 18, emoji: "🍗", x: 38, y: 42 },
  { id: "duck", name: "Citrus Roast Duck", price: 26, emoji: "🦆", x: 62, y: 36 },
  { id: "bao", name: "Black Garlic Bao", price: 12, emoji: "🥟", x: 30, y: 62 },
  { id: "prawn", name: "Pepper Prawns", price: 22, emoji: "🍤", x: 68, y: 60 },
  { id: "greens", name: "Sesame Greens", price: 11, emoji: "🥬", x: 48, y: 70 },
  { id: "noodle", name: "Night Noodles", price: 16, emoji: "🍜", x: 52, y: 28 },
];

const chapters = [
  { title: "The tasting", items: [["Chili oil peanuts", "$6"], ["Cucumber smash", "$8"], ["Thank-you pickles", "$5"]] },
  { title: "From the fire", items: [["Chili crisp chicken", "$18"], ["Citrus roast duck", "$26"], ["Pepper prawns", "$22"]] },
  { title: "Sweet", items: [["Sesame ice", "$9"], ["Mango cream", "$10"], ["Burnt honey tart", "$11"]] },
];

const drinks = [
  { n: "01", name: "Chili Daisy", img: photo.cocktail, note: "Tequila, chili, lime" },
  { n: "02", name: "Night Market Sour", img: photo.cocktail2, note: "Whiskey, plum, smoke" },
  { n: "03", name: "Osmanthus Highball", img: photo.cocktail3, note: "Gin, soda, blossom" },
  { n: "04", name: "Citrus Lamp", img: photo.cocktail, note: "Yuzu, prosecco, salt" },
  { n: "05", name: "Lychee Lamp", img: photo.cocktail2, note: "Lychee, gin, soda" },
  { n: "06", name: "Brass Coupe", img: photo.cocktail3, note: "Champagne, pear" },
];

const nights = [
  { name: "Chili Sunday", when: "Sundays", img: photo.dining },
  { name: "Low Light", when: "Thursdays", img: photo.table },
  { name: "Steam Social", when: "Fridays", img: photo.feast },
];

export function Lantern({ interactive = false }: DemoProps) {
  const [view, setView] = useState<"feast" | "book" | "held">("feast");
  const [table, setTable] = useState<string[]>(["chili"]);
  const [page, setPage] = useState(0);
  const [drink, setDrink] = useState(0);
  const [night, setNight] = useState(0);
  const [split, setSplit] = useState(52);
  const [dish, setDish] = useState(0);
  const [sent, setSent] = useState(false);
  const ringId = useId().replace(/:/g, "");

  const chosen = dishes.filter((d) => table.includes(d.id));
  const total = chosen.reduce((sum, d) => sum + d.price, 0);
  const feature = dishes[dish % dishes.length]!;

  const toggle = (id: string) => setTable((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <div data-mode={interactive ? "live" : "preview"} className="h-full w-full bg-[#f6efe6] text-[#2a1012]">
      {view === "feast" && (
        <div className="demo-scroll h-full overflow-y-auto">
          <header className="sticky top-0 z-20 flex items-center justify-between bg-[#6e1220] px-6 py-3 text-[#f6efe6]">
            <button type="button" onClick={() => setView("feast")} className="font-display text-2xl tracking-wide">
              LANTERN
            </button>
            <nav className="flex items-center gap-4 text-xs uppercase tracking-[0.16em]">
              <a href="#table">Table</a>
              <a href="#book-menu">Menu</a>
              <a href="#bar">Bar</a>
              <button type="button" onClick={() => setView("book")} className="rounded-full bg-[#e2b143] px-3 py-1.5 font-semibold text-[#2a1012]">
                Book
              </button>
            </nav>
          </header>

          <section id="table" className="grid grid-cols-[1.1fr_.9fr] gap-8 bg-[#f6efe6] px-8 py-8">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-[#8a1d2c]">Set your own table</p>
              <h2 className="mt-2 font-display text-6xl leading-[0.88] text-[#6e1220]">SET YOUR OWN TABLE</h2>
              <p className="mt-3 max-w-md text-sm">Tap a dish. A plate lands on the wood. The total keeps up.</p>
              <ul className="mt-4 grid grid-cols-2 gap-2">
                {dishes.map((item) => (
                  <li key={item.id}>
                    <button type="button" onClick={() => toggle(item.id)} className={cx("flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm", table.includes(item.id) ? "bg-[#6e1220] text-[#f6efe6]" : "bg-white")}>
                      <span>{item.emoji} {item.name}</span>
                      <span>${item.price}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="relative mx-auto aspect-square max-w-[420px]">
                <div className="absolute inset-4 rounded-full bg-[#c4a574] shadow-inner" />
                <div className="absolute inset-10 rounded-full bg-[#d8bc8a]" />
                {chosen.map((item) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => toggle(item.id)}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#f6efe6] text-2xl shadow-lg"
                    style={{ left: `${item.x}%`, top: `${item.y}%` }}
                    aria-label={`Remove ${item.name}`}
                  >
                    {item.emoji}
                  </motion.button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-2xl bg-[#e2b143] px-4 py-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.16em]">Your table</p>
                  <p className="font-display text-3xl">${total}</p>
                </div>
                <button type="button" onClick={() => setView("book")} className="rounded-full bg-[#2a1012] px-4 py-2 text-xs font-semibold text-[#f6efe6]">
                  Order with my booking
                </button>
              </div>
            </div>
          </section>

          <Ticker text="CHILI SUNDAY · LOW LIGHT · STEAM SOCIAL · LANTERN BAR · RESERVATIONS OPEN · " />

          <section className="bg-[#2a1012] px-8 py-8 text-[#f6efe6]">
            <h2 className="font-display text-5xl">DINING AT THE LANTERN</h2>
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {[photo.dining, photo.table, photo.feast, photo.grill, photo.dumplings].map((src) => (
                <Img key={src} src={src} alt="" className="h-40 w-64 shrink-0 rounded-2xl object-cover" />
              ))}
            </div>
          </section>

          <section id="book-menu" className="px-8 py-8">
            <h2 className="font-display text-5xl text-[#6e1220]">OPEN THE BOOK</h2>
            <div className="mt-3 flex gap-2">
              {chapters.map((chapter, i) => (
                <button key={chapter.title} type="button" onClick={() => setPage(i)} className={cx("rounded-full px-3 py-1 text-xs uppercase tracking-[0.14em]", page === i ? "bg-[#6e1220] text-[#f6efe6]" : "bg-white")}>
                  {chapter.title}
                </button>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 overflow-hidden rounded-3xl bg-[#fbf7f0] shadow-lg" style={{ perspective: 800 }}>
              <motion.div key={page} initial={{ rotateY: -70, opacity: 0.4 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.45 }} className="min-h-[220px] border-r border-[#eadfce] p-6" style={{ transformOrigin: "right center" }}>
                <p className="text-xs uppercase tracking-[0.18em] text-[#8a1d2c]">{chapters[page]!.title}</p>
                <ul className="mt-4 space-y-3">
                  {chapters[page]!.items.map(([name, price]) => (
                    <li key={name} className="flex justify-between border-b border-dashed border-[#e2d3c0] pb-2 font-display text-2xl">
                      <span>{name}</span>
                      <span>{price}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
              <div className="relative min-h-[220px]">
                <Img src={page === 2 ? photo.berries : page === 1 ? photo.grill : photo.dumplings} alt="" className="absolute inset-0 h-full w-full object-cover" />
              </div>
            </div>
            <button type="button" onClick={() => setPage((p) => (p + 1) % chapters.length)} className="mt-3 text-sm font-semibold text-[#6e1220]">
              Turn the page →
            </button>
          </section>

          <Ticker text="DANGEROUSLY DELICIOUS · THE COCKTAIL BAR · EVERY NIGHT HAS A MOOD · " />

          <section id="bar" className="bg-[#6e1220] px-8 py-8 text-[#f6efe6]">
            <h2 className="font-display text-5xl leading-none">
              DANGEROUSLY
              <br />
              DELICIOUS.
            </h2>
            <div className="mt-4 flex items-end gap-4 overflow-x-auto pb-4">
              {drinks.map((item, i) => (
                <button key={item.n} type="button" onClick={() => setDrink(i)} className="w-40 shrink-0 text-left" style={{ transform: `rotate(${i === drink ? 0 : i % 2 ? 6 : -6}deg)` }}>
                  <Img src={item.img} alt="" className="h-48 w-full rounded-2xl object-cover" />
                  <p className="mt-2 font-display text-3xl text-[#e2b143]">{item.n}</p>
                  <p className="text-sm font-semibold">{item.name}</p>
                  <p className="text-[11px] text-white/60">{item.note}</p>
                </button>
              ))}
            </div>
          </section>

          <section className="px-8 py-8">
            <h2 className="font-display text-5xl text-[#6e1220]">EVERY NIGHT HAS A MOOD</h2>
            <div className="mt-4 grid grid-cols-[1.4fr_.6fr] gap-4">
              <button type="button" onClick={() => setNight((n) => (n + 1) % nights.length)} className="relative h-64 overflow-hidden rounded-3xl text-left">
                <Img src={nights[night]!.img} alt="" className="absolute inset-0 h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <div className="absolute bottom-4 left-4 text-[#f6efe6]">
                  <p className="text-xs uppercase tracking-[0.16em]">{nights[night]!.when}</p>
                  <p className="font-display text-4xl">{nights[night]!.name}</p>
                </div>
              </button>
              <div className="flex flex-col justify-between rounded-3xl bg-white p-4">
                {nights.map((item, i) => (
                  <button key={item.name} type="button" onClick={() => setNight(i)} className={cx("text-left text-sm", i === night && "font-semibold text-[#6e1220]")}>
                    {item.name}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="px-8 pb-8">
            <div
              className="@container relative h-72 overflow-hidden rounded-3xl"
              onPointerDown={(e) => {
                const box = e.currentTarget.getBoundingClientRect();
                const move = (ev: PointerEvent) => setSplit(Math.min(92, Math.max(8, ((ev.clientX - box.left) / box.width) * 100)));
                move(e.nativeEvent);
                window.addEventListener("pointermove", move);
                window.addEventListener("pointerup", () => window.removeEventListener("pointermove", move), { once: true });
              }}
            >
              <Img src={photo.steam} alt="Steam kitchen" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${split}%` }}>
                <Img src={photo.grill} alt="Open fire" className="absolute left-0 top-0 h-full max-w-none object-cover" style={{ width: "100cqw" }} />
              </div>
              <div className="absolute inset-y-0" style={{ left: `${split}%` }}>
                <div className="h-full w-1 bg-white" />
              </div>
              <p className="absolute left-4 top-4 font-display text-4xl text-white">FIRE</p>
              <p className="absolute right-4 top-4 font-display text-4xl text-white">STEAM</p>
            </div>
          </section>

          <section className="grid place-items-center bg-[#f6efe6] px-8 py-10">
            <div className="relative grid h-72 w-72 place-items-center">
              <svg viewBox="0 0 200 200" className="animate-spin-slow absolute inset-0 h-full w-full" aria-hidden>
                <defs>
                  <path id={ringId} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
                </defs>
                <text fill="#6e1220" fontSize="11" letterSpacing="3">
                  <textPath href={`#${ringId}`}>{feature.name.toUpperCase()} · ${feature.price} · LANTERN · {feature.name.toUpperCase()} · </textPath>
                </text>
              </svg>
              <button type="button" onClick={() => setDish((n) => n + 1)} className="grid h-40 w-40 place-items-center rounded-full bg-[#e7d3b0] text-5xl shadow-inner">
                {feature.emoji}
              </button>
            </div>
            <p className="mt-2 font-display text-4xl text-[#6e1220]">{feature.name}</p>
            <p className="text-sm">${feature.price}</p>
            <button type="button" onClick={() => toggle(feature.id)} className="mt-3 rounded-full bg-[#6e1220] px-4 py-2 text-sm font-semibold text-[#f6efe6]">
              {table.includes(feature.id) ? "On your table" : "Add to your table"}
            </button>
          </section>

          <footer className="bg-[#6e1220] px-8 py-10 text-[#f6efe6]">
            <h2 className="font-display text-5xl leading-none">LET'S RAISE A GLASS TOGETHER</h2>
            <p className="mt-2 max-w-md text-sm text-white/70">A private dining room, a loud bar, and a kitchen that keeps the fire and the steam in separate rooms.</p>
            <button type="button" onClick={() => setView("book")} className="mt-4 rounded-full bg-[#e2b143] px-5 py-2.5 text-sm font-semibold text-[#2a1012]">
              Reserve
            </button>
          </footer>
        </div>
      )}

      {view !== "feast" && (
        <div className="flex h-full flex-col bg-[#f6efe6]">
          <header className="flex items-center justify-between bg-[#6e1220] px-6 py-3 text-[#f6efe6]">
            <p className="font-display text-2xl">LANTERN</p>
            <button type="button" onClick={() => setView("feast")} className="text-sm">
              Back to the room
            </button>
          </header>
          <div className="mx-auto w-full max-w-lg px-6 py-8">
            {sent || view === "held" ? (
              <div>
                <h2 className="font-display text-5xl text-[#6e1220]">HELD.</h2>
                <p className="mt-2 text-sm">Your table is noted{total ? ` along with $${total} of plates` : ""}. We'll write back with a time.</p>
              </div>
            ) : (
              <form
                className="grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                  setView("held");
                }}
              >
                <h2 className="font-display text-5xl text-[#6e1220]">BOOK THE TABLE</h2>
                {total > 0 && <p className="text-sm">Plates already chosen · ${total}</p>}
                <input required placeholder="Name" aria-label="Name" className="rounded-2xl bg-white px-3 py-3 text-sm outline-none" />
                <input required type="email" placeholder="Email" aria-label="Email" className="rounded-2xl bg-white px-3 py-3 text-sm outline-none" />
                <div className="grid grid-cols-2 gap-2">
                  <input required type="date" aria-label="Date" className="rounded-2xl bg-white px-3 py-3 text-sm outline-none" />
                  <input required type="number" min={1} max={12} defaultValue={2} aria-label="Party size" className="rounded-2xl bg-white px-3 py-3 text-sm outline-none" />
                </div>
                <button type="submit" className="rounded-full bg-[#e2b143] py-3 text-sm font-semibold">
                  Request the table
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Ticker({ text }: { text: string }) {
  return (
    <div className="overflow-hidden bg-[#e2b143] text-[#2a1012]">
      <div className="marquee-track flex w-max py-2 font-display text-xl tracking-wide">
        <span className="px-4">{text.repeat(2)}</span>
        <span className="px-4">{text.repeat(2)}</span>
      </div>
    </div>
  );
}
