import { useState } from "react";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type View = "home" | "work" | "services" | "pricing" | "book";

const videos = [
  { title: "Shelfie, but honest", brand: "Lumen Skin", length: "0:18", tag: "Hook", tone: "from-[#ffb199] to-[#ff6b4a]", img: photo.creator },
  { title: "Get ready with me", brand: "Mara Beauty", length: "0:32", tag: "Routine", tone: "from-[#ffd0c8] to-[#ff8d7a]", img: photo.creator2 },
  { title: "Texture test", brand: "Field Day", length: "0:15", tag: "Demo", tone: "from-[#ffe0b0] to-[#ff7a45]", img: photo.creator3 },
  { title: "Unboxing, no script", brand: "North Serum", length: "0:21", tag: "Unbox", tone: "from-[#ffc2d4] to-[#ff5d7a]", img: photo.creator },
  { title: "Three ways to wear it", brand: "Halo Tint", length: "0:27", tag: "Styling", tone: "from-[#ffd6c2] to-[#ff6a3d]", img: photo.creator2 },
  { title: "What I'd repurchase", brand: "Kindred", length: "0:24", tag: "Review", tone: "from-[#ffd0c2] to-[#e85d4c]", img: photo.creator3 },
];

const packages = [
  { name: "Spark", price: "$1,200", turn: "7 days", points: ["3 edited videos", "1 hook revision", "Raw files + cutdowns"] },
  { name: "Campaign", price: "$3,400", turn: "2 weeks", featured: true, points: ["8 videos, one concept", "Whitelisting, 60 days", "Thumbnails + captions"] },
  { name: "Retainer", price: "$6,800", turn: "Monthly", points: ["16 videos / month", "Priority turnaround", "Monthly concept call"] },
];

