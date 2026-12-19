import { useEffect, useState } from "react";
import type { ClientSpec, DemoProps } from "../demos/types";
import { cx } from "../lib/cx";

export function LiveEmbed({
  interactive = false,
  spec,
}: DemoProps & { spec: ClientSpec }) {
  const [view, setView] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "blocked">("loading");
  const current = spec.views?.[view]?.url ?? spec.liveUrl;
  const shot = `${import.meta.env.BASE_URL}${spec.thumbnail || `clients/${spec.id}.jpg`}`;

  useEffect(() => {
    setPhase("loading");
    const timer = window.setTimeout(() => {
      setPhase((currentPhase) => (currentPhase === "loading" ? "blocked" : currentPhase));
    }, 20000);
    return () => window.clearTimeout(timer);
  }, [current]);

  if (!interactive) {
    return <Poster spec={spec} shot={shot} />;
  }

  return (
    <div data-mode="live" className="flex h-full w-full flex-col bg-white text-[#1c140f]">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-black/10 bg-[#f6f3ee] px-3 py-2">
        <span className="rounded-full bg-[#1c140f] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
          Live
        </span>
        <span className="text-xs font-semibold">{spec.categoryLabel}</span>
        {spec.note && <span className="text-[11px] text-black/50">{spec.note}</span>}
        <span className="ml-auto flex flex-wrap items-center gap-1.5">
          {spec.views?.map((item, i) => (
            <button
              key={item.url}
              type="button"
              onClick={() => setView(i)}
              className={cx(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                i === view ? "bg-[#1c140f] text-white" : "bg-white text-black/70 ring-1 ring-black/10",
              )}
            >
              {item.label}
            </button>
          ))}
          <a
            href={current}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-semibold text-[#1a100c]"
          >
            Open in new tab
          </a>
        </span>
      </div>
      <div className="relative min-h-0 flex-1 bg-[#eceae4]">
        {phase !== "blocked" && (
          <iframe
            key={current}
            title={spec.name}
            src={current}
            className="h-full w-full border-0 bg-white"
            onLoad={(event) => {
              const frame = event.currentTarget;
              try {
                const href = frame.contentWindow?.location.href ?? "";
                setPhase(href === "about:blank" || href === "" ? "blocked" : "ready");
              } catch {
                setPhase("ready");
              }
            }}
          />
        )}
        {phase === "loading" && (
          <div className="absolute inset-0 grid place-items-center bg-white/80 text-sm text-black/60">
            <span className="rounded-full bg-white px-4 py-2 shadow-sm ring-1 ring-black/5">Opening {spec.name}…</span>
          </div>
        )}
        {phase === "blocked" && <Fallback spec={spec} shot={shot} href={current} />}
      </div>
    </div>
  );
}

function Poster({ spec, shot }: { spec: ClientSpec; shot: string }) {
  const [imageOk, setImageOk] = useState(true);
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#1c140f] text-white">
      {imageOk && (
        <img
          src={shot}
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-top"
          onError={() => setImageOk(false)}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />
      <div className="absolute inset-x-0 bottom-0 p-8">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]">
          <span className="rounded-full px-2 py-1 text-[#1a100c]" style={{ background: spec.accent }}>
            {spec.featured ? "Featured client build" : "Live client build"}
          </span>
          <span className="text-white/80">{spec.categoryLabel}</span>
        </div>
        <h2 className="mt-3 max-w-3xl font-serif text-5xl leading-none">{spec.name}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">{spec.summary}</p>
      </div>
    </div>
  );
}

function Fallback({ spec, shot, href }: { spec: ClientSpec; shot: string; href: string }) {
  const [imageOk, setImageOk] = useState(true);
  return (
    <div className="absolute inset-0 grid grid-cols-[1.1fr_.9fr] bg-[#f6f3ee] text-[#1c140f]">
      <div className="flex flex-col justify-center px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-black/45">This site can’t be embedded here</p>
        <h2 className="mt-2 font-serif text-4xl leading-none">{spec.name}</h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-black/70">{spec.details}</p>
        {spec.note && <p className="mt-2 text-xs font-semibold text-black/50">{spec.note}</p>}
        <a href={href} target="_blank" rel="noreferrer" className="mt-5 w-max rounded-full bg-[#1c140f] px-4 py-2 text-sm font-semibold text-white">
          Open in new tab
        </a>
      </div>
      <div className="relative m-4 overflow-hidden rounded-2xl bg-white">
        {imageOk ? (
          <img src={shot} alt="" className="h-full w-full object-cover object-top" onError={() => setImageOk(false)} />
        ) : (
          <div className="grid h-full place-items-center px-6 text-center text-sm text-black/50" style={{ background: spec.accent }}>
            {spec.name}
          </div>
        )}
      </div>
    </div>
  );
}
