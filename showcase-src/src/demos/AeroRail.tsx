import { useEffect, useId, useState } from "react";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type View = "home" | "results" | "seats" | "ticket";

const routes = [
  { id: "r1", from: "Los Angeles", to: "San Francisco", depart: "07:40", arrive: "10:05", time: "2h 25m", price: 89 },
  { id: "r2", from: "Los Angeles", to: "San Francisco", depart: "12:15", arrive: "14:40", time: "2h 25m", price: 112 },
  { id: "r3", from: "Los Angeles", to: "San Francisco", depart: "18:05", arrive: "20:28", time: "2h 23m", price: 76 },
];

const taken = new Set(["1A", "1B", "2D", "3C", "4A", "5B", "6D", "7C", "8A", "9B"]);

export function AeroRail({ interactive = false }: DemoProps) {
  const [view, setView] = useState<View>("home");
  const [progress, setProgress] = useState(0);
  const [from, setFrom] = useState("Los Angeles");
  const [to, setTo] = useState("San Francisco");
  const [picked, setPicked] = useState(routes[0]!);
  const [seats, setSeats] = useState<string[]>([]);

  useEffect(() => {
    if (interactive || view !== "home") return;
    let frame = 0;
    const start = performance.now();
    const loop = (t: number) => {
      setProgress((Math.sin((t - start) / 1600) + 1) / 2);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [interactive, view]);

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative h-full w-full overflow-hidden bg-[#8fd0ff] text-[#102033]">
      {view === "home" && (
        <div className="relative h-full">
          <Landscape progress={progress} />
          <div
            className="demo-scroll absolute inset-0 overflow-y-auto"
            onScroll={(e) => {
              if (!interactive) return;
              const el = e.currentTarget;
              const max = el.scrollHeight - el.clientHeight;
              setProgress(max <= 0 ? 0 : el.scrollTop / max);
            }}
          >
            <section className="flex h-full flex-col justify-end px-12 pb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#0c3b66]">AeroRail · Pacific line</p>
              <h1 className="mt-2 max-w-3xl text-6xl font-extrabold leading-[0.92] tracking-tight text-white drop-shadow-[0_8px_24px_rgba(12,59,102,.35)]">
                TRAVEL AT THE
                <br />
                SPEED OF TOMORROW
              </h1>
              <form
                className="mt-6 flex w-full max-w-3xl items-end gap-2 rounded-2xl bg-white/90 p-3 shadow-xl backdrop-blur"
                onSubmit={(e) => {
                  e.preventDefault();
                  setView("results");
                }}
              >
                <label className="grid flex-1 text-xs font-semibold">
                  From
                  <input value={from} onChange={(e) => setFrom(e.target.value)} className="mt-1 rounded-xl bg-[#f3f7fb] px-3 py-2 text-sm font-medium outline-none" />
                </label>
                <label className="grid flex-1 text-xs font-semibold">
                  To
                  <input value={to} onChange={(e) => setTo(e.target.value)} className="mt-1 rounded-xl bg-[#f3f7fb] px-3 py-2 text-sm font-medium outline-none" />
                </label>
                <button type="submit" className="rounded-xl bg-[#0c3b66] px-4 py-2.5 text-sm font-semibold text-white">
                  Find your journey
                </button>
              </form>
            </section>
            <section className="flex h-full flex-col items-start justify-center px-12">
              <h2 className="max-w-xl text-6xl font-extrabold leading-[0.92] tracking-tight text-white drop-shadow">
                SHAPED BY
                <br />
                THE WIND
              </h2>
              <p className="mt-4 max-w-md text-sm text-[#083154]">
                A low, quiet cabin. Windows the length of the car. The landscape does the talking.
              </p>
              <button type="button" onClick={() => setView("results")} className="mt-6 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-[#0c3b66] shadow">
                Book a seat
              </button>
            </section>
          </div>
        </div>
      )}

      {view !== "home" && (
        <div className="flex h-full flex-col bg-[#f4f8fb]">
          <header className="flex items-center justify-between bg-[#0c3b66] px-6 py-4 text-white">
            <button type="button" onClick={() => setView("home")} className="text-sm font-semibold tracking-[0.18em]">
              AERORAIL
            </button>
            <p className="text-sm">
              {from} → {to}
            </p>
          </header>
          {view === "results" && (
            <div className="demo-scroll min-h-0 flex-1 overflow-y-auto px-8 py-6">
              <h2 className="text-2xl font-bold">3 journeys today</h2>
              <ul className="mt-4 space-y-3">
                {routes.map((route) => (
                  <li key={route.id} className="flex items-center justify-between rounded-2xl bg-white px-5 py-4 shadow-sm">
                    <div>
                      <p className="text-lg font-semibold">
                        {route.depart} <span className="text-black/30">—</span> {route.arrive}
                      </p>
                      <p className="text-xs text-black/50">{route.time} · direct · window seats left</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-xl font-bold">${route.price}</p>
                      <button
                        type="button"
                        onClick={() => {
                          setPicked(route);
                          setSeats([]);
                          setView("seats");
                        }}
                        className="rounded-full bg-[#0c3b66] px-4 py-2 text-sm font-semibold text-white"
                      >
                        Select seats
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {view === "seats" && (
            <div className="grid min-h-0 flex-1 grid-cols-[1fr_280px]">
              <div className="demo-scroll overflow-y-auto px-8 py-6">
                <h2 className="text-xl font-bold">Choose a seat · {picked.depart}</h2>
                <p className="text-xs text-black/50">Aisle in the middle. Gray seats are taken.</p>
                <div className="mx-auto mt-4 w-[280px] rounded-[28px] bg-white p-4 shadow-sm">
                  <div className="mb-3 h-8 rounded-t-2xl bg-[#d7e6f2]" />
                  {Array.from({ length: 9 }, (_, row) => (
                    <div key={row} className="mb-1.5 grid grid-cols-[1fr_1fr_16px_1fr_1fr] gap-1.5">
                      {["A", "B", "C", "D"].map((letter, i) => {
                        const id = `${row + 1}${letter}`;
                        const busy = taken.has(id);
                        const on = seats.includes(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            disabled={busy}
                            style={{ gridColumn: i < 2 ? i + 1 : i + 2 }}
                            onClick={() =>
                              setSeats((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : prev.length >= 2 ? prev : [...prev, id]))
                            }
                            className={cx(
                              "h-8 rounded-md text-[11px] font-semibold",
                              busy && "bg-zinc-200 text-zinc-400",
                              !busy && !on && "bg-[#d9ecff] text-[#0c3b66]",
                              on && "bg-[#0c3b66] text-white",
                            )}
                          >
                            {id}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <aside className="flex flex-col justify-between border-l border-black/5 bg-white p-5">
                <div>
                  <p className="text-xs uppercase tracking-[0.16em] text-black/40">Your seat</p>
                  <p className="mt-2 text-2xl font-bold">{seats.length ? seats.join(", ") : "None yet"}</p>
                  <p className="mt-2 text-sm text-black/60">
                    {picked.depart} · ${picked.price} each
                  </p>
                  <p className="mt-4 text-lg font-semibold">Total ${picked.price * Math.max(seats.length, 0)}</p>
                </div>
                <button
                  type="button"
                  disabled={seats.length === 0}
                  onClick={() => setView("ticket")}
                  className="rounded-full bg-[#0c3b66] py-3 text-sm font-semibold text-white disabled:opacity-40"
                >
                  Confirm booking
                </button>
              </aside>
            </div>
          )}
          {view === "ticket" && (
            <div className="grid flex-1 place-items-center">
              <div className="w-[420px] rounded-3xl bg-white p-6 shadow-xl">
                <p className="text-xs uppercase tracking-[0.2em] text-[#0c3b66]">Boarding pass</p>
                <h2 className="mt-2 text-3xl font-bold">
                  {from.split(" ")[0]} → {to.split(" ")[0]}
                </h2>
                <p className="mt-1 text-sm text-black/55">
                  {picked.depart} – {picked.arrive} · Seats {seats.join(", ")}
                </p>
                <div className="mt-4 h-16 rounded-xl bg-[repeating-linear-gradient(90deg,#111_0_2px,transparent_2px_6px)]" />
                <button type="button" onClick={() => setView("home")} className="mt-5 text-sm font-semibold text-[#0c3b66] underline">
                  Back to the line
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Landscape({ progress }: { progress: number }) {
  const trainX = -180 + progress * 820;
  const skyId = useId().replace(/:/g, "");
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7ec8ff" />
          <stop offset="55%" stopColor="#b7e4ff" />
          <stop offset="100%" stopColor="#e7f6ff" />
        </linearGradient>
      </defs>
      <rect width="1280" height="800" fill={`url(#${skyId})`} />
      <circle cx="1040" cy="120" r="54" fill="#fff4c8" />
      <ellipse cx={260 + progress * 80} cy="90" rx="70" ry="22" fill="white" opacity="0.85" />
      <ellipse cx={420 + progress * 40} cy="110" rx="46" ry="16" fill="white" opacity="0.8" />
      <polygon points="0,360 180,250 320,340 480,210 640,350 820,230 980,340 1160,220 1280,360 1280,460 0,460" fill="#8fb56a" />
      <polygon points="0,430 160,360 300,430 520,340 760,450 980,360 1280,450 1280,560 0,560" fill="#6ea24e" />
      <polygon points="80,430 110,340 140,430" fill="#2f6b32" />
      <polygon points="200,450 240,330 280,450" fill="#245a30" />
      <polygon points="640,440 690,310 740,440" fill="#2c6434" />
      <polygon points="900,450 950,340 1000,450" fill="#1f5530" />
      <rect x="360" y="390" width="46" height="36" fill="#f4e2c4" />
      <polygon points="354,390 383,364 412,390" fill="#d4553a" />
      <rect x="760" y="400" width="54" height="40" fill="#f7efe2" />
      <polygon points="752,400 787,368 822,400" fill="#e07a3d" />
      <rect x="0" y="560" width="1280" height="240" fill="#3e8f45" />
      <path d="M0 620 H1280" stroke="#ded4c4" strokeWidth="18" />
      <path d="M0 612 H1280 M0 628 H1280" stroke="#8d8d8d" strokeWidth="3" />
      <g transform={`translate(${trainX} 548)`}>
        <path d="M30 62 L30 28 Q30 8 64 8 H250 Q300 8 330 36 L390 54 V70 H30Z" fill="white" />
        <path d="M64 8 H250 Q292 8 318 30 H64Z" fill="#e7eef3" />
        <rect x="78" y="16" width="26" height="14" rx="3" fill="#16384a" />
        <rect x="112" y="16" width="26" height="14" rx="3" fill="#16384a" />
        <rect x="146" y="16" width="26" height="14" rx="3" fill="#16384a" />
        <rect x="180" y="16" width="26" height="14" rx="3" fill="#16384a" />
        <rect x="214" y="16" width="26" height="14" rx="3" fill="#16384a" />
        <rect x="250" y="18" width="40" height="16" rx="8" fill="#d7e7f2" />
        <rect x="48" y="40" width="300" height="6" fill="#1f6feb" />
        <circle cx="80" cy="70" r="9" fill="#222" />
        <circle cx="140" cy="70" r="9" fill="#222" />
        <circle cx="250" cy="70" r="9" fill="#222" />
        <circle cx="320" cy="70" r="9" fill="#222" />
        <circle cx="80" cy="70" r="3" fill="#bbb" />
        <circle cx="140" cy="70" r="3" fill="#bbb" />
        <circle cx="250" cy="70" r="3" fill="#bbb" />
        <circle cx="320" cy="70" r="3" fill="#bbb" />
      </g>
    </svg>
  );
}
