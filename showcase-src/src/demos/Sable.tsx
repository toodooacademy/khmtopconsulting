import { useEffect, useRef, useState } from "react";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

const industries = [
  { id: "Agency", light: "WE GOT YOU.", dark: "NEED AN APP?" },
  { id: "Coffee", light: "WE GOT THE CUP.", dark: "NEED A ROAST?" },
  { id: "Fashion", light: "WE GOT THE CUT.", dark: "NEED A DROP?" },
  { id: "Gifts", light: "WE GOT THE BOX.", dark: "NEED A GIFT?" },
  { id: "Fitness", light: "WE GOT THE REP.", dark: "NEED A PLAN?" },
  { id: "Bakery", light: "WE GOT THE LOAF.", dark: "NEED A SHOP?" },
  { id: "Software", light: "WE GOT THE BUILD.", dark: "NEED A TOOL?" },
  { id: "Pets", light: "WE GOT THE LEASH.", dark: "NEED A PACK?" },
];

export function Sable({ interactive = false }: DemoProps) {
  const [industry, setIndustry] = useState(0);
  const [angle, setAngle] = useState(0.35);
  const [talk, setTalk] = useState(false);
  const [sent, setSent] = useState(false);
  const vel = useRef(0);
  const drag = useRef(false);
  const last = useRef(0);
  const heroRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0.35);
  const pair = industries[industry]!;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let frame = 0;
    const loop = () => {
      if (!drag.current) {
        vel.current += -Math.sin(angleRef.current) * 0.0032;
        vel.current *= 0.992;
        angleRef.current += vel.current;
        const limit = 1.05;
        if (angleRef.current > limit) {
          angleRef.current = limit;
          vel.current *= -0.4;
        }
        if (angleRef.current < -limit) {
          angleRef.current = -limit;
          vel.current *= -0.4;
        }
        setAngle(angleRef.current);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const angleFromEvent = (clientX: number, clientY: number) => {
    const box = heroRef.current?.getBoundingClientRect();
    if (!box) return 0;
    const px = box.left + box.width / 2;
    const py = box.top + 8;
    return Math.max(-1.05, Math.min(1.05, Math.atan2(clientX - px, clientY - py)));
  };

  const split = Math.min(96, Math.max(4, 50 + Math.tanh(angle * 3.2) * 54));

  return (
    <div data-mode={interactive ? "live" : "preview"} className="demo-scroll h-full overflow-y-auto bg-[#ff4d1a] text-[#1a0d08]">
      <section ref={heroRef} className="relative h-full min-h-full overflow-hidden">
        <div className="absolute left-1/2 top-4 z-30 flex max-w-[94%] -translate-x-1/2 items-center gap-1 rounded-full bg-[#1a0d08] px-2 py-1.5 text-[11px] text-white">
          {industries.map((item, i) => (
            <button key={item.id} type="button" onClick={() => setIndustry(i)} className={cx("rounded-full px-2.5 py-1", i === industry ? "bg-white text-[#1a0d08]" : "text-white/80")}>
              {item.id}
            </button>
          ))}
          <button type="button" onClick={() => setTalk(true)} className="rounded-full bg-[#ff4d1a] px-3 py-1 font-semibold text-[#1a0d08]">
            Let's talk
          </button>
        </div>

        <h1 className="pointer-events-none absolute inset-x-0 top-[34%] text-center font-display text-[120px] leading-[0.82] tracking-tight text-[#1a0d08]">
          {pair.dark}
        </h1>
        <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <div className="absolute inset-0 bg-[#ff4d1a]" />
          <h1 className="absolute inset-x-0 top-[34%] text-center font-display text-[120px] leading-[0.82] tracking-tight text-[#fff4ec]">
            {pair.light}
          </h1>
        </div>

        <div className="absolute left-1/2 top-0 z-20 origin-top" style={{ transform: `translateX(-50%) rotate(${angle}rad)` }}>
          <div className="mx-auto h-44 w-px bg-[#1a0d08]" />
          <button
            type="button"
            aria-label="Drag the pendulum"
            className="grid h-[72px] w-[72px] -translate-x-[36px] cursor-grab place-items-center rounded-[18px] bg-[#1a0d08] active:cursor-grabbing"
            onPointerDown={(e) => {
              drag.current = true;
              last.current = angleFromEvent(e.clientX, e.clientY);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!drag.current) return;
              const next = angleFromEvent(e.clientX, e.clientY);
              vel.current = (next - last.current) * 0.85;
              last.current = next;
              angleRef.current = next;
              setAngle(next);
            }}
            onPointerUp={() => {
              drag.current = false;
            }}
          >
            <Eye />
          </button>
        </div>
        <p className="absolute bottom-6 left-8 max-w-xs text-sm text-[#1a0d08]/80">
          Drag the weight. {pair.id} is the brief. The swing is the edit.
        </p>
      </section>

      <section className="bg-[#fff4ec] px-10 py-12 text-[#1a0d08]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#c2410c]">Sable</p>
        <h2 className="mt-2 max-w-xl font-serif text-5xl leading-tight">A studio that swings between the line and the product.</h2>
        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            ["Brand", "A sentence the work has to earn, then a system that can repeat it."],
            ["Product", "Interfaces with one gesture people try twice."],
            ["Launch", "A site, a film, and a prototype in the same week."],
          ].map(([title, body]) => (
            <article key={title} className="rounded-3xl bg-white p-4">
              <h3 className="font-serif text-2xl">{title}</h3>
              <p className="mt-1 text-sm text-black/60">{body}</p>
            </article>
          ))}
        </div>
        <button type="button" onClick={() => setTalk(true)} className="mt-6 rounded-full bg-[#1a0d08] px-5 py-3 text-sm font-semibold text-[#fff4ec]">
          Start with {pair.id.toLowerCase()}
        </button>
      </section>

      {talk && (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-8">
          <div className="w-full max-w-md rounded-3xl bg-[#fff4ec] p-6">
            {sent ? (
              <div>
                <h3 className="font-serif text-3xl">We're in.</h3>
                <p className="mt-2 text-sm">A producer will answer with two times and a point of view.</p>
                <button type="button" onClick={() => { setTalk(false); setSent(false); }} className="mt-4 text-sm font-semibold underline">
                  Close
                </button>
              </div>
            ) : (
              <form
                className="grid gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  setSent(true);
                }}
              >
                <h3 className="font-serif text-3xl">Let's talk {pair.id.toLowerCase()}.</h3>
                <input required placeholder="Name" aria-label="Name" className="rounded-2xl bg-white px-3 py-2 text-sm outline-none" />
                <input required type="email" placeholder="Email" aria-label="Email" className="rounded-2xl bg-white px-3 py-2 text-sm outline-none" />
                <textarea required placeholder="What should swing?" aria-label="Project" rows={3} className="rounded-2xl bg-white px-3 py-2 text-sm outline-none" />
                <div className="flex gap-2">
                  <button type="submit" className="rounded-full bg-[#1a0d08] px-4 py-2 text-sm font-semibold text-white">
                    Send
                  </button>
                  <button type="button" onClick={() => setTalk(false)} className="rounded-full px-4 py-2 text-sm">
                    Close
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Eye() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
      <ellipse cx="18" cy="18" rx="12" ry="8" fill="#fff4ec" />
      <circle cx="18" cy="18" r="4" fill="#ff4d1a" />
      <circle cx="18" cy="18" r="2" fill="#1a0d08" />
    </svg>
  );
}
