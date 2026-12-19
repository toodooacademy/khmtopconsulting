import { useMemo, useState } from "react";
import data from "./tracker-sites.json";

type Site = (typeof data.sites)[number];

const DEFAULT = {
  id: "khm",
  name: "KHM TOP Consulting",
  domain: "khmtopconsulting.com",
  demoUrl: "https://khmtopconsulting.com/",
  repo: "toodooacademy/khmtopconsulting",
  hosting: "GitHub Pages",
};

const PLANS = [
  { id: "cloud-starter", name: "Cloud Starter", price: 12, badge: "Lowest price", features: ["One website on Cloudflare’s global network", "SSL, custom domain and monthly backups", "Email support"] },
  { id: "cloud-standard", name: "Cloud Standard", price: 19, badge: "", features: ["Everything in Cloud Starter", "30 minutes of edits each month", "Form handling, weekly backups and visitor stats"] },
] as const;

function repoOf(site: Site) {
  const m = site.demoUrl.match(/^https:\/\/toodooacademy\.github\.io\/([^\/?#]+)(?:\/([^\/?#]+))?/);
  if (m) return m[2] ? "toodooacademy/" + m[1] + " (" + m[2] + ")" : "toodooacademy/" + m[1];
  return "";
}

export function handoffUrl(p: { domain: string; site: string; source: string; repo: string; plan?: string }) {
  const q = new URLSearchParams();
  q.set("new", "1");
  if (p.domain) q.set("domain", p.domain);
  q.set("site", p.site);
  if (p.source) q.set("source", p.source);
  if (p.repo) q.set("repo", p.repo);
  if (p.plan) { q.set("plan", p.plan); q.set("cycle", "monthly"); }
  q.set("from", "khm-top-consulting-backend");
  return "https://clearlinehosting.com/onboard?" + q.toString().replace(/%20/g, "+");
}

export function HostingPanel() {
  const sites = data.sites as Site[];
  const [pick, setPick] = useState("khm");
  const [q, setQ] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [chosen, setChosen] = useState<string>("cloud-starter");

  const options = useMemo(() => {
    const n = q.trim().toLowerCase();
    return sites.filter((s) => s.id === pick || !n || (s.name + " " + s.domain + " " + s.client).toLowerCase().includes(n));
  }, [sites, q, pick]);

  const site = sites.find((s) => s.id === pick);
  const project = pick === "khm" || !site
    ? { ...DEFAULT, domain: customDomain.trim() || DEFAULT.domain }
    : {
        id: site.id,
        name: site.name,
        domain: customDomain.trim() || site.domain || "",
        demoUrl: site.demoUrl,
        repo: repoOf(site),
        hosting: site.hosting,
      };

  const url = (plan?: string) => handoffUrl({ domain: project.domain, site: project.name, source: project.demoUrl, repo: project.repo, plan });

  return (
    <div className="grid min-w-0 gap-4">
      <div className="min-w-0 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dfd4]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a3412]">Clearline Host</p>
            <h2 className="font-serif text-2xl sm:text-3xl">Move to Clearline Host</h2>
          </div>
          <span className="rounded-full bg-[#fbe9df] px-2.5 py-1 text-xs font-semibold text-[#9a3412]">Hosted on Cloudflare</span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="grid min-w-0 gap-1 text-sm font-semibold">Find a site
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the Site Tracker…" className="min-w-0 rounded-2xl border border-[#e7dfd4] px-3 py-2.5 font-normal" />
          </label>
          <label className="grid min-w-0 gap-1 text-sm font-semibold">Site
            <select value={pick} onChange={(e) => { setPick(e.target.value); setCustomDomain(""); }} className="min-w-0 max-w-full rounded-2xl border border-[#e7dfd4] bg-white px-3 py-2.5 font-normal">
              <option value="khm">KHM TOP Consulting · khmtopconsulting.com</option>
              {options.map((s) => <option key={s.id} value={s.id}>{s.name}{s.domain ? " · " + s.domain : ""}</option>)}
            </select>
          </label>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Domain", project.domain || "—"],
            ["Site name", project.name],
            ["Source", project.repo || project.demoUrl || "—"],
            ["Current hosting", project.hosting || "—"],
          ].map(([k, v]) => (
            <div key={k} className="min-w-0 rounded-2xl bg-[#f7f3ec] px-3 py-2.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5c534c]">{k}</p>
              <p className="truncate text-sm font-semibold" title={v}>{v}</p>
            </div>
          ))}
        </div>
        <label className="mt-3 grid min-w-0 gap-1 text-sm font-semibold sm:max-w-sm">Custom domain for this site (optional)
          <input value={customDomain} onChange={(e) => setCustomDomain(e.target.value)} placeholder={project.domain || "example.com"} autoComplete="off" className="min-w-0 rounded-2xl border border-[#e7dfd4] px-3 py-2.5 font-normal" />
        </label>
      </div>

      <div className="min-w-0 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dfd4]">
        <h2 className="font-serif text-2xl">Choose a Clearline Host plan</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {PLANS.map((p) => (
            <div key={p.id} onClick={() => setChosen(p.id)} className={"flex min-w-0 flex-col rounded-3xl bg-[#f7f3ec] p-4 ring-1 " + (chosen === p.id ? "ring-2 ring-[#c2410c]" : "ring-[#e7dfd4]")}>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-xl">{p.name}</h3>
                {p.badge && <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-[#9a3412] ring-1 ring-[#e7dfd4]">{p.badge}</span>}
              </div>
              <p className="mt-1 font-serif text-3xl">{"$" + p.price}<small className="font-sans text-sm text-[#5c534c]"> /month</small></p>
              <ul className="mt-3 grid flex-1 gap-1.5 text-sm text-[#3d352f]">
                {p.features.map((f) => <li key={f} className="flex gap-2"><span className="text-[#1e7a3a]">✓</span><span>{f}</span></li>)}
              </ul>
              <a href={url(p.id)} target="_blank" rel="noopener" onClick={() => setChosen(p.id)}
                className={"mt-4 rounded-full px-4 py-2.5 text-center text-sm font-semibold " + (p.id === "cloud-starter" ? "bg-[#c2410c] text-white" : "bg-white text-[#1c1612] ring-1 ring-[#e7dfd4]")}>
                Continue with {p.name} ↗
              </a>
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-2xl bg-[#f7f3ec] p-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5c534c]">Carried to Clearline Host with your pick</p>
          <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
            <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-[#e7dfd4]">Domain <b>{project.domain || "—"}</b></span>
            <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-[#e7dfd4]">Site <b>{project.name}</b></span>
            {project.repo && <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-[#e7dfd4]">Source <b>{project.repo}</b></span>}
            <span className="rounded-full bg-white px-2.5 py-1 ring-1 ring-[#e7dfd4]">Plan <b>{chosen === "cloud-standard" ? "Cloud Standard" : "Cloud Starter"}</b></span>
          </div>
        </div>
        <p className="mt-3 text-xs text-[#5c534c]">Opens Clearline Host in a new tab. Nothing is purchased or activated from this page, and no DNS is changed.</p>
      </div>

      <div className="min-w-0 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-[#e7dfd4]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl">Clearline Host connection</h2>
            <p className="text-sm text-[#5c534c]">Move my site · plan selection and migration</p>
          </div>
          <a href={url()} target="_blank" rel="noopener" className="rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-[#e7dfd4]">Open Clearline Host ↗</a>
        </div>
        <ol className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[["1", "Pick a plan", "Cloud Starter or Cloud Standard"], ["2", "Details carry over", "Domain, site name and source"], ["3", "Preview", "Check the copy before anything changes"], ["4", "Connect domain", "Only when you choose to point it to Clearline"]].map(([n, t, d]) => (
            <li key={n} className="rounded-2xl bg-[#f7f3ec] p-3">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-xs font-semibold text-[#9a3412] ring-1 ring-[#e7dfd4]">{n}</span>
              <p className="mt-2 text-sm font-semibold">{t}</p>
              <p className="text-xs text-[#5c534c]">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
