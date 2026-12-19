import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type View = "splash" | "signin" | "loading" | "home" | "drops" | "track" | "shipping" | "account";
type Status = "In transit" | "On process" | "Delivered";

type Shipment = {
  id: string;
  from: string;
  to: string;
  fromFlag: string;
  toFlag: string;
  status: Status;
  cost: number;
  eta: string;
};

const shipments: Shipment[] = [
  { id: "HK-482910", from: "Berlin", to: "Paris", fromFlag: "🇩🇪", toFlag: "🇫🇷", status: "In transit", cost: 28, eta: "6 min" },
  { id: "HK-229481", from: "Milan", to: "Zurich", fromFlag: "🇮🇹", toFlag: "🇨🇭", status: "Delivered", cost: 19, eta: "Done" },
  { id: "HK-110284", from: "Lisbon", to: "Madrid", fromFlag: "🇵🇹", toFlag: "🇪🇸", status: "On process", cost: 22, eta: "Today" },
  { id: "HK-773012", from: "Oslo", to: "Copenhagen", fromFlag: "🇳🇴", toFlag: "🇩🇰", status: "In transit", cost: 31, eta: "2h" },
];

const drops = [
  { name: "Cedar Hall Point", dist: "0.4 km", note: "Locker · until 21:00" },
  { name: "Mira Station Locker", dist: "0.9 km", note: "Staffed · open" },
  { name: "Riverside Hub", dist: "1.4 km", note: "Counter · closes 18:00" },
];

const route = [
  { x: 36, y: 150 },
  { x: 90, y: 120 },
  { x: 140, y: 90 },
  { x: 190, y: 110 },
  { x: 250, y: 70 },
  { x: 310, y: 48 },
];

