import { useEffect, useMemo, useState } from "react";
import bundled from "../content/site.json";
import { TrackingApp } from "./Tracking";
import { LockButton } from "./PinGate";
import {
  clearToken,
  contentAt,
  latestWorkflow,
  listContentCommits,
  loadToken,
  publish,
  readRemoteContent,
  signIn,
} from "./github";

type Site = typeof bundled;
type Demo = Site["demos"][number];
type Tab = "overview" | "brand" | "demos" | "categories" | "services" | "contact";

const LIVE = "https://khmtopconsulting.com/";

export function AdminApp() {
  const [token, setToken] = useState(loadToken);
  const [login, setLogin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [site, setSite] = useState<Site>(bundled);
  const [tab, setTab] = useState<Tab>("overview");
  const [selected, setSelected] = useState<string>(bundled.demos[0]?.id ?? "");
  const [uploads, setUploads] = useState<{ path: string; base64: string }[]>([]);
  const [status, setStatus] = useState("");
  const [history, setHistory] = useState<{ sha: string; message: string; date: string }[]>([]);

  useEffect(() => {
    if (!token) return;
    setBusy(true);
    signIn(token)
      .then(async (user) => {
        setLogin(user.login);
        setError("");
        try {
          setSite(await readRemoteContent(token));
        } catch {
          setSite(bundled);
        }
        setHistory(await listContentCommits(token).catch(() => []));
      })
      .catch((err: Error) => {
        setLogin("");
        setError(err.message);
        clearToken();
        setToken("");
      })
      .finally(() => setBusy(false));
  }, [token]);

  const demo = site.demos.find((item) => item.id === selected) ?? null;
  const previewDemos = useMemo(
    () => site.demos.filter((item) => item.visible).sort((a, b) => a.order - b.order),
    [site.demos],
  );

  const patchDemo = (id: string, patch: Partial<Demo>) => {
    setSite((current) => ({
      ...current,
      demos: current.demos.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const move = (id: string, dir: -1 | 1) => {
    setSite((current) => {
      const ordered = [...current.demos].sort((a, b) => a.order - b.order);
      const index = ordered.findIndex((item) => item.id === id);
      const next = index + dir;
      if (index < 0 || next < 0 || next >= ordered.length) return current;
      const copy = [...ordered];
      const [row] = copy.splice(index, 1);
      copy.splice(next, 0, row!);
      return { ...current, demos: copy.map((item, order) => ({ ...item, order })) };
    });
  };

  const onSave = async () => {
    setBusy(true);
    setStatus("Publishing…");
    try {
      const next = {
        ...site,
        brand: { ...site.brand, emailIsPlaceholder: site.brand.email.trim().endsWith(".example") },
      };
      setSite(next);
      const sha = await publish(token, next, uploads, "Update showcase content from the admin");
      setUploads([]);
      setStatus(`Published ${sha.slice(0, 7)}. GitHub Actions is rebuilding the live site.`);
      setHistory(await listContentCommits(token).catch(() => history));
      const run = await latestWorkflow(token).catch(() => null);
      if (run) setStatus(`Published ${sha.slice(0, 7)}. Workflow ${run.status}${run.conclusion ? ` (${run.conclusion})` : ""}.`);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Publish failed");
    } finally {
      setBusy(false);
    }
  };

  const [tracking, setTracking] = useState(() => /^#\/?(tracking|sites|visits|hosting)/.test(location.hash));
  useEffect(() => {
    const onHash = () => setTracking(/^#\/?(tracking|sites|visits|hosting)/.test(location.hash));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  const openTracking = () => { location.hash = "#/tracking"; setTracking(true); };
  const closeTracking = () => { window.history.replaceState(null, "", location.pathname + location.search); setTracking(false); };

  if (tracking) return <TrackingApp onBack={closeTracking} />;

  if (!login) {
    return (
      <main className="mx-auto min-h-screen max-w-lg bg-[#f7f3ec] px-4 py-16 text-[#1c1612]">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a3412]">KHM Top Consulting</p>
        <h1 className="mt-2 font-serif text-4xl">Admin</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#5c534c]">
          Only the GitHub account <strong>toodooacademy</strong> can sign in, and only with a token that can push to toodooacademy/app-trailers. The token stays in this browser. It is never saved in the site.
        </p>
        <form
          className="mt-6 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const input = new FormData(event.currentTarget).get("token");
            setToken(String(input ?? "").trim());
          }}
        >
          <label className="grid gap-1 text-sm font-semibold">
            Fine-grained personal access token
            <input name="token" type="password" autoComplete="off" required className="rounded-2xl border border-[#e7dfd4] bg-white px-3 py-3 font-normal" />
          </label>
          <button type="submit" className="rounded-full bg-[#c2410c] py-3 text-sm font-semibold text-white" disabled={busy}>
            {busy ? "Checking…" : "Sign in"}
          </button>
        </form>
        <LockButton className="mt-3 w-full !py-3" />
        <button type="button" onClick={openTracking} className="mt-4 w-full rounded-full bg-white py-3 text-sm font-semibold text-[#9a3412] ring-1 ring-[#e7dfd4]">
          TOP Consulting tracking →
        </button>
        {error && <p className="mt-4 rounded-2xl bg-white px-4 py-3 text-sm text-[#9a3412] ring-1 ring-[#e7dfd4]">{error}</p>}
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#f7f3ec] text-[#1c1612]">
      <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 border-b border-[#e7dfd4] bg-[#f7f3ec]/95 px-4 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a3412]">KHM admin</p>
          <p className="text-sm">Signed in as {login}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={LIVE} className="rounded-full bg-white px-3 py-2 text-sm ring-1 ring-[#e7dfd4]">Live site</a>
          <button type="button" onClick={onSave} disabled={busy} className="rounded-full bg-[#c2410c] px-3 py-2 text-sm font-semibold text-white">
            Save & publish
          </button>
          <button type="button" onClick={() => { clearToken(); setLogin(""); setToken(""); }} className="rounded-full px-3 py-2 text-sm">
            Log out
          </button>
          <LockButton />
        </div>
      </header>
      <div className="mx-auto grid max-w-6xl gap-4 px-4 py-4 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
            <button type="button" onClick={openTracking} className="rounded-full bg-white px-3 py-2 text-left text-sm font-semibold text-[#9a3412] ring-1 ring-[#e7dfd4]">
              TOP tracking
            </button>
          {(["overview", "brand", "demos", "categories", "services", "contact"] as Tab[]).map((item) => (
            <button key={item} type="button" onClick={() => setTab(item)} className={`rounded-full px-3 py-2 text-left text-sm capitalize ${tab === item ? "bg-[#1c1612] text-white" : "bg-white ring-1 ring-[#e7dfd4]"}`}>
              {item}
            </button>
          ))}
        </nav>
        <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-[#e7dfd4] sm:p-6">
          {status && <p className="mb-4 text-sm text-[#9a3412]">{status}</p>}
          {tab === "overview" && (
            <div>
              <h1 className="font-serif text-3xl">Dashboard</h1>
              <p className="mt-2 text-sm text-[#5c534c]">{previewDemos.length} visible of {site.demos.length} demos. Accent {site.brand.accent}.</p>
              <ul className="mt-4 space-y-2 text-sm">
                {history.map((item) => (
                  <li key={item.sha} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#f7f3ec] px-3 py-2">
                    <span>{item.message} · {item.date.slice(0, 10)}</span>
                    <button
                      type="button"
                      className="font-semibold text-[#9a3412]"
                      onClick={async () => {
                        setSite(await contentAt(token, item.sha));
                        setStatus(`Loaded ${item.sha.slice(0, 7)}. Save & publish to make it live.`);
                      }}
                    >
                      Revert to this
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {tab === "brand" && (
            <div className="grid gap-3">
              <h1 className="font-serif text-3xl">Brand</h1>
              {(["name", "mark", "eyebrow", "headlineLead", "headlineAccent", "lede", "ctaLabel", "contactLabel", "footer", "accent"] as const).map((key) => (
                <label key={key} className="grid gap-1 text-sm font-semibold">
                  {key}
                  {key === "lede" || key === "footer" ? (
                    <textarea value={site.brand[key]} onChange={(e) => setSite({ ...site, brand: { ...site.brand, [key]: e.target.value } })} className="rounded-2xl border border-[#e7dfd4] px-3 py-2 font-normal" rows={3} />
                  ) : (
                    <input value={site.brand[key]} onChange={(e) => setSite({ ...site, brand: { ...site.brand, [key]: e.target.value } })} className="rounded-2xl border border-[#e7dfd4] px-3 py-2 font-normal" />
                  )}
                </label>
              ))}
              <h2 className="mt-4 font-serif text-2xl">Navigation</h2>
              {site.nav.map((item, index) => (
                <div key={index} className="grid grid-cols-2 gap-2">
                  <input aria-label={`Nav label ${index + 1}`} value={item.label} onChange={(e) => setSite({ ...site, nav: site.nav.map((row, i) => i === index ? { ...row, label: e.target.value } : row) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
                  <input aria-label={`Nav link ${index + 1}`} value={item.href} onChange={(e) => setSite({ ...site, nav: site.nav.map((row, i) => i === index ? { ...row, href: e.target.value } : row) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
                </div>
              ))}
              <h2 className="mt-2 font-serif text-2xl">Stat labels</h2>
              {site.stats.map((item, index) => (
                <label key={item.id} className="grid gap-1 text-sm font-semibold">
                  {item.id}
                  <input value={item.label} onChange={(e) => setSite({ ...site, stats: site.stats.map((row, i) => i === index ? { ...row, label: e.target.value } : row) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
                </label>
              ))}
              <label className="grid gap-1 text-sm font-semibold">
                Hero sample count
                <input
                  type="number"
                  min={1}
                  max={8}
                  value={site.heroCount}
                  onChange={(e) => setSite({ ...site, heroCount: Math.max(1, Math.min(8, Number(e.target.value) || 1)) })}
                  className="w-28 rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal"
                />
              </label>
              <p className="text-xs text-[#5c534c]">The hero scrolls this many demos from the top of the list, unless specific demos are marked for the hero stack.</p>
              <h2 className="mt-2 font-serif text-2xl">Featured fallback</h2>
              <label className="grid gap-1 text-sm font-semibold">Name
                <input value={site.featured.name} onChange={(e) => setSite({ ...site, featured: { ...site.featured, name: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Note
                <textarea value={site.featured.note} onChange={(e) => setSite({ ...site, featured: { ...site.featured, note: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" rows={2} />
              </label>
              {(["gridEyebrow", "gridTitle", "servicesEyebrow", "servicesHeading", "contactEyebrow", "secondaryCta", "featuredPrefix"] as const).map((key) => (
                <label key={key} className="grid gap-1 text-sm font-semibold">
                  {key}
                  <input value={site.sections[key]} onChange={(e) => setSite({ ...site, sections: { ...site.sections, [key]: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
                </label>
              ))}
              <div className="mt-2 rounded-3xl p-5 ring-1 ring-[#e7dfd4]" style={{ background: "#f7f3ec" }}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: site.brand.accent }}>Live preview</p>
                <p className="mt-2 font-serif text-3xl text-[#1c1612]">{site.brand.headlineLead}</p>
                <p className="font-serif text-3xl italic" style={{ color: site.brand.accent }}>{site.brand.headlineAccent}</p>
                <p className="mt-2 text-sm text-[#5c534c]">{site.brand.lede}</p>
                <span className="mt-3 inline-block rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: site.brand.accent }}>{site.brand.ctaLabel}</span>
              </div>
            </div>
          )}
          {tab === "demos" && (
            <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
              <div>
                <button
                  type="button"
                  className="mb-2 w-full rounded-full bg-[#1c1612] py-2 text-sm text-white"
                  onClick={() => {
                    const id = `demo-${site.demos.length + 1}`;
                    const row: Demo = { ...site.demos[0]!, id, name: "New demo", kind: "client", liveUrl: "https://", summary: "Describe it.", details: "Describe it.", visible: true, order: site.demos.length, featured: false, heroFeatured: false, thumbnail: "" };
                    setSite({ ...site, demos: [...site.demos, row] });
                    setSelected(id);
                  }}
                >
                  Add demo
                </button>
                <ul className="space-y-1">
                  {site.demos.slice().sort((a, b) => a.order - b.order).map((item) => (
                    <li
                      key={item.id}
                      draggable
                      onDragStart={(event) => event.dataTransfer.setData("text/plain", item.id)}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        const from = event.dataTransfer.getData("text/plain");
                        if (!from || from === item.id) return;
                        setSite((current) => {
                          const ordered = [...current.demos].sort((a, b) => a.order - b.order);
                          const moving = ordered.find((row) => row.id === from);
                          const rest = ordered.filter((row) => row.id !== from);
                          const at = rest.findIndex((row) => row.id === item.id);
                          if (!moving || at < 0) return current;
                          rest.splice(at, 0, moving);
                          return { ...current, demos: rest.map((row, order) => ({ ...row, order })) };
                        });
                      }}
                    >
                      <button type="button" onClick={() => setSelected(item.id)} className={`w-full rounded-xl px-2 py-2 text-left text-sm ${selected === item.id ? "bg-[#f8ebe3]" : "hover:bg-[#f7f3ec]"}`}>
                        {item.visible ? "" : "Hidden · "}{item.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              {demo && (
                <div className="grid gap-2">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-[#e7dfd4]" onClick={() => move(demo.id, -1)}>Up</button>
                    <button type="button" className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-[#e7dfd4]" onClick={() => move(demo.id, 1)}>Down</button>
                    <button type="button" className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-[#e7dfd4]" onClick={() => patchDemo(demo.id, { visible: !demo.visible })}>{demo.visible ? "Hide" : "Show"}</button>
                    <button type="button" className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-[#e7dfd4]" onClick={() => patchDemo(demo.id, { heroFeatured: !demo.heroFeatured })}>{demo.heroFeatured ? "In the hero" : "Add to hero"}</button>
                    <button
                      type="button"
                      className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-[#e7dfd4]"
                      onClick={() => {
                        const id = `${demo.id}-copy-${site.demos.length + 1}`;
                        setSite({ ...site, demos: [...site.demos, { ...demo, id, name: `${demo.name} copy`, order: site.demos.length }] });
                        setSelected(id);
                      }}
                    >
                      Duplicate
                    </button>
                    <button type="button" className="rounded-full px-3 py-1 text-sm text-[#9a3412]" onClick={() => setSite({ ...site, demos: site.demos.filter((item) => item.id !== demo.id) })}>Delete</button>
                  </div>
                  {(["name", "summary", "details", "category", "categoryLabel", "platform", "frame", "kind", "url", "liveUrl", "note", "accent"] as const).map((key) => (
                    <label key={key} className="grid gap-1 text-xs font-semibold">
                      {key}
                      <input value={String(demo[key] ?? "")} onChange={(e) => patchDemo(demo.id, { [key]: e.target.value })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 text-sm font-normal" />
                    </label>
                  ))}
                  <label className="text-xs font-semibold">
                    Thumbnail
                    <input
                      type="file"
                      accept="image/*"
                      className="mt-1 block text-sm font-normal"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () => {
                          const raw = String(reader.result ?? "");
                          const base64 = raw.split(",")[1] ?? "";
                          const path = `showcase-src/public/uploads/${demo.id}-${file.name.replace(/[^\w.-]/g, "")}`;
                          setUploads((current) => [...current.filter((item) => !item.path.endsWith(demo.id)), { path, base64 }]);
                          patchDemo(demo.id, { thumbnail: path.replace("showcase-src/public/", "") });
                        };
                        reader.readAsDataURL(file);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
          )}
          {tab === "categories" && (
            <div className="grid gap-3">
              <h1 className="font-serif text-3xl">Categories</h1>
              <p className="text-sm text-[#5c534c]">These are the filter chips above the grid. The All chip is always shown.</p>
              {site.categories.map((item, index) => (
                <div key={index} className="grid gap-2 rounded-2xl bg-[#f7f3ec] p-3 sm:grid-cols-[1fr_1fr_auto]">
                  <input aria-label="Category id" value={item.id} onChange={(e) => setSite({ ...site, categories: site.categories.map((row, i) => i === index ? { ...row, id: e.target.value } : row) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2" />
                  <input aria-label="Category label" value={item.label} onChange={(e) => setSite({ ...site, categories: site.categories.map((row, i) => i === index ? { ...row, label: e.target.value } : row) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2" />
                  <button type="button" className="text-sm text-[#9a3412]" onClick={() => setSite({ ...site, categories: site.categories.filter((_, i) => i !== index) })}>Remove</button>
                </div>
              ))}
              <button type="button" className="rounded-full bg-[#1c1612] px-4 py-2 text-sm text-white" onClick={() => setSite({ ...site, categories: [...site.categories, { id: `category-${site.categories.length + 1}`, label: "New category" }] })}>Add category</button>
            </div>
          )}
          {tab === "services" && (
            <div className="grid gap-3">
              <h1 className="font-serif text-3xl">Services</h1>
              {site.services.map((service, index) => (
                <div key={index} className="grid gap-2 rounded-2xl bg-[#f7f3ec] p-3">
                  <input value={service.title} onChange={(e) => setSite({ ...site, services: site.services.map((item, i) => i === index ? { ...item, title: e.target.value } : item) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2" />
                  <textarea value={service.body} onChange={(e) => setSite({ ...site, services: site.services.map((item, i) => i === index ? { ...item, body: e.target.value } : item) })} className="rounded-xl border border-[#e7dfd4] px-3 py-2" rows={2} />
                  <button type="button" className="text-left text-sm text-[#9a3412]" onClick={() => setSite({ ...site, services: site.services.filter((_, i) => i !== index) })}>Remove</button>
                </div>
              ))}
              <button type="button" className="rounded-full bg-[#1c1612] px-4 py-2 text-sm text-white" onClick={() => setSite({ ...site, services: [...site.services, { title: "New service", body: "Describe it." }] })}>Add service</button>
              <div className="grid gap-3 sm:grid-cols-2">
                {site.services.map((service) => (
                  <article key={service.title} className="rounded-3xl bg-white p-4 ring-1 ring-[#e7dfd4]">
                    <h3 className="font-serif text-2xl">{service.title}</h3>
                    <p className="mt-1 text-sm text-[#5c534c]">{service.body}</p>
                  </article>
                ))}
              </div>
            </div>
          )}
          {tab === "contact" && (
            <div className="grid gap-3">
              <h1 className="font-serif text-3xl">Contact</h1>
              <label className="grid gap-1 text-sm font-semibold">Email
                <input value={site.brand.email} onChange={(e) => setSite({ ...site, brand: { ...site.brand, email: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Headline
                <input value={site.brand.contactHeadline} onChange={(e) => setSite({ ...site, brand: { ...site.brand, contactHeadline: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Body
                <textarea value={site.brand.contactBody} onChange={(e) => setSite({ ...site, brand: { ...site.brand, contactBody: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" rows={3} />
              </label>
              <label className="grid gap-1 text-sm font-semibold">Location
                <input value={site.brand.location} onChange={(e) => setSite({ ...site, brand: { ...site.brand, location: e.target.value } })} className="rounded-xl border border-[#e7dfd4] px-3 py-2 font-normal" />
              </label>
              <p className="text-xs text-[#9a3412]">The current address is a placeholder until you replace it here and publish.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
