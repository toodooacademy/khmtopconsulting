import { useMemo, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type Tab = "today" | "vitals" | "records" | "visits" | "schedule" | "medicines" | "care";
type Metric = "calories" | "heart" | "glucose" | "pressure" | "sleep" | "steps";

const patient = "Ava";

const week: Record<Metric, number[]> = {
  calories: [62, 70, 58, 80, 74, 66, 90],
  heart: [48, 52, 44, 60, 55, 42, 38],
  glucose: [40, 55, 48, 62, 58, 70, 52],
  pressure: [50, 48, 60, 55, 52, 64, 58],
  sleep: [70, 64, 80, 60, 74, 68, 72],
  steps: [40, 55, 48, 72, 60, 80, 66],
};

const month: Record<Metric, number[]> = {
  calories: [40, 55, 48, 62, 58, 44, 70, 66, 52, 48, 60, 72, 50, 46, 64, 58, 42, 55, 60, 48, 70, 62, 40, 58, 66, 52, 48, 74, 60, 55],
  heart: [46, 50, 42, 55, 48, 40, 52, 58, 44, 49, 53, 47, 42, 60, 55, 48, 44, 50, 46, 52, 40, 58, 49, 45, 51, 47, 43, 56, 50, 48],
  glucose: [38, 42, 55, 48, 60, 52, 44, 58, 62, 40, 46, 50, 66, 48, 42, 55, 60, 45, 50, 58, 40, 62, 48, 44, 52, 46, 70, 55, 48, 42],
  pressure: [52, 48, 55, 60, 50, 46, 58, 62, 54, 48, 50, 56, 60, 45, 52, 58, 49, 55, 47, 63, 50, 48, 57, 52, 46, 60, 54, 49, 51, 47],
  sleep: [72, 68, 60, 74, 80, 66, 70, 62, 76, 64, 58, 72, 78, 60, 66, 74, 70, 64, 80, 68, 62, 74, 70, 66, 78, 60, 72, 68, 64, 76],
  steps: [30, 48, 55, 40, 62, 70, 44, 58, 66, 50, 42, 60, 74, 48, 55, 68, 40, 52, 64, 58, 46, 70, 60, 50, 66, 54, 48, 72, 58, 62],
};

const summaries: Record<Metric, { today: string; avg: string; best: string; delta: string }> = {
  calories: { today: "1,840", avg: "1,920", best: "1,610", delta: "-4.1%" },
  heart: { today: "61 bpm", avg: "60 bpm", best: "58 bpm", delta: "-1.2%" },
  glucose: { today: "93", avg: "97", best: "88", delta: "-3.4%" },
  pressure: { today: "128/79", avg: "126/78", best: "118/74", delta: "+0.8%" },
  sleep: { today: "7.4h", avg: "7.1h", best: "8.2h", delta: "+4.0%" },
  steps: { today: "8,420", avg: "7,640", best: "12,110", delta: "+6.2%" },
};

export function Sorrel({ interactive = false }: DemoProps) {
  const [tab, setTab] = useState<Tab>("today");
  const [metric, setMetric] = useState<Metric>("heart");
  const [range, setRange] = useState<"7" | "30">("30");
  const [vitals, setVitals] = useState({ hr: 68, resp: 14.5, sys: 128, dia: 79, glucose: 93 });
  const [macros, setMacros] = useState({ p: 77, c: 223, f: 75 });
  const [logOpen, setLogOpen] = useState(false);
  const [mealOpen, setMealOpen] = useState(false);
  const [medTaken, setMedTaken] = useState(false);
  const [tool, setTool] = useState<string | null>(null);

  const bars = range === "7" ? week[metric] : month[metric];
  const summary = summaries[metric];
  const dateLabel = useMemo(
    () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }),
    [],
  );

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative h-full w-full overflow-hidden bg-[#eef3f1] text-[#1c2430]">
      <div className="demo-scroll h-full overflow-y-auto px-6 pb-24 pt-4">
        <div className="flex items-center justify-between rounded-full bg-white/80 px-3 py-2 shadow-sm ring-1 ring-black/5">
          <div className="flex items-center gap-2 pl-1">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#1f8a70] text-sm text-white">✿</span>
            <span className="font-semibold">Sorrel</span>
          </div>
          <nav className="flex items-center gap-1 text-sm">
            {(
              [
                ["today", "Today", ""],
                ["vitals", "Vitals", ""],
                ["records", "Records", "4"],
                ["visits", "Visits", ""],
                ["schedule", "Schedule", ""],
                ["medicines", "Medicines", medTaken ? "" : "1"],
                ["care", "Care team", "2"],
              ] as const
            ).map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={cx("flex items-center gap-1 rounded-full px-3 py-1.5", tab === id ? "bg-[#1c2430] text-white" : "text-[#5c6772]")}
              >
                {label}
                {count ? <span className={cx("rounded-full px-1.5 text-[10px]", tab === id ? "bg-white/20" : "bg-[#e7eeeb]")}>{count}</span> : null}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-2 pr-1">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-sm ring-1 ring-black/5">⌕</span>
            <span className="relative grid h-8 w-8 place-items-center rounded-full bg-white text-sm ring-1 ring-black/5">
              ⌁<i className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#e15b64]" />
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-[#d7efe4] text-xs font-bold text-[#1f8a70]">AL</span>
          </div>
        </div>

        {tab === "today" && (
          <>
            <div className="mt-5 flex items-end justify-between">
              <div>
                <p className="text-sm text-[#6b756e]">{dateLabel}</p>
                <h1 className="text-4xl font-semibold tracking-tight">Good evening, {patient}</h1>
              </div>
              <div className="flex gap-2">
                <span className="rounded-full bg-white px-3 py-2 text-sm shadow-sm ring-1 ring-black/5">4 upcoming</span>
                <button type="button" onClick={() => setLogOpen(true)} className="rounded-full bg-[#1c2430] px-4 py-2 text-sm font-semibold text-white">
                  + Log a reading
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-3">
              <Vital icon="♡" value={`${vitals.hr} bpm`} label="Heart rate · live" color="#e46b8a" data={[40, 55, 48, 62, 44, 70, 52, 60]} />
              <Vital icon="◌" value={`${vitals.resp} br/min`} label="Respiration" color="#3aa7b8" data={[30, 50, 40, 60, 35, 55, 45, 50]} />
              <Vital icon="◷" value={`${vitals.sys}/${vitals.dia}`} label="Blood pressure" color="#7a7ad8" data={[50, 60, 45, 70, 55, 48, 66, 58]} />
              <Vital icon="◉" value={`${vitals.glucose} mg/dL`} label="Fasting glucose" color="#e0a15a" data={[40, 42, 60, 55, 48, 70, 52, 46]} />
            </div>

            <section className="mt-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Your week</h2>
                  <p className="text-xs text-[#6b756e]">Resting {metric === "heart" ? "heart rate, measured overnight." : `${metric}, trailing window.`}</p>
                </div>
                <div className="flex rounded-full bg-[#f3f6f4] p-1 text-xs">
                  {(["7", "30"] as const).map((item) => (
                    <button key={item} type="button" onClick={() => setRange(item)} className={cx("rounded-full px-3 py-1", range === item ? "bg-white shadow-sm" : "text-[#6b756e]")}>
                      {item} days
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    ["calories", "Calories"],
                    ["heart", "Heart rate"],
                    ["glucose", "Glucose"],
                    ["pressure", "Pressure"],
                    ["sleep", "Sleep"],
                    ["steps", "Steps"],
                  ] as const
                ).map(([id, label]) => (
                  <button key={id} type="button" onClick={() => setMetric(id)} className={cx("rounded-full px-3 py-1 text-xs", metric === id ? "bg-[#1c2430] text-white" : "bg-[#f3f6f4] text-[#3c4652]")}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-4 grid grid-cols-4 gap-4 text-sm">
                <Stat k="Today" v={summary.today} />
                <Stat k="Average" v={summary.avg} />
                <Stat k="Best day" v={summary.best} />
                <Stat k="vs previous period" v={summary.delta} accent />
              </div>
              <div className="mt-4 flex h-36 items-end gap-[3px]">
                {bars.map((value, i) => (
                  <motion.div
                    key={`${metric}-${range}-${i}`}
                    className="flex-1 rounded-t-sm bg-[#d5ddd8]"
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(8, value)}%` }}
                    transition={{ duration: 0.45, delay: Math.min(i * 0.012, 0.25) }}
                    style={{ background: metric === "heart" ? "#c5d5ce" : "#d7e0da" }}
                  />
                ))}
              </div>
            </section>

            <div className="mt-4 grid grid-cols-[1.4fr_.8fr_.5fr] gap-3">
              <div className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5">
                <Macro label="Protein" value={macros.p} goal={95} color="#1f8a70" />
                <Macro label="Carbs" value={macros.c} goal={240} color="#5b4db7" />
                <Macro label="Fat" value={macros.f} goal={70} color="#e0a15a" />
              </div>
              <button type="button" onClick={() => setMealOpen(true)} className="rounded-3xl bg-white text-sm font-semibold shadow-sm ring-1 ring-black/5">
                + Log a meal
              </button>
              <div />
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <section className="rounded-3xl bg-gradient-to-br from-[#e7f6ef] to-white p-5 shadow-sm ring-1 ring-black/5">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">Health score</h3>
                    <p className="text-xs text-[#6b756e]">Last 7 days · sleep, movement, pressure, doses</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-6">
                  <Ring />
                  <ul className="space-y-1 text-xs text-[#3c4652]">
                    <li>● Sleep 82</li>
                    <li>● Movement 74</li>
                    <li>● Pressure 69</li>
                  </ul>
                </div>
              </section>
              <section className="rounded-3xl bg-[#16181d] p-5 text-white">
                <h3 className="font-semibold">Next visits</h3>
                <p className="text-xs text-white/50">4 booked</p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#efe1c8] text-xs font-bold text-[#5c4630]">PR</span>
                  <div>
                    <p className="text-sm font-medium">Priya Raman</p>
                    <p className="text-xs text-white/50">Thursday · 9:40 · Endocrinology</p>
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-[#d5e7f5] text-xs font-bold text-[#23445c]">JL</span>
                  <div>
                    <p className="text-sm font-medium">Jonah Lee</p>
                    <p className="text-xs text-white/50">Friday · 15:10 · Physio</p>
                  </div>
                </div>
              </section>
            </div>
          </>
        )}

        {tab === "vitals" && <List title="Recent readings" rows={[`${vitals.hr} bpm heart rate · just now`, `${vitals.sys}/${vitals.dia} mmHg · this morning`, `${vitals.glucose} mg/dL fasting · this morning`, `${vitals.resp} breaths / min · overnight`]} />}
        {tab === "records" && <List title="Records" rows={["Lab panel · 2 Nov", "Imaging note · 18 Oct", "Discharge summary · 3 Sep", "Vaccine card · 2024"]} />}
        {tab === "visits" && <List title="Visits" rows={["Priya Raman · Thu 9:40", "Jonah Lee · Fri 15:10", "Annual physical · 12 Dec", "Dental cleaning · 4 Jan"]} />}
        {tab === "schedule" && (
          <section className="mt-6 rounded-3xl bg-white p-5">
            <h2 className="text-xl font-semibold">This week</h2>
            <div className="mt-4 grid grid-cols-7 gap-2 text-center text-sm">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => (
                <div key={day} className={cx("rounded-2xl py-4", i === 3 ? "bg-[#1c2430] text-white" : "bg-[#f4f7f5]")}>
                  <p className="text-xs opacity-70">{day}</p>
                  <p className="text-lg font-semibold">{10 + i}</p>
                  {i === 3 && <p className="text-[10px]">Priya</p>}
                </div>
              ))}
            </div>
          </section>
        )}
        {tab === "medicines" && (
          <section className="mt-6 rounded-3xl bg-white p-5">
            <h2 className="text-xl font-semibold">Medicines</h2>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#f4f7f5] px-4 py-4">
              <div>
                <p className="font-medium">Lisinopril 10 mg</p>
                <p className="text-xs text-[#6b756e]">Once daily · morning</p>
              </div>
              <button type="button" onClick={() => setMedTaken((v) => !v)} className={cx("rounded-full px-4 py-2 text-sm font-semibold", medTaken ? "bg-[#1f8a70] text-white" : "bg-[#1c2430] text-white")}>
                {medTaken ? "Taken" : "Mark taken"}
              </button>
            </div>
          </section>
        )}
        {tab === "care" && (
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[
              ["Priya Raman", "Endocrinology", "PR"],
              ["Jonah Lee", "Physiotherapy", "JL"],
            ].map(([name, role, initials]) => (
              <article key={name} className="rounded-3xl bg-white p-5">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-[#d7efe4] font-bold text-[#1f8a70]">{initials}</span>
                <h3 className="mt-3 text-lg font-semibold">{name}</h3>
                <p className="text-sm text-[#6b756e]">{role}</p>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/90 px-2 py-2 shadow-lg ring-1 ring-black/5 backdrop-blur">
        {[
          ["search", "⌕"],
          ["add", "+"],
          ["cal", "▦"],
          ["bell", "⌁"],
          ["more", "◎"],
        ].map(([id, glyph]) => (
          <button key={id} type="button" aria-label={id} onClick={() => setTool(tool === id ? null : id)} className={cx("relative grid h-10 w-10 place-items-center rounded-full text-sm", tool === id && "bg-[#1c2430] text-white")}>
            {glyph}
            {id === "bell" && <i className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#e15b64]" />}
          </button>
        ))}
        {tool && (
          <div className="absolute bottom-14 left-1/2 w-56 -translate-x-1/2 rounded-2xl bg-white p-3 text-xs shadow-xl ring-1 ring-black/5">
            {tool === "search" && "Search records, visits, medicines."}
            {tool === "add" && (
              <div className="grid gap-1">
                <button type="button" className="rounded-lg px-2 py-1 text-left hover:bg-[#f4f7f5]" onClick={() => setLogOpen(true)}>
                  Log a reading
                </button>
                <button type="button" className="rounded-lg px-2 py-1 text-left hover:bg-[#f4f7f5]" onClick={() => setMealOpen(true)}>
                  Log a meal
                </button>
              </div>
            )}
            {tool === "cal" && "Next: Priya Raman, Thursday 9:40."}
            {tool === "bell" && "Lab results are ready to review."}
            {tool === "more" && "Care team, export, sharing."}
          </div>
        )}
      </div>

      {logOpen && (
        <Sheet title="Log a reading" onClose={() => setLogOpen(false)}>
          <LogForm
            onSave={(key, value) => {
              setVitals((prev) => ({ ...prev, [key]: value }));
              setLogOpen(false);
              setTab("today");
            }}
          />
        </Sheet>
      )}
      {mealOpen && (
        <Sheet title="Log a meal" onClose={() => setMealOpen(false)}>
          <MealForm
            onSave={(p, c, f) => {
              setMacros((prev) => ({ p: prev.p + p, c: prev.c + c, f: prev.f + f }));
              setMealOpen(false);
            }}
          />
        </Sheet>
      )}
    </div>
  );
}

function Vital({ icon, value, label, color, data }: { icon: string; value: string; label: string; color: string; data: number[] }) {
  const d = data.map((v, i) => `${i === 0 ? "M" : "L"} ${(i / (data.length - 1)) * 78} ${26 - (v / 100) * 20}`).join(" ");
  return (
    <article className="flex items-center justify-between rounded-3xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">
      <div>
        <p className="text-xl font-semibold">
          <span className="mr-1 text-sm" style={{ color }}>{icon}</span>
          {value}
        </p>
        <p className="text-xs text-[#6b756e]">{label}</p>
      </div>
      <svg viewBox="0 0 80 28" className="h-8 w-20" aria-hidden>
        <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
      </svg>
    </article>
  );
}

function Stat({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div>
      <p className="text-xs text-[#6b756e]">{k}</p>
      <p className={cx("text-2xl font-semibold", accent && "text-[#1f8a70]")}>{v}</p>
    </div>
  );
}

function Macro({ label, value, goal, color }: { label: string; value: number; goal: number; color: string }) {
  const pct = Math.min(100, Math.round((value / goal) * 100));
  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between text-sm">
        <span>{label}</span>
        <span className="text-[#6b756e]">
          {value} / {goal}g
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-[#eef2f0]">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

function Ring() {
  const r = 42;
  const c = 2 * Math.PI * r;
  const segments = [
    { value: 32, color: "#5b6cff" },
    { value: 24, color: "#37c48a" },
    { value: 20, color: "#f2b23a" },
    { value: 24, color: "#ef8b8b" },
  ];
  let offset = 0;
  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28" aria-label="Health score 82">
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e6eeea" strokeWidth="12" />
      {segments.map((seg) => {
        const dash = (seg.value / 100) * c;
        const el = (
          <circle
            key={seg.color}
            cx="60"
            cy="60"
            r={r}
            fill="none"
            stroke={seg.color}
            strokeWidth="12"
            strokeDasharray={`${dash} ${c - dash}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            transform="rotate(-90 60 60)"
          />
        );
        offset += dash;
        return el;
      })}
      <text x="60" y="64" textAnchor="middle" fontSize="18" fontWeight="700" fill="#1c2430">
        82
      </text>
    </svg>
  );
}

function List({ title, rows }: { title: string; rows: string[] }) {
  return (
    <section className="mt-6 rounded-3xl bg-white p-5">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-3 divide-y divide-black/5">
        {rows.map((row) => (
          <li key={row} className="py-3 text-sm">
            {row}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="absolute inset-0 z-30 grid place-items-center bg-black/35 p-8">
      <div className="w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-full bg-[#f3f6f4]">
            ×
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function LogForm({ onSave }: { onSave: (key: "hr" | "resp" | "sys" | "glucose", value: number) => void }) {
  const [kind, setKind] = useState<"hr" | "resp" | "sys" | "glucose">("hr");
  const [value, setValue] = useState("70");
  return (
    <form
      className="grid gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        onSave(kind, Number(value));
      }}
    >
      <label className="grid gap-1 text-sm">
        Metric
        <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="rounded-xl bg-[#f4f7f5] px-3 py-2">
          <option value="hr">Heart rate</option>
          <option value="resp">Respiration</option>
          <option value="sys">Systolic pressure</option>
          <option value="glucose">Glucose</option>
        </select>
      </label>
      <label className="grid gap-1 text-sm">
        Value
        <input value={value} onChange={(e) => setValue(e.target.value)} inputMode="decimal" className="rounded-xl bg-[#f4f7f5] px-3 py-2" />
      </label>
      <button type="submit" className="rounded-full bg-[#1c2430] py-2.5 text-sm font-semibold text-white">
        Save reading
      </button>
    </form>
  );
}

function MealForm({ onSave }: { onSave: (p: number, c: number, f: number) => void }) {
  const meals = [
    { name: "Greek yogurt bowl", p: 18, c: 32, f: 6 },
    { name: "Chicken grain plate", p: 34, c: 48, f: 12 },
    { name: "Salmon & greens", p: 29, c: 12, f: 16 },
  ];
  return (
    <div className="grid gap-2">
      {meals.map((meal) => (
        <button key={meal.name} type="button" onClick={() => onSave(meal.p, meal.c, meal.f)} className="rounded-2xl bg-[#f4f7f5] px-3 py-3 text-left text-sm">
          <span className="font-medium">{meal.name}</span>
          <span className="mt-0.5 block text-xs text-[#6b756e]">
            P {meal.p}g · C {meal.c}g · F {meal.f}g
          </span>
        </button>
      ))}
    </div>
  );
}
