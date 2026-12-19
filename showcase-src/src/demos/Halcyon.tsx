import { useState, type ReactNode } from "react";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type View = "work" | "services" | "about" | "process" | "case" | "contact";

const projects = [
  { id: "digital", kind: "product" as const, title: "Digital Products Built to Perform", client: "Northline", year: "2026", body: "A product system for a tools company that had outgrown its landing page. We rebuilt the narrative around the job, not the feature list." },
  { id: "broadcast", kind: "tv" as const, title: "After Hours Broadcast", client: "Channel 19", year: "2025", body: "A late-night identity: a glowing set, a stubborn typeface, and lower-thirds that feel like stickers." },
  { id: "robot", kind: "robot" as const, title: "A mascot with a job", client: "Pico Labs", year: "2026", body: "The robot isn't decoration. It points, waits, and gets out of the way when the product needs the room." },
  { id: "grow", kind: "plant" as const, title: "Good things are always growing", client: "Kinfolk Goods", year: "2025", body: "Packaging and a shop that treat restocking like a season, not a sale." },
  { id: "poster", kind: "poster" as const, title: "Posters for a loud quiet", client: "Harbor Hall", year: "2024", body: "A year of event posters that share one grid and refuse to share a palette." },
];

export function Halcyon({ interactive = false }: DemoProps) {
  const [view, setView] = useState<View>("work");
  const [caseId, setCaseId] = useState(projects[0]!.id);
  const [sent, setSent] = useState(false);
  const study = projects.find((p) => p.id === caseId) ?? projects[0]!;

  const goCase = (id: string) => {
    setCaseId(id);
    setView("case");
  };

  return (
    <div data-mode={interactive ? "live" : "preview"} className="flex h-full w-full flex-col bg-[#f6f4ef] text-[#161616]">
      <header className="flex items-center justify-between px-8 py-4">
        <button type="button" onClick={() => setView("work")} className="font-['Syne'] text-lg font-extrabold tracking-tight">
          HALCYON
        </button>
        <nav className="flex items-center gap-5 text-sm">
          {(
            [
              ["work", "Work"],
              ["services", "Services"],
              ["about", "About"],
              ["process", "Process"],
            ] as const
          ).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setView(id)} className={cx(view === id && "font-semibold underline decoration-[#ff3b2f] underline-offset-4")}>
              {label}
            </button>
          ))}
          <button type="button" onClick={() => setView("contact")} className="rounded-full bg-[#ff3b2f] px-4 py-2 text-sm font-semibold text-white">
            Start a project
          </button>
        </nav>
      </header>

      {view === "work" && (
        <div className="flex min-h-0 flex-1 flex-col justify-center">
          <h1 className="px-8 font-['Syne'] text-[68px] font-extrabold leading-[0.9] tracking-tight">
            WE DESIGN BRANDS
            <br />
            THAT PEOPLE REMEMBER.
          </h1>
          <div className="mt-8 overflow-hidden">
            <div className="marquee-track flex w-max gap-4 px-4">
              {[...projects, ...projects].map((project, i) => (
                <button key={`${project.id}-${i}`} type="button" onClick={() => goCase(project.id)} className="w-[280px] shrink-0 overflow-hidden rounded-3xl bg-white text-left shadow-sm ring-1 ring-black/5">
                  <div className="h-[150px]">
                    <CardArt kind={project.kind} />
                  </div>
                  <p className="px-4 py-3 text-sm font-semibold leading-snug">{project.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {view === "services" && (
        <Page title="Services">
          {[
            ["Brand", "Naming, voice, and a visual system that survives a bad template."],
            ["Product", "Interfaces for the moment a person decides to stay."],
            ["Campaign", "Launch stories with a point of view, not a moodboard."],
          ].map(([title, body]) => (
            <article key={title} className="rounded-3xl bg-white p-5">
              <h3 className="font-['Syne'] text-2xl font-bold">{title}</h3>
              <p className="mt-1 text-sm text-black/60">{body}</p>
            </article>
          ))}
        </Page>
      )}

      {view === "about" && (
        <Page title="About">
          <p className="max-w-xl text-lg leading-relaxed">
            Halcyon is a twelve-person studio. We design brands people can retell without the deck. The work is opinionated, the process is calm, and the prototypes are meant to be touched.
          </p>
        </Page>
      )}

      {view === "process" && (
        <Page title="Process">
          {["Listen", "Frame", "Prototype", "Refine"].map((step, i) => (
            <div key={step} className="flex items-baseline gap-4 border-b border-black/10 py-3">
              <span className="font-['Syne'] text-3xl font-extrabold text-[#ff3b2f]">0{i + 1}</span>
              <div>
                <p className="text-xl font-semibold">{step}</p>
                <p className="text-sm text-black/55">{["The room, the constraint, the fear.", "One sentence the work has to earn.", "Something you can click the same week.", "Fewer moves. Stronger ones."][i]}</p>
              </div>
            </div>
          ))}
        </Page>
      )}

      {view === "case" && (
        <div className="demo-scroll grid min-h-0 flex-1 grid-cols-[1.1fr_.9fr] gap-8 overflow-y-auto px-8 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-black/40">
              {study.client} · {study.year}
            </p>
            <h2 className="mt-2 font-['Syne'] text-5xl font-extrabold leading-[0.95]">{study.title}</h2>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-black/70">{study.body}</p>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-black/70">
              We shipped a system, a site, and a short film of the product in use. The client still quotes the first line of the manifesto in sales calls. That was the brief, underneath the brief.
            </p>
          </div>
          <div className="overflow-hidden rounded-[28px]">
            <CardArt kind={study.kind} />
          </div>
        </div>
      )}

      {view === "contact" && (
        <div className="mx-auto w-full max-w-lg px-8 py-4">
          {sent ? (
            <div>
              <h2 className="font-['Syne'] text-5xl font-extrabold">Got it.</h2>
              <p className="mt-2 text-sm text-black/60">We'll reply with two times and a point of view, not a questionnaire.</p>
            </div>
          ) : (
            <form
              className="grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              <h2 className="font-['Syne'] text-4xl font-extrabold">Start a project</h2>
              <input required placeholder="Name" aria-label="Name" className="rounded-2xl bg-white px-4 py-3 text-sm outline-none ring-1 ring-black/10" />
              <input required type="email" placeholder="Email" aria-label="Email" className="rounded-2xl bg-white px-4 py-3 text-sm outline-none ring-1 ring-black/10" />
              <textarea required placeholder="What are you building?" aria-label="Project" rows={4} className="rounded-2xl bg-white px-4 py-3 text-sm outline-none ring-1 ring-black/10" />
              <button type="submit" className="rounded-full bg-[#ff3b2f] py-3 text-sm font-semibold text-white">
                Send
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="demo-scroll min-h-0 flex-1 overflow-y-auto px-8 py-2">
      <h2 className="font-['Syne'] text-5xl font-extrabold">{title}</h2>
      <div className="mt-4 grid gap-3">{children}</div>
    </div>
  );
}

function CardArt({ kind }: { kind: "product" | "tv" | "robot" | "plant" | "poster" }) {
  if (kind === "plant") {
    return <Img src={photo.plant} alt="" className="h-full w-full object-cover" />;
  }
  if (kind === "tv") {
    return (
      <div className="grid h-full place-items-center bg-[#1c1a17]">
        <div className="w-40 rounded-xl bg-[#2a2622] p-2 shadow-lg">
          <div className="grid h-24 place-items-center rounded-md bg-gradient-to-br from-[#ff7a59] via-[#7c5cff] to-[#3dd6c6] font-['Syne'] text-xl font-extrabold text-white">
            LIVE
          </div>
          <div className="mx-auto mt-1 h-2 w-8 rounded-full bg-[#3a342e]" />
        </div>
      </div>
    );
  }
  if (kind === "robot") {
    return (
      <div className="grid h-full place-items-center bg-[#d7f3ef]">
        <div className="relative">
          <div className="absolute -top-4 left-1/2 h-4 w-1 -translate-x-1/2 bg-[#1c1c1c]" />
          <div className="absolute -top-6 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-[#ff3b2f]" />
          <div className="h-24 w-20 rounded-[24px] bg-[#7d8cff] shadow-lg">
            <div className="mx-auto mt-5 flex w-12 justify-between">
              <span className="h-4 w-4 rounded-full bg-white" />
              <span className="h-4 w-4 rounded-full bg-white" />
            </div>
            <div className="mx-auto mt-3 h-2 w-8 rounded-full bg-white/80" />
          </div>
        </div>
      </div>
    );
  }
  if (kind === "poster") {
    return (
      <div className="grid h-full grid-cols-2">
        <div className="bg-[#ff3b2f]" />
        <div className="bg-[#111] text-[#f6f4ef]">
          <p className="p-4 font-['Syne'] text-2xl font-extrabold leading-none">HARBOR HALL</p>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full items-end bg-[#efe7d6] p-4">
      <div className="h-24 w-36 rounded-t-xl bg-white shadow-md ring-1 ring-black/5">
        <div className="m-2 h-3 w-16 rounded-full bg-[#ff3b2f]" />
        <div className="mx-2 h-2 w-24 rounded-full bg-black/10" />
        <div className="mx-2 mt-1 h-2 w-20 rounded-full bg-black/10" />
      </div>
    </div>
  );
}
