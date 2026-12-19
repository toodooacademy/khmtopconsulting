import { useEffect, useMemo, useState } from "react";
import data from "./tracker-sites.json";
import { HostingPanel } from "./Hosting";
import { LockButton } from "./PinGate";

type Site = (typeof data.sites)[number];

const SITE_TRACKER = "https://top-site-tracker.onrender.com/#/home";
const BASE = import.meta.env.BASE_URL || "/";
const DASH_KEY = "khm-visits-dashboard-url";
const ME_KEY = "tc_me";

const STATUS_LABEL: Record<string, string> = { live: "Live", demo: "Demo", hold: "On hold", progress: "In progress", "in-progress": "In progress" };
const STATUS_STYLE: Record<string, string> = {
  live: "bg-[#e6f4ea] text-[#1e7a3a]",
  demo: "bg-[#fbe9df] text-[#9a3412]",
  hold: "bg-[#f1ece3] text-[#6b6157]",
};
const statusLabel = (s: string) => STATUS_LABEL[s] ?? (s ? s.charAt(0).toUpperCase() + s.slice(1) : "Unknown");

function readLS(k: string) { try { return localStorage.getItem(k) ?? ""; } catch { return ""; } }
function writeLS(k: string, v: string | null) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* ignore */ } }

function thumbSrc(t: string) {
  if (!t) return "";
  return /^https?:\/\//.test(t) ? t : BASE + t.replace(/^\//, "");
}

export function TrackingApp({ embedded = false, onBack }: { embedded?: boolean; onBack?: () => void }) {
  const [view, setView] = useState<"sites" | "visits" | "hosting">(() => (/hosting/.test(location.hash) ? "hosting" : /visits/.test(location.hash) ? "visits" : "sites"));
  const body = (
    <div className={embedded ? "min-w-0" : "mx-auto min-w-0 max-w-6xl px-4 py-5"}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a3412]">TOP Consulting</p>
          <h1 className="font-serif text-3xl sm:text-4xl">Tracking</h1>
        </div>
        <div className="flex gap-2 rounded-full bg-white p-1 ring-1 ring-[#e7dfd4]">
          {([["sites", "Site Tracker"], ["visits", "Visit Tracking"], ["hosting", "Hosting"]] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => { setView(id); window.history.replaceState(null, "", location.pathname + location.search + (id === "sites" ? "#/tracking" : "#/" + id)); }}
              className={"rounded-full px-4 py-2 text-sm font-semibold " + (view === id ? "bg-[#c2410c] text-white" : "text-[#5c534c]")}>
              {label}
            </button>
          ))}
        </div>
      </div>
      {view === "sites" ? <SiteTracker /> : view === "visits" ? <VisitTracking /> : <HostingPanel />}
      {onBack && (
        <button type="button" onClick={onBack} className="mt-6 text-sm font-semibold text-[#9a3412]">← Back to admin sign in</button>
      )}
    </div>
  );
  if (embedded) return body;
  return (
    <div className="min-h-screen bg-[#f7f3ec] text-[#1c1612]">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#e7dfd4] bg-[#f7f3ec]/95 px-4 py-3 backdrop-blur">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a3412]">KHM admin</p>
          <p className="text-sm">TOP Consulting tracking</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={BASE} className="rounded-full bg-white px-3 py-2 text-sm ring-1 ring-[#e7dfd4]">Live site</a>
          {onBack && <button type="button" onClick={onBack} className="rounded-full px-3 py-2 text-sm">← Admin</button>}
          <LockButton />
        </div>
      </header>
      {body}
    </div>
  );
}

