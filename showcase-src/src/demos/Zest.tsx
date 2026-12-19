import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type View = "splash" | "home" | "plan" | "activity" | "profile";

const places = [
  { name: "Home", detail: "Brooklyn, NY" },
  { name: "Work", detail: "Financial District, NY" },
];

const suggestions = [
  { id: "Ride", glyph: "↗" },
  { id: "Package", glyph: "▢" },
  { id: "Reserve", glyph: "◷" },
  { id: "Rent", glyph: "▣" },
];

export function Zest({ interactive = false }: DemoProps) {
  const [view, setView] = useState<View>(interactive ? "splash" : "home");
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [destination, setDestination] = useState("JFK Terminal 4");
  const [cash, setCash] = useState(248.5);
  const [topUp, setTopUp] = useState(false);
  const [notesOn, setNotesOn] = useState(true);
  const [ride, setRide] = useState<string | null>(null);

  useEffect(() => {
    if (!interactive || view !== "splash") return;
    const t = window.setTimeout(() => setView("home"), 1700);
    return () => window.clearTimeout(t);
  }, [interactive, view]);

  const ink = dark ? "bg-[#121214] text-white" : "bg-[#f6f6f4] text-[#161616]";
  const card = dark ? "bg-[#1c1c1f] text-white" : "bg-white text-[#161616]";
  const muted = dark ? "text-white/55" : "text-black/50";

  return (
    <div data-mode={interactive ? "live" : "preview"} className={cx("relative flex h-full w-full flex-col", ink)}>
      {view === "splash" ? (
        <Splash />
      ) : (
        <>
          <div className="min-h-0 flex-1">
            {view === "home" && (
              <Home
                dark={dark}
                card={card}
                muted={muted}
                query={query}
                setQuery={setQuery}
                onPick={(place) => {
                  setDestination(place);
                  setView("plan");
                }}
              />
            )}
            {view === "plan" && (
              <Plan
                card={card}
                muted={muted}
                destination={destination}
                ride={ride}
                onRide={setRide}
              />
            )}
            {view === "activity" && <Activity card={card} muted={muted} />}
            {view === "profile" && (
              <Profile
                dark={dark}
                card={card}
                muted={muted}
                cash={cash}
                notesOn={notesOn}
                setNotesOn={setNotesOn}
                onToggleTheme={() => setDark((v) => !v)}
                onTopUp={() => setTopUp(true)}
              />
            )}
          </div>
          <nav className={cx("grid grid-cols-4 border-t px-2 py-2 text-[11px]", dark ? "border-white/10" : "border-black/5")}>
            {(
              [
                ["home", "Home"],
                ["activity", "Activity"],
                ["plan", "Plan"],
                ["profile", "Profile"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setView(id)} className={cx("py-1", view === id ? "font-semibold" : muted)}>
                {label}
              </button>
            ))}
          </nav>
        </>
      )}
      {topUp && (
        <div className="absolute inset-0 z-30 grid items-end bg-black/40">
          <div className={cx("rounded-t-3xl p-5", card)}>
            <p className="text-lg font-semibold">Top up Zest Cash</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[25, 50, 100].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => {
                    setCash((c) => c + amount);
                    setTopUp(false);
                  }}
                  className="rounded-2xl bg-[#ff7a1a] py-3 text-sm font-semibold text-white"
                >
                  ${amount}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setTopUp(false)} className="mt-3 w-full text-sm underline">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Status({ light = false }: { light?: boolean }) {
  return (
    <div className={cx("flex h-12 items-end justify-between px-5 pb-1 text-[12px] font-semibold", light ? "text-white" : "text-inherit")}>
      <span>9:41</span>
      <span className="flex gap-1" aria-hidden>
        <i className="h-2.5 w-3 rounded-sm bg-current opacity-80" />
        <i className="h-2.5 w-4 rounded-sm bg-current" />
      </span>
    </div>
  );
}

function Splash() {
  return (
    <div className="grid h-full place-items-center bg-white text-black">
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="mx-auto grid h-16 w-16 place-items-center"
        >
          <svg viewBox="0 0 64 64" className="h-16 w-16" aria-hidden>
            <path d="M32 6c12 14 18 22 18 32a18 18 0 1 1-36 0C14 28 20 20 32 6z" fill="#111" />
            <path d="M24 38c2 8 14 8 16 0" stroke="#fff" strokeWidth="3" fill="none" />
          </svg>
        </motion.div>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-4 text-4xl font-semibold tracking-tight">
          zest
        </motion.p>
      </div>
    </div>
  );
}

function Home({
  dark,
  card,
  muted,
  query,
  setQuery,
  onPick,
}: {
  dark: boolean;
  card: string;
  muted: string;
  query: string;
  setQuery: (v: string) => void;
  onPick: (place: string) => void;
}) {
  const hits = ["JFK Terminal 4", "Central Park", "Williamsburg", "SoHo"].filter((p) => p.toLowerCase().includes(query.toLowerCase()));
  return (
    <div>
      <Status light={dark} />
      <div className="px-5 pb-4">
        <p className={cx("text-sm", muted)}>Queens, New York</p>
        <h1 className="text-[28px] font-semibold leading-tight">Good afternoon, Alex</h1>
        <label className={cx("mt-4 flex items-center gap-2 rounded-2xl px-3 py-3 shadow-sm", card)}>
          <span aria-hidden>⌕</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Where to?" className="w-full bg-transparent text-sm outline-none" />
        </label>
        {query && (
          <ul className={cx("mt-2 overflow-hidden rounded-2xl", card)}>
            {hits.map((hit) => (
              <li key={hit}>
                <button type="button" onClick={() => onPick(hit)} className="block w-full px-4 py-3 text-left text-sm">
                  {hit}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {places.map((place) => (
            <button key={place.name} type="button" onClick={() => onPick(place.detail)} className={cx("rounded-2xl px-3 py-3 text-left", card)}>
              <p className="text-sm font-semibold">{place.name}</p>
              <p className={cx("text-xs", muted)}>{place.detail}</p>
            </button>
          ))}
        </div>
        <p className="mt-5 text-sm font-semibold">Suggestions</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {suggestions.map((item) => (
            <button key={item.id} type="button" onClick={() => onPick(item.id === "Ride" ? "JFK Terminal 4" : item.id)} className={cx("rounded-2xl py-3 text-center text-[11px]", card)}>
              <span className="block text-base">{item.glyph}</span>
              {item.id}
            </button>
          ))}
        </div>
        <p className="mt-5 text-sm font-semibold">Ways to plan with Zest</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onPick("Reserve ahead")} className="h-28 rounded-2xl bg-gradient-to-br from-[#d7f5df] to-[#8fd9a8] p-3 text-left text-sm font-semibold text-[#123222]">
            Reserve ahead
            <span className="mt-1 block text-[11px] font-normal">Up to 90 days out</span>
          </button>
          <button type="button" onClick={() => onPick("Weekend plans")} className="h-28 rounded-2xl bg-gradient-to-br from-[#ffe0c2] to-[#ffb088] p-3 text-left text-sm font-semibold text-[#3a2416]">
            Weekend plans
            <span className="mt-1 block text-[11px] font-normal">Parks, shows, and more</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Plan({
  card,
  muted,
  destination,
  ride,
  onRide,
}: {
  card: string;
  muted: string;
  destination: string;
  ride: string | null;
  onRide: (id: string) => void;
}) {
  const options = [
    { id: "ZestX", eta: "4 min", price: "$18.40" },
    { id: "Comfort", eta: "6 min", price: "$24.10" },
    { id: "Green", eta: "8 min", price: "$16.90" },
  ];
  return (
    <div className="px-5 pb-4 pt-2">
      <Status />
      <p className={cx("text-xs", muted)}>Heading to</p>
      <h2 className="text-2xl font-semibold">{destination}</h2>
      <div className="mt-4 space-y-2">
        {options.map((option) => (
          <button key={option.id} type="button" onClick={() => onRide(option.id)} className={cx("flex w-full items-center justify-between rounded-2xl px-4 py-3 text-left", card, ride === option.id && "ring-2 ring-[#ff7a1a]")}>
            <span>
              <span className="block font-semibold">{option.id}</span>
              <span className={cx("text-xs", muted)}>{option.eta} away</span>
            </span>
            <span className="font-semibold">{option.price}</span>
          </button>
        ))}
      </div>
      {ride && <p className="mt-4 rounded-2xl bg-[#123222] px-4 py-3 text-sm text-white">Requesting a {ride}. Your driver is finishing a nearby trip.</p>}
    </div>
  );
}

function Activity({ card, muted }: { card: string; muted: string }) {
  const rows = [
    ["Yesterday", "Home → Work", "$14.20"],
    ["Sunday", "Williamsburg", "$22.80"],
    ["Friday", "JFK Terminal 4", "$64.10"],
  ];
  return (
    <div className="px-5 pt-2">
      <Status />
      <h2 className="text-2xl font-semibold">Activity</h2>
      <ul className="mt-3 space-y-2">
        {rows.map(([when, where, price]) => (
          <li key={when} className={cx("rounded-2xl px-4 py-3", card)}>
            <p className="text-sm font-semibold">{where}</p>
            <p className={cx("text-xs", muted)}>
              {when} · {price}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Profile({
  dark,
  card,
  muted,
  cash,
  notesOn,
  setNotesOn,
  onToggleTheme,
  onTopUp,
}: {
  dark: boolean;
  card: string;
  muted: string;
  cash: number;
  notesOn: boolean;
  setNotesOn: (v: boolean) => void;
  onToggleTheme: () => void;
  onTopUp: () => void;
}) {
  return (
    <div className="demo-scroll h-full overflow-y-auto pb-4">
      <Cord dark={dark} onToggle={onToggleTheme} />
      <div className="px-5">
        <div className="flex items-center gap-3">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-[#ff7a1a] text-lg font-bold text-white">AM</span>
          <div>
            <h2 className="text-xl font-semibold">Alex Morgan</h2>
            <p className={cx("text-xs", muted)}>alex.morgan@email.com</p>
            <p className="text-xs font-semibold text-[#c47a12]">★ 4.90 · Gold member</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          {["Help", "Wallet", "Activity"].map((item) => (
            <div key={item} className={cx("rounded-2xl py-3", card)}>
              {item}
            </div>
          ))}
        </div>
        <div className={cx("mt-3 rounded-2xl p-4", card)}>
          <div className="flex items-center justify-between">
            <div>
              <p className={cx("text-xs", muted)}>Zest Cash</p>
              <p className="text-2xl font-semibold">${cash.toFixed(2)}</p>
            </div>
            <button type="button" onClick={onTopUp} className="rounded-full bg-[#ff7a1a] px-3 py-1.5 text-xs font-semibold text-white">
              Top up
            </button>
          </div>
        </div>
        <div className={cx("mt-3 rounded-2xl p-4", card)}>
          <p className="text-sm font-semibold">Zest Rewards · 1,923</p>
          <p className={cx("mt-1 text-xs", muted)}>Zest Pass · free trial · 30 days free, cancel anytime.</p>
        </div>
        <ul className={cx("mt-3 divide-y rounded-2xl px-4", card, dark ? "divide-white/10" : "divide-black/5")}>
          {["Payment methods", "Saved places", "Promotions", "Drive with Zest", "Language"].map((row) => (
            <li key={row} className="py-3 text-sm">
              {row}
            </li>
          ))}
          <li className="flex items-center justify-between py-3 text-sm">
            Notifications
            <button type="button" aria-pressed={notesOn} onClick={() => setNotesOn(!notesOn)} className={cx("h-6 w-11 rounded-full p-0.5", notesOn ? "bg-[#ff7a1a]" : "bg-zinc-400")}>
              <span className={cx("block h-5 w-5 rounded-full bg-white transition-transform", notesOn && "translate-x-5")} />
            </button>
          </li>
        </ul>
      </div>
    </div>
  );
}

function Cord({ dark, onToggle }: { dark: boolean; onToggle: () => void }) {
  const [pull, setPull] = useState(0);
  const start = useRef(0);
  return (
    <div className="relative h-28">
      <Status light={dark} />
      <button
        type="button"
        aria-label={dark ? "Pull cord for light mode" : "Pull cord for dark mode"}
        className="absolute left-1/2 top-0 z-10 -translate-x-1/2"
        onPointerDown={(e) => {
          start.current = e.clientY - pull;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          setPull(Math.max(0, Math.min(78, e.clientY - start.current)));
        }}
        onPointerUp={() => {
          if (pull > 48) onToggle();
          setPull(0);
        }}
      >
        <svg width="36" height={70 + pull} viewBox={`0 0 36 ${70 + pull}`} aria-hidden>
          <line x1="18" y1="0" x2="18" y2={28 + pull} stroke={dark ? "#888" : "#222"} strokeWidth="2" />
          <circle cx="18" cy={40 + pull} r="12" fill={dark ? "#3a3a3a" : "#ffe38a"} stroke="#111" />
          <circle cx="18" cy={46 + pull} r="5" fill="#111" />
        </svg>
      </button>
    </div>
  );
}