export function LenaUgc({ interactive = false }: DemoProps) {
  const [view, setView] = useState<View>("home");
  const [playing, setPlaying] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative h-full w-full overflow-hidden bg-[#ffd5de] text-[#1a120f]">
      <Squiggles />
      <div className="relative z-10 flex h-full flex-col">
        <header className="flex items-center justify-between px-8 py-5">
          <button type="button" onClick={() => setView("home")} className="text-lg font-bold tracking-tight">
            LENA<span className="text-[#ff3b1f]">+</span>UGC
          </button>
          <nav className="flex items-center gap-6 text-sm font-medium">
            {(
              [
                ["work", "Work"],
                ["services", "Services"],
                ["pricing", "Pricing"],
              ] as const
            ).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setView(id)} className={cx(view === id && "underline decoration-[#ff3b1f] decoration-2 underline-offset-4")}>
                {label}
              </button>
            ))}
            <button type="button" onClick={() => setView("book")} className="rounded-full bg-black px-4 py-2 text-white">
              Book a call
            </button>
          </nav>
        </header>
        <div className="demo-scroll min-h-0 flex-1 overflow-y-auto">
          {view === "home" && <Home onWork={() => setView("work")} onBook={() => setView("book")} />}
          {view === "work" && <Work onPlay={setPlaying} />}
          {view === "services" && <Services onBook={() => setView("book")} />}
          {view === "pricing" && <Pricing onBook={() => setView("book")} />}
          {view === "book" && <Book sent={sent} onSend={() => setSent(true)} />}
        </div>
      </div>
      {playing && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-black/70 p-10">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-black text-white shadow-2xl">
            <div className="relative aspect-[9/14] max-h-[520px] bg-zinc-900">
              <Img src={photo.creator2} alt="" className="h-full w-full object-cover opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />
              <p className="absolute bottom-6 left-6 right-6 text-2xl font-semibold">{playing}</p>
              <div className="absolute bottom-0 left-0 h-1 w-2/3 bg-[#ff3b1f]" />
            </div>
            <div className="flex items-center justify-between px-5 py-4">
              <p className="text-sm text-white/70">Preview playing · sample cut</p>
              <button type="button" onClick={() => setPlaying(null)} className="rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-black">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Home({ onWork, onBook }: { onWork: () => void; onBook: () => void }) {
  return (
    <div className="grid h-full min-h-[680px] grid-cols-[1.15fr_.85fr] items-center gap-6 px-10 pb-8">
      <div>
        <span className="inline-flex rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">Hi, I'm Lena Voss</span>
        <h1 className="relative mt-4 font-display text-[118px] leading-[0.84] tracking-tight text-[#ff3418]">
          SCROLL-
          <br />
          STOPPING
          <br />
          UGC
        </h1>
        <span className="mt-3 inline-flex rounded-full border border-black/80 px-3 py-1 text-sm font-semibold">for Beauty & Lifestyle brands</span>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#3a2420]">
          I make short, honest videos that feel like a friend's recommendation — and make people stop, watch, and buy.
        </p>
        <div className="mt-6 flex gap-3">
          <button type="button" onClick={onWork} className="rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white">
            Work with me
          </button>
          <button type="button" onClick={onBook} className="rounded-full border border-black px-5 py-2.5 text-sm font-semibold">
            Book a call
          </button>
        </div>
      </div>
      <div className="relative h-[520px]">
        <PhoneCard className="absolute right-6 top-8 w-[210px] rotate-6" img={photo.creator2} caption="Get ready with me" />
        <PhoneCard className="absolute left-4 top-16 w-[230px] -rotate-3" img={photo.creator} caption="What I'd repurchase" />
        <div className="absolute bottom-6 right-2 rounded-2xl bg-black px-4 py-3 text-white shadow-xl">
          <p className="font-display text-4xl leading-none text-[#ff5a36]">180+</p>
          <p className="text-xs text-white/70">videos delivered</p>
        </div>
        <div className="absolute bottom-28 left-0 rounded-2xl bg-white px-4 py-3 shadow-lg">
          <p className="font-display text-3xl leading-none">46</p>
          <p className="text-xs text-black/60">brand partners</p>
        </div>
      </div>
    </div>
  );
}

function PhoneCard({ className, img, caption }: { className?: string; img: string; caption: string }) {
  return (
    <div className={cx("overflow-hidden rounded-[28px] border-[6px] border-black bg-black shadow-2xl", className)}>
      <div className="relative aspect-[9/16]">
        <Img src={img} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-sm">▶</span>
        <p className="absolute bottom-3 left-3 right-3 text-xs font-semibold text-white">{caption}</p>
      </div>
    </div>
  );
}

function Work({ onPlay }: { onPlay: (title: string) => void }) {
  return (
    <div className="px-10 pb-10">
      <h2 className="font-display text-6xl text-[#ff3418]">SELECTED WORK</h2>
      <p className="mt-1 text-sm text-[#3a2420]">Tap a card to play the sample cut.</p>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {videos.map((video) => (
          <button key={video.title} type="button" onClick={() => onPlay(video.title)} className="overflow-hidden rounded-3xl bg-white text-left shadow-md">
            <div className={cx("relative h-40 bg-gradient-to-br", video.tone)}>
              <Img src={video.img} alt="" className="h-full w-full object-cover mix-blend-multiply" />
              <span className="absolute left-3 top-3 rounded-full bg-black px-2 py-0.5 text-[11px] font-semibold text-white">{video.tag}</span>
              <span className="absolute bottom-3 right-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold">{video.length}</span>
            </div>
            <div className="px-4 py-3">
              <p className="font-semibold">{video.title}</p>
              <p className="text-xs text-black/50">{video.brand}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function Services({ onBook }: { onBook: () => void }) {
  const items = [
    ["Concepting", "Hooks written for the first 1.5 seconds, not the last."],
    ["On-camera", "Face-to-camera, voiceover, or hands-only — matched to the brief."],
    ["Editing", "Captions, pacing, and a cutdown for stories and ads."],
    ["Whitelisting", "Usage windows you can hand to media without a second call."],
  ];
  return (
    <div className="px-10 pb-12">
      <h2 className="font-display text-6xl text-[#ff3418]">SERVICES</h2>
      <div className="mt-6 grid grid-cols-2 gap-4">
        {items.map(([title, body]) => (
          <article key={title} className="rounded-3xl bg-white/80 p-5">
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="mt-1 text-sm text-[#3a2420]">{body}</p>
          </article>
        ))}
      </div>
      <button type="button" onClick={onBook} className="mt-6 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white">
        Book a call
      </button>
    </div>
  );
}

function Pricing({ onBook }: { onBook: () => void }) {
  return (
    <div className="px-10 pb-12">
      <h2 className="font-display text-6xl text-[#ff3418]">PACKAGES</h2>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {packages.map((pack) => (
          <article key={pack.name} className={cx("rounded-3xl p-5", pack.featured ? "bg-black text-white" : "bg-white")}>
            <p className="text-xs uppercase tracking-[0.16em] opacity-60">{pack.turn}</p>
            <h3 className="mt-2 text-2xl font-bold">{pack.name}</h3>
            <p className="mt-1 font-display text-5xl text-[#ff3418]">{pack.price}</p>
            <ul className="mt-4 space-y-1.5 text-sm">
              {pack.points.map((point) => (
                <li key={point}>· {point}</li>
              ))}
            </ul>
            <button type="button" onClick={onBook} className={cx("mt-5 rounded-full px-4 py-2 text-sm font-semibold", pack.featured ? "bg-[#ff3418] text-white" : "bg-black text-white")}>
              Book this
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}

function Book({ sent, onSend }: { sent: boolean; onSend: () => void }) {
  if (sent) {
    return (
      <div className="grid h-full place-items-center px-10 pb-16">
        <div className="max-w-md rounded-[32px] bg-white p-8 text-center shadow-xl">
          <p className="font-display text-5xl text-[#ff3418]">YOU'RE IN</p>
          <p className="mt-2 text-sm text-[#3a2420]">Lena's producer will reply within one business day with times for a 20-minute call.</p>
        </div>
      </div>
    );
  }
  return (
    <form
      className="mx-auto max-w-xl px-10 pb-12"
      onSubmit={(e) => {
        e.preventDefault();
        onSend();
      }}
    >
      <h2 className="font-display text-6xl text-[#ff3418]">BOOK A CALL</h2>
      <div className="mt-5 grid gap-3">
        <Field label="Name" name="name" placeholder="Alex Rivera" />
        <Field label="Work email" name="email" type="email" placeholder="alex@brand.com" />
        <Field label="Brand" name="brand" placeholder="Lumen Skin" />
        <label className="grid gap-1 text-sm font-semibold">
          What do you need?
          <textarea required name="need" rows={3} className="rounded-2xl border border-black/10 bg-white px-3 py-2 font-normal outline-none" placeholder="A spring launch, 6 videos, beauty..." />
        </label>
        <button type="submit" className="mt-2 rounded-full bg-black py-3 text-sm font-semibold text-white">
          Request a time
        </button>
      </div>
    </form>
  );
}

function Field({ label, ...props }: { label: string; name: string; placeholder: string; type?: string }) {
  return (
    <label className="grid gap-1 text-sm font-semibold">
      {label}
      <input required {...props} className="rounded-2xl border border-black/10 bg-white px-3 py-2 font-normal outline-none" />
    </label>
  );
}

function Squiggles() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1280 800" aria-hidden>
      <path d="M80 210 C 180 140, 260 250, 360 180 S 520 120, 620 210" stroke="#e10600" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M90 520 C 200 470, 240 600, 380 540 S 560 470, 680 560" stroke="#ff2a1a" strokeWidth="8" fill="none" strokeLinecap="round" />
      <path d="M700 120 C 820 40, 980 40, 1120 150" stroke="#ff3b1f" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M860 640 C 980 560, 1100 700, 1220 600" stroke="#c81400" strokeWidth="9" fill="none" strokeLinecap="round" />
    </svg>
  );
}