function SiteTracker() {
  const sites = data.sites as Site[];
  const cats = data.categories;
  const catName = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c.name])), [cats]);
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(60);

  const statuses = useMemo(() => {
    const m: Record<string, number> = {};
    sites.forEach((s) => { m[s.status] = (m[s.status] ?? 0) + 1; });
    return m;
  }, [sites]);
  const catCounts = useMemo(() => {
    const m: Record<string, number> = {};
    sites.forEach((s) => { m[s.categoryId] = (m[s.categoryId] ?? 0) + 1; });
    return m;
  }, [sites]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return sites.filter((s) =>
      (cat === "all" || s.categoryId === cat) &&
      (status === "all" || s.status === status) &&
      (!needle || [s.name, s.client, s.city, s.domain, s.hosting, catName[s.categoryId]].some((v) => (v ?? "").toLowerCase().includes(needle))),
    );
  }, [sites, cat, status, q, catName]);

  useEffect(() => { setLimit(60); }, [cat, status, q]);

  const metrics: { key: string; label: string; value: number }[] = [
    { key: "all", label: "Total sites", value: sites.length },
    ...["live", "demo", "hold"].filter((k) => statuses[k]).map((k) => ({ key: k, label: statusLabel(k), value: statuses[k]! })),
    ...Object.keys(statuses).filter((k) => !["live", "demo", "hold"].includes(k)).map((k) => ({ key: k, label: statusLabel(k), value: statuses[k]! })),
    { key: "cats", label: "Categories", value: cats.filter((c) => catCounts[c.id]).length },
  ];

  return (
    <div className="grid gap-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {metrics.map((m) => {
          const active = m.key !== "cats" && status === m.key;
          return (
            <button key={m.key} type="button" disabled={m.key === "cats"}
              onClick={() => setStatus(m.key === "all" ? "all" : status === m.key ? "all" : m.key)}
              className={"rounded-3xl bg-white p-4 text-left shadow-sm ring-1 " + (active ? "ring-[#c2410c]" : "ring-[#e7dfd4]")}>
              <p className="font-serif text-3xl">{m.value}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#5c534c]">{m.label}</p>
            </button>
          );
        })}
      </div>

      <div className="min-w-0 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-[#e7dfd4] sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sites, clients, cities…" aria-label="Search sites"
            className="min-w-0 flex-1 rounded-full border border-[#e7dfd4] bg-[#f7f3ec] px-4 py-2.5 text-sm outline-none focus:border-[#c2410c]" />
          <a href={SITE_TRACKER} target="_blank" rel="noopener" className="rounded-full bg-[#c2410c] px-4 py-2.5 text-sm font-semibold text-white">Open in Site Tracker ↗</a>
        </div>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {[{ id: "all", name: "All" }, ...cats.filter((c) => catCounts[c.id])].map((c) => (
            <button key={c.id} type="button" onClick={() => setCat(c.id)}
              className={"shrink-0 rounded-full px-3 py-1.5 text-sm " + (cat === c.id ? "bg-[#1c1612] text-white" : "bg-[#f7f3ec] text-[#1c1612] ring-1 ring-[#e7dfd4]")}>
              {c.name} <span className="opacity-70">{c.id === "all" ? sites.length : catCounts[c.id]}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-[#5c534c]">{filtered.length} shown · catalog snapshot from Site Tracker</p>

        <ul className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.slice(0, limit).map((s) => (
            <li key={s.id} className="flex min-w-0 gap-3 rounded-2xl bg-[#f7f3ec] p-3 ring-1 ring-[#efe7db]">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-white ring-1 ring-[#e7dfd4]">
                {s.thumb ? <img src={thumbSrc(s.thumb)} alt="" loading="lazy" className="h-full w-full object-cover object-top" /> : <div className="grid h-full w-full place-items-center text-xs text-[#9a8f84]">No preview</div>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="truncate text-sm font-semibold" title={s.name}>{s.name}</p>
                  <span className={"shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold " + (STATUS_STYLE[s.status] ?? "bg-white text-[#5c534c]")}>{statusLabel(s.status)}</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#5c534c]">{catName[s.categoryId] ?? s.categoryId}{s.city ? " · " + s.city : ""}</p>
                <p className="truncate text-xs text-[#7a7068]">{s.domain}{s.hosting ? " · " + s.hosting : ""}</p>
                {(s.plan || s.lastContact) && (
                  <p className="truncate text-xs text-[#7a7068]">{s.plan ? "Plan: " + s.plan : ""}{s.plan && s.lastContact ? " · " : ""}{s.lastContact ? "Last contact " + s.lastContact : ""}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {s.demoUrl && <a href={s.demoUrl} target="_blank" rel="noopener" className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#9a3412] ring-1 ring-[#e7dfd4]">Open demo ↗</a>}
                  {s.adminUrl && <a href={s.adminUrl} target="_blank" rel="noopener" className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold ring-1 ring-[#e7dfd4]">Open admin ↗</a>}
                </div>
              </div>
            </li>
          ))}
        </ul>
        {filtered.length === 0 && <p className="py-8 text-center text-sm text-[#5c534c]">No sites match.</p>}
        {filtered.length > limit && (
          <div className="mt-4 text-center">
            <button type="button" onClick={() => setLimit((n) => n + 60)} className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[#e7dfd4]">Show more ({filtered.length - limit} left)</button>
          </div>
        )}
      </div>
    </div>
  );
}

function VisitTracking() {
  const [me, setMe] = useState(() => readLS(ME_KEY) === "1");
  const [dash, setDash] = useState(() => readLS(DASH_KEY));
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");
  const origin = typeof location !== "undefined" ? location.origin : "https://khmtopconsulting.com";

  const saveDash = () => {
    const v = draft.trim();
    try {
      const u = new URL(v);
      if (u.protocol !== "https:" || u.hostname !== "top-demo-visits.toodoo-stories-app.workers.dev") throw new Error();
      writeLS(DASH_KEY, u.toString());
      setDash(u.toString());
      setDraft("");
      setErr("");
    } catch {
      setErr("Paste the full https://top-demo-visits… visits dashboard link.");
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dfd4]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-2xl">Showroom visits</h2>
          <span className="rounded-full bg-[#e6f4ea] px-2.5 py-1 text-xs font-semibold text-[#1e7a3a]">● Active</span>
        </div>
        <dl className="mt-4 grid gap-2 text-sm">
          <div className="flex justify-between gap-3 rounded-2xl bg-[#f7f3ec] px-3 py-2"><dt className="text-[#5c534c]">Tracked site</dt><dd className="font-semibold">khmtopconsulting.com</dd></div>
          <div className="flex justify-between gap-3 rounded-2xl bg-[#f7f3ec] px-3 py-2"><dt className="text-[#5c534c]">Tracker name</dt><dd className="font-semibold">khmtopconsulting</dd></div>
          <div className="flex justify-between gap-3 rounded-2xl bg-[#f7f3ec] px-3 py-2"><dt className="text-[#5c534c]">Your visits</dt><dd className="font-semibold">{me ? "Excluded on this browser" : "Counted on this browser"}</dd></div>
        </dl>
        <div className="mt-4 flex flex-wrap gap-2">
          {me ? (
            <button type="button" onClick={() => { writeLS(ME_KEY, null); setMe(false); }} className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[#e7dfd4]">Count my visits again</button>
          ) : (
            <a href={origin + "/?me=1"} className="rounded-full bg-[#c2410c] px-4 py-2 text-sm font-semibold text-white">Mark this browser as mine (?me=1)</a>
          )}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-[#5c534c]">Open the ?me=1 link once on each phone or computer you use, so your own visits are left out of the visitor numbers.</p>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dfd4]">
        <h2 className="font-serif text-2xl">Visits dashboard</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#5c534c]">The live visits dashboard is PIN-protected. Pick <strong>khmtopconsulting</strong> in its site filter to see showroom visits.</p>
        {dash ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <a href={dash} target="_blank" rel="noopener noreferrer" className="rounded-full bg-[#c2410c] px-4 py-2 text-sm font-semibold text-white">Open visits dashboard ↗</a>
            <button type="button" onClick={() => { writeLS(DASH_KEY, null); setDash(""); }} className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[#e7dfd4]">Forget link</button>
          </div>
        ) : (
          <form className="mt-4 grid gap-2" onSubmit={(e) => { e.preventDefault(); saveDash(); }}>
            <label className="grid gap-1 text-sm font-semibold">Dashboard link
              <input type="url" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="https://top-demo-visits…" autoComplete="off"
                className="rounded-2xl border border-[#e7dfd4] px-3 py-2.5 font-normal" />
            </label>
            <button type="submit" className="justify-self-start rounded-full bg-[#c2410c] px-4 py-2 text-sm font-semibold text-white">Save on this browser</button>
            {err && <p className="text-xs text-[#9a3412]">{err}</p>}
            <p className="text-xs text-[#5c534c]">Saved only in this browser, never in the site.</p>
          </form>
        )}
        <a href={SITE_TRACKER} target="_blank" rel="noopener" className="mt-4 inline-block text-sm font-semibold text-[#9a3412]">Open Site Tracker app ↗</a>
      </div>
    </div>
  );
}