export function Hopscotch({ interactive = false }: DemoProps) {
  const [view, setView] = useState<View>(interactive ? "splash" : "home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(shipments[0]!.id);
  const [minutes, setMinutes] = useState(6);
  const [filter, setFilter] = useState<"All" | "Transit" | "On Process" | "Delivered">("All");
  const [service, setService] = useState("Send");

  const active = shipments.find((s) => s.id === activeId) ?? shipments[0]!;

  useEffect(() => {
    if (view !== "splash") return;
    const t = window.setTimeout(() => setView("signin"), 2100);
    return () => window.clearTimeout(t);
  }, [view]);

  useEffect(() => {
    if (view !== "loading") return;
    const t = window.setTimeout(() => setView("home"), 1500);
    return () => window.clearTimeout(t);
  }, [view]);

  useEffect(() => {
    if (!interactive || view !== "track" || minutes <= 0) return;
    const t = window.setTimeout(() => setMinutes((m) => m - 1), 1100);
    return () => window.clearTimeout(t);
  }, [interactive, view, minutes]);

  const goTrack = (id: string) => {
    setActiveId(id);
    setMinutes(6);
    setView("track");
  };

  const signIn = () => setView("loading");

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative flex h-full w-full flex-col bg-[#f7f4ef] text-[#1c140f]">
      {view === "splash" && <Splash />}
      {view === "signin" && (
        <SignIn
          email={email}
          password={password}
          setEmail={setEmail}
          setPassword={setPassword}
          onSubmit={signIn}
          onGuest={() => goTrack(shipments[0]!.id)}
        />
      )}
      {view === "loading" && <Loading />}
      {view !== "splash" && view !== "signin" && view !== "loading" && (
        <>
          <div className="demo-scroll min-h-0 flex-1 overflow-y-auto pb-20">
            {view === "home" && (
              <Home
                service={service}
                setService={setService}
                query={query}
                setQuery={setQuery}
                onSearch={() => {
                  const hit = shipments.find((s) => s.id.toLowerCase() === query.trim().toLowerCase());
                  goTrack(hit?.id ?? shipments[0]!.id);
                }}
                onOpen={goTrack}
              />
            )}
            {view === "drops" && <Drops onOpen={() => goTrack(active.id)} />}
            {view === "track" && <Track shipment={active} minutes={minutes} />}
            {view === "shipping" && <Shipping filter={filter} setFilter={setFilter} onOpen={goTrack} />}
            {view === "account" && <Account onOut={() => setView("signin")} />}
          </div>
          <nav className="absolute bottom-0 left-0 right-0 grid grid-cols-4 border-t border-black/5 bg-white/95 px-2 py-2 text-[11px] backdrop-blur">
            {(
              [
                ["home", "Home"],
                ["drops", "Drops"],
                ["shipping", "Shipping"],
                ["account", "Account"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setView(id)} className={cx("py-1", view === id ? "font-bold text-[#ef6a1a]" : "text-black/45")}>
                {label}
              </button>
            ))}
          </nav>
        </>
      )}
    </div>
  );
}

function Bar() {
  return (
    <div className="flex h-12 items-end justify-between px-5 pb-1 text-[12px] font-semibold">
      <span>2:31</span>
      <span className="flex gap-1" aria-hidden>
        <i className="h-2.5 w-3 rounded-sm bg-current opacity-70" />
        <i className="h-2.5 w-4 rounded-sm bg-current" />
      </span>
    </div>
  );
}

function Splash() {
  return (
    <div className="relative h-full overflow-hidden bg-[#efe8dc]">
      <svg viewBox="0 0 390 844" className="absolute inset-0 h-full w-full" aria-hidden>
        <rect width="390" height="844" fill="#efe8dc" />
        <g fill="#e4d9c8">
          <rect x="16" y="70" width="70" height="90" rx="8" />
          <rect x="100" y="40" width="60" height="70" rx="8" />
          <rect x="250" y="80" width="110" height="80" rx="8" />
          <rect x="20" y="250" width="120" height="100" rx="10" />
          <rect x="230" y="280" width="130" height="90" rx="10" />
          <rect x="40" y="500" width="90" height="110" rx="8" />
          <rect x="200" y="520" width="150" height="80" rx="8" />
        </g>
        <path d="M0 190 H390 M0 430 H390 M150 0 V844" stroke="#f7f4ef" strokeWidth="26" />
        <path d="M0 190 H390 M0 430 H390 M150 0 V844" stroke="#f0a15a" strokeWidth="2" strokeDasharray="6 8" />
      </svg>
      <motion.div
        className="absolute top-[168px]"
        initial={{ x: -50 }}
        animate={{ x: 360 }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
      >
        <Scooter />
      </motion.div>
      <div className="absolute inset-x-0 bottom-24 text-center">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="text-4xl font-semibold tracking-tight text-[#ef6a1a]">
          Hopscotch
        </motion.p>
        <p className="mt-1 text-sm text-black/50">Send it across town in a few hops.</p>
      </div>
    </div>
  );
}

function Scooter() {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" aria-hidden>
      <ellipse cx="27" cy="46" rx="16" ry="4" fill="rgba(0,0,0,.15)" />
      <circle cx="16" cy="36" r="6" fill="#222" />
      <circle cx="38" cy="36" r="6" fill="#222" />
      <path d="M18 34 H34 L40 22 H28" stroke="#ef6a1a" strokeWidth="3" fill="none" />
      <circle cx="30" cy="16" r="6" fill="#f2c1a0" />
      <path d="M24 14 h12 v4 h-8z" fill="#ef6a1a" />
      <rect x="32" y="20" width="10" height="8" rx="1.5" fill="#fff" stroke="#ef6a1a" />
    </svg>
  );
}

function SignIn({
  email,
  password,
  setEmail,
  setPassword,
  onSubmit,
  onGuest,
}: {
  email: string;
  password: string;
  setEmail: (v: string) => void;
  setPassword: (v: string) => void;
  onSubmit: () => void;
  onGuest: () => void;
}) {
  return (
    <div className="demo-scroll h-full overflow-y-auto bg-white">
      <div className="bg-gradient-to-b from-[#ffd7b8] to-white px-6 pb-4 pt-12 text-center">
        <p className="text-sm font-semibold text-[#ef6a1a]">Hopscotch</p>
        <CourierArt />
        <h1 className="text-2xl font-semibold">Welcome back</h1>
      </div>
      <form
        className="grid gap-3 px-6"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email or phone" aria-label="Email or phone" className="rounded-2xl bg-[#f6f3ee] px-4 py-3 text-sm outline-none" />
        <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" aria-label="Password" className="rounded-2xl bg-[#f6f3ee] px-4 py-3 text-sm outline-none" />
        <div className="flex justify-between text-[11px] text-black/45">
          <span>Keep me signed in</span>
          <span>Forgot password?</span>
        </div>
        <button type="submit" className="rounded-full bg-[#ef6a1a] py-3 text-sm font-semibold text-white">
          Log in
        </button>
        <p className="text-center text-[11px] text-black/40">or continue with</p>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onSubmit} className="rounded-2xl border border-black/10 py-2.5 text-sm">
            Google
          </button>
          <button type="button" onClick={onSubmit} className="rounded-2xl border border-black/10 py-2.5 text-sm">
            Apple
          </button>
        </div>
        <button type="button" onClick={onGuest} className="py-2 text-sm font-semibold text-[#ef6a1a]">
          Quick track as guest
        </button>
      </form>
    </div>
  );
}

function CourierArt() {
  return (
    <svg viewBox="0 0 200 150" className="mx-auto h-36 w-52" aria-hidden>
      <ellipse cx="100" cy="132" rx="50" ry="8" fill="#f3d2b4" />
      <rect x="118" y="70" width="36" height="28" rx="4" fill="#ef6a1a" />
      <path d="M78 78 q22 -28 44 0 v40 h-44z" fill="#ff8a3d" />
      <circle cx="100" cy="52" r="18" fill="#f0c2a4" />
      <path d="M84 50 q16 -22 34 0 v8 h-34z" fill="#ef6a1a" />
      <circle cx="94" cy="52" r="1.6" fill="#3a2418" />
      <circle cx="106" cy="52" r="1.6" fill="#3a2418" />
      <path d="M70 96 q-16 8 -8 22" stroke="#3a2418" strokeWidth="4" fill="none" />
    </svg>
  );
}

function Loading() {
  return (
    <div className="grid h-full place-items-center bg-gradient-to-b from-[#fff4ea] to-white text-center">
      <div>
        <motion.div animate={{ x: [0, 12, 0] }} transition={{ repeat: Infinity, duration: 1.2 }} className="mx-auto">
          <svg width="88" height="64" viewBox="0 0 88 64" aria-hidden>
            <circle cx="18" cy="18" r="10" fill="none" stroke="#ef6a1a" strokeWidth="3" />
            <path d="M18 12 v7 l4 2" stroke="#ef6a1a" strokeWidth="2" />
            <rect x="36" y="28" width="40" height="18" rx="3" fill="#ef6a1a" />
            <circle cx="46" cy="50" r="5" fill="#1c140f" />
            <circle cx="68" cy="50" r="5" fill="#1c140f" />
            <path d="M36 36 h14" stroke="#fff" />
          </svg>
        </motion.div>
        <p className="mt-3 text-sm font-semibold text-[#ef6a1a]">Signing you in…</p>
      </div>
    </div>
  );
}

function Home({
  service,
  setService,
  query,
  setQuery,
  onSearch,
  onOpen,
}: {
  service: string;
  setService: (v: string) => void;
  query: string;
  setQuery: (v: string) => void;
  onSearch: () => void;
  onOpen: (id: string) => void;
}) {
  return (
    <div>
      <div className="bg-gradient-to-b from-[#ff8a33] to-[#ef6a1a] px-4 pb-5 text-white">
        <Bar />
        <p className="text-sm text-white/80">Good afternoon, Mira</p>
        <div className="mt-3 rounded-3xl bg-white/15 p-4 ring-1 ring-white/25">
          <p className="text-[11px] uppercase tracking-[0.14em] text-white/75">Current delivery</p>
          <p className="text-3xl font-semibold tracking-tight">{shipments[0]!.id}</p>
          <p className="text-xs text-white/75">21 Oct 2026 → 24 Oct 2026</p>
          <div className="relative mt-4 h-6">
            <div className="absolute left-0 right-0 top-2 border-t-2 border-dashed border-white/70" />
            <motion.span className="absolute top-0 text-sm" animate={{ left: ["0%", "70%", "0%"] }} transition={{ duration: 4, repeat: Infinity }}>
              🚚
            </motion.span>
          </div>
        </div>
      </div>
      <div className="px-4 pt-4">
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Enter tracking number" aria-label="Tracking number" className="flex-1 rounded-2xl bg-white px-3 py-3 text-sm outline-none ring-1 ring-black/5" />
          <button type="submit" className="rounded-2xl bg-[#1c140f] px-3 text-xs font-semibold text-white">
            Track
          </button>
        </form>
        <p className="mt-4 text-sm font-semibold">Services</p>
        <div className="mt-2 grid grid-cols-5 gap-2 text-center text-[10px]">
          {["Ride", "Transit", "Car", "Truck", "Send"].map((item) => (
            <button key={item} type="button" onClick={() => setService(item)} className={cx("rounded-2xl py-3", service === item ? "bg-[#ef6a1a] text-white" : "bg-white")}>
              <span className="block text-base">{item === "Ride" ? "🛵" : item === "Transit" ? "🚇" : item === "Car" ? "🚗" : item === "Truck" ? "🚚" : "📦"}</span>
              {item}
            </button>
          ))}
        </div>
        <p className="mt-4 text-sm font-semibold">Active shipments</p>
        <ul className="mt-2 space-y-2">
          {shipments.slice(0, 2).map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => onOpen(item.id)} className="flex w-full items-center justify-between rounded-2xl bg-white px-3 py-3 text-left">
                <span>
                  <span className="text-sm font-semibold">
                    {item.fromFlag} {item.from} → {item.toFlag} {item.to}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-black/45">{item.id}</span>
                </span>
                <span className={cx("rounded-full px-2 py-1 text-[10px] font-semibold", item.status === "Delivered" ? "bg-[#e5f6ea] text-[#1c7a3e]" : "bg-[#fff1e6] text-[#c45512]")}>
                  {item.status}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-4 rounded-3xl bg-[#1c140f] p-4 text-white">
          <p className="text-xs text-white/50">This week · {service}</p>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <p className="text-4xl font-semibold">28</p>
              <p className="text-xs text-white/50">Hopscotch sent</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-semibold text-[#ffb27a]">92%</p>
              <p className="text-xs text-white/50">Delivered</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Drops({ onOpen }: { onOpen: () => void }) {
  const steps = ["Picked up", "At the hub", "Out for a hop", "Nearby"];
  return (
    <div className="px-4 pt-12">
      <h2 className="text-2xl font-semibold">Nearby drop-off</h2>
      <ol className="mt-4 space-y-3 border-l-2 border-dashed border-[#ef6a1a] pl-4">
        {steps.map((step, i) => (
          <li key={step} className="text-sm">
            <span className={cx("mr-2 inline-block h-2 w-2 rounded-full", i < 3 ? "bg-[#ef6a1a]" : "bg-black/20")} />
            {step}
          </li>
        ))}
      </ol>
      <ul className="mt-4 space-y-2">
        {drops.map((drop) => (
          <li key={drop.name}>
            <button type="button" onClick={onOpen} className="flex w-full items-center justify-between rounded-2xl bg-white px-3 py-3 text-left">
              <span>
                <span className="block text-sm font-semibold">{drop.name}</span>
                <span className="text-[11px] text-black/45">{drop.note}</span>
              </span>
              <span className="text-xs font-semibold text-[#ef6a1a]">{drop.dist}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Track({ shipment, minutes }: { shipment: Shipment; minutes: number }) {
  const t = minutes <= 0 ? 1 : (6 - minutes) / 6;
  const seg = t * (route.length - 1);
  const i = Math.min(route.length - 2, Math.floor(seg));
  const u = seg - i;
  const x = route[i]!.x + (route[i + 1]!.x - route[i]!.x) * u;
  const y = route[i]!.y + (route[i + 1]!.y - route[i]!.y) * u;
  const delivered = minutes <= 0;
  return (
    <div className="px-4 pt-12">
      <p className="text-xs font-semibold text-[#ef6a1a]">Track package</p>
      <h2 className="text-2xl font-semibold">{delivered ? "Delivered" : `Arriving in ${minutes} min`}</h2>
      <div className="relative mt-3 h-48 overflow-hidden rounded-3xl bg-[#d9e4d4]">
        <svg viewBox="0 0 340 180" className="h-full w-full" aria-hidden>
          <rect width="340" height="180" fill="#d7e6cc" />
          <rect x="16" y="16" width="70" height="40" fill="#c3d4b4" />
          <rect x="220" y="24" width="90" height="36" fill="#c9c09a" />
          <rect x="40" y="120" width="80" height="36" fill="#b7cba6" />
          <polyline points={route.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#ef6a1a" strokeWidth="5" strokeLinecap="round" />
        </svg>
        <span className="absolute text-lg" style={{ left: x - 10, top: y - 12 }}>
          🚚
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-white px-3 py-3">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ffd7b8] text-sm font-bold">NE</span>
          <div>
            <p className="text-sm font-semibold">Noah Ellis · 4.9</p>
            <p className="text-[11px] text-black/45">{delivered ? "Handed to Mira" : "On a scooter"}</p>
          </div>
        </div>
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-[#f6f3ee] px-2 py-1">Call</span>
          <span className="rounded-full bg-[#f6f3ee] px-2 py-1">Message</span>
        </div>
      </div>
      <div className="mt-3 rounded-2xl bg-white p-3 text-sm">
        <p className="text-[11px] text-black/40">Booking {shipment.id}</p>
        <div className="mt-2 grid grid-cols-4 gap-1 text-center text-[10px]">
          {["Booked", "Hub", "Hop", "Door"].map((step, index) => (
            <span key={step} className={cx("rounded-full py-1", index <= (delivered ? 3 : 2) ? "bg-[#ef6a1a] text-white" : "bg-[#f6f3ee]")}>
              {step}
            </span>
          ))}
        </div>
        <p className="mt-3">
          {shipment.fromFlag} {shipment.from} → {shipment.toFlag} {shipment.to}
        </p>
        <p className="text-xs text-black/45">Order cost ${shipment.cost.toFixed(2)}</p>
        <Box />
      </div>
    </div>
  );
}

function Box() {
  return (
    <svg viewBox="0 0 80 50" className="mt-2 h-12 w-20" aria-hidden>
      <path d="M8 16 L40 6 L72 16 L40 26 Z" fill="#ffb27a" />
      <path d="M8 16 V38 L40 48 V26 Z" fill="#ef6a1a" />
      <path d="M72 16 V38 L40 48 V26 Z" fill="#c45512" />
    </svg>
  );
}

function Shipping({
  filter,
  setFilter,
  onOpen,
}: {
  filter: "All" | "Transit" | "On Process" | "Delivered";
  setFilter: (f: "All" | "Transit" | "On Process" | "Delivered") => void;
  onOpen: (id: string) => void;
}) {
  const map: Record<string, Status | null> = { All: null, Transit: "In transit", "On Process": "On process", Delivered: "Delivered" };
  const rows = shipments.filter((s) => !map[filter] || s.status === map[filter]);
  return (
    <div className="px-4 pt-12">
      <h2 className="text-2xl font-semibold">My shipping</h2>
      <div className="mt-3 flex gap-2 overflow-x-auto">
        {(["All", "Transit", "On Process", "Delivered"] as const).map((item) => (
          <button key={item} type="button" onClick={() => setFilter(item)} className={cx("shrink-0 rounded-full px-3 py-1.5 text-xs", filter === item ? "bg-[#1c140f] text-white" : "bg-white")}>
            {item}
          </button>
        ))}
      </div>
      <ul className="mt-3 space-y-3">
        {rows.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onOpen(item.id)} className="relative block w-full overflow-hidden rounded-2xl bg-white p-3 text-left">
              <span
                className={cx(
                  "absolute right-[-28px] top-3 w-28 rotate-45 py-1 text-center text-[9px] font-bold text-white",
                  item.status === "Delivered" ? "bg-[#1c7a3e]" : item.status === "On process" ? "bg-[#3b6fd8]" : "bg-[#ef6a1a]",
                )}
              >
                {item.status}
              </span>
              <p className="text-sm font-semibold">
                {item.fromFlag} {item.from} → {item.toFlag} {item.to}
              </p>
              <p className="text-[11px] text-black/45">{item.id}</p>
              <p className="mt-1 text-xs">${item.cost.toFixed(2)}</p>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Account({ onOut }: { onOut: () => void }) {
  return (
    <div className="px-4 pt-12">
      <h2 className="text-2xl font-semibold">Mira Chen</h2>
      <p className="text-sm text-black/50">mira@hopscotch.example · Gold hops</p>
      <button type="button" onClick={onOut} className="mt-4 rounded-full bg-[#1c140f] px-4 py-2 text-sm font-semibold text-white">
        Sign out
      </button>
    </div>
  );
}
