import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type View = "intro" | "setup" | "picker" | "chat" | "create";

type Agent = {
  id: string;
  name: string;
  role: string;
  blurb: string;
  from: string;
  to: string;
  reply: string;
};

const starter: Agent[] = [
  {
    id: "chief",
    name: "Chief of Staff",
    role: "Chief of Staff",
    blurb: "Reads tomorrow's calendar, preps a morning digest.",
    from: "#7CFF8A",
    to: "#1FA34A",
    reply: "Tomorrow you have a 9:30 design review, lunch with Priya, and a 4pm block I kept clear for deep work.",
  },
  {
    id: "inbox",
    name: "Inbox Ranger",
    role: "Inbox Ranger",
    blurb: "Sorts every thread and drafts replies before you wake up.",
    from: "#8EB6FF",
    to: "#3A5BFF",
    reply: "Three notes need you. I drafted the rest: two yeses, one 'next week'.",
  },
  {
    id: "scout",
    name: "Research Scout",
    role: "Research Scout",
    blurb: "Digs through sources and returns a tidy one-page brief.",
    from: "#FF9AD5",
    to: "#E4459A",
    reply: "Brief is ready: five sources, one contradiction, and a paragraph you can paste.",
  },
  {
    id: "focus",
    name: "Focus Coach",
    role: "Focus Coach",
    blurb: "Guards your deep work blocks and mutes everything else.",
    from: "#7EFFF2",
    to: "#14B8A6",
    reply: "I muted the noisy channels until 11:30. One exception: the client thread.",
  },
];

export function Nexora({ interactive = false }: DemoProps) {
  const [view, setView] = useState<View>("intro");
  const [agents, setAgents] = useState(starter);
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [messages, setMessages] = useState<{ from: "me" | "bot"; text: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [customName, setCustomName] = useState("");
  const [customRole, setCustomRole] = useState("Studio assistant");
  const agent = agents[index] ?? agents[0]!;

  useEffect(() => {
    if (view !== "setup") return;
    const t = window.setTimeout(() => setView("picker"), 1700);
    return () => window.clearTimeout(t);
  }, [view]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => {
      setToast(null);
      setMessages([{ from: "bot", text: agent.reply }]);
      setView("chat");
    }, 900);
    return () => window.clearTimeout(t);
  }, [toast, agent.reply]);

  const start = () => setToast(`Starting a chat with ${agent.name}`);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setMessages((prev) => [...prev, { from: "me", text }]);
    window.setTimeout(() => {
      setMessages((prev) => [...prev, { from: "bot", text: agent.reply }]);
    }, 500);
  };

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative h-full w-full overflow-hidden bg-[#f4f5f7] text-[#1b1c1f]">
      <div className="pointer-events-none absolute -left-10 top-0 h-40 w-56 rounded-[40%] bg-gradient-to-br from-[#ffb15a] to-[#ff7a2e] opacity-90" />
      {view === "intro" && (
        <div className="flex h-full flex-col items-center justify-end px-6 pb-10 pt-16 text-center">
          <BlobCluster />
          <h1 className="mt-6 text-2xl font-semibold tracking-[0.14em]">NEXORA AI</h1>
          <p className="mt-2 text-sm text-black/60">Your team of always-on agents that finish the work.</p>
          <button type="button" onClick={() => setView("setup")} className="mt-6 w-full rounded-full bg-[#1b1c1f] py-3 text-sm font-semibold text-white">
            Sign in
          </button>
        </div>
      )}

      {view === "setup" && (
        <div className="flex h-full flex-col items-center justify-center px-8 text-center">
          <BlobCluster small />
          <div className="mt-6 h-10 w-10 animate-spin-slow rounded-full border-2 border-dashed border-[#1b1c1f]" />
          <h2 className="mt-4 text-xl font-semibold">Setting up your nexora ai</h2>
          <p className="text-sm text-black/50">It may take a few minutes.</p>
        </div>
      )}

      {view === "picker" && (
        <div
          className="flex h-full flex-col px-6 pb-8 pt-14"
          onPointerDown={(e) => {
            const startX = e.clientX;
            const el = e.currentTarget;
            const up = (ev: PointerEvent) => {
              const dx = ev.clientX - startX;
              if (dx < -40) setIndex((i) => Math.min(agents.length - 1, i + 1));
              if (dx > 40) setIndex((i) => Math.max(0, i - 1));
              el.removeEventListener("pointerup", up);
            };
            el.addEventListener("pointerup", up, { once: true });
          }}
        >
          <p className="text-center text-xs uppercase tracking-[0.18em] text-black/40">Meet your first bot</p>
          <div className="mt-4 grid flex-1 place-items-center text-center">
            <AnimatePresence mode="wait">
              <motion.div key={agent.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} className="flex flex-col items-center">
                <div className="grid h-44 w-44 place-items-center rounded-full shadow-lg" style={{ background: `linear-gradient(160deg, ${agent.from}, ${agent.to})` }}>
                  <GhostFace />
                </div>
                <h2 className="mt-4 text-xl font-semibold tracking-[0.12em]">NEXORA</h2>
                <p className="text-lg font-semibold">{agent.role}</p>
                <p className="mt-1 max-w-[240px] text-sm text-black/55">{agent.blurb}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mb-4 flex justify-center gap-1.5">
            {agents.map((item, i) => (
              <button key={item.id} type="button" aria-label={item.name} onClick={() => setIndex(i)} className={cx("h-1.5 rounded-full", i === index ? "w-5 bg-black" : "w-1.5 bg-black/20")} />
            ))}
          </div>
          <button type="button" onClick={start} className="w-full rounded-full bg-[#1b1c1f] py-3 text-sm font-semibold text-white">
            Start Chat
          </button>
          <button type="button" onClick={() => setView("create")} className="mt-2 w-full py-2 text-sm text-black/60">
            Create My Own
          </button>
        </div>
      )}

      {view === "chat" && (
        <div className="flex h-full flex-col pt-12">
          <header className="flex items-center gap-2 px-4">
            <button type="button" onClick={() => setView("picker")} className="text-sm">
              Back
            </button>
            <div className="h-8 w-8 rounded-full" style={{ background: `linear-gradient(160deg, ${agent.from}, ${agent.to})` }} />
            <p className="text-sm font-semibold">{agent.name}</p>
          </header>
          <div className="demo-scroll min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-3">
            {messages.map((message, i) => (
              <p key={`${message.text}-${i}`} className={cx("max-w-[80%] rounded-2xl px-3 py-2 text-sm", message.from === "me" ? "ml-auto bg-[#1b1c1f] text-white" : "bg-white")}>
                {message.text}
              </p>
            ))}
          </div>
          <form
            className="flex gap-2 px-4 pb-5"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message" aria-label="Message" className="flex-1 rounded-full bg-white px-4 py-2 text-sm outline-none" />
            <button type="submit" className="rounded-full bg-[#1b1c1f] px-4 text-sm font-semibold text-white">
              Send
            </button>
          </form>
        </div>
      )}

      {view === "create" && (
        <form
          className="flex h-full flex-col px-6 pb-8 pt-16"
          onSubmit={(e) => {
            e.preventDefault();
            if (!customName.trim()) return;
            const next: Agent = {
              id: customName.toLowerCase().replace(/\s+/g, "-"),
              name: customName.trim(),
              role: customRole,
              blurb: "A bot you just spun up. It answers in the voice you give it.",
              from: "#FFD36A",
              to: "#FF7A2E",
              reply: `I'm ${customName.trim()}. Tell me the first task and I'll take it from here.`,
            };
            setAgents((prev) => [...prev, next]);
            setIndex(agents.length);
            setView("picker");
          }}
        >
          <h2 className="text-2xl font-semibold">Create my own</h2>
          <label className="mt-4 grid gap-1 text-sm">
            Name
            <input value={customName} onChange={(e) => setCustomName(e.target.value)} required className="rounded-2xl bg-white px-3 py-2 outline-none" />
          </label>
          <label className="mt-3 grid gap-1 text-sm">
            Role
            <input value={customRole} onChange={(e) => setCustomRole(e.target.value)} className="rounded-2xl bg-white px-3 py-2 outline-none" />
          </label>
          <button type="submit" className="mt-auto rounded-full bg-[#1b1c1f] py-3 text-sm font-semibold text-white">
            Add to the team
          </button>
        </form>
      )}

      {toast && <div className="absolute left-1/2 top-16 z-20 -translate-x-1/2 rounded-full bg-[#1b1c1f] px-4 py-2 text-xs text-white shadow-lg">{toast}</div>}
    </div>
  );
}

function GhostFace() {
  return (
    <svg viewBox="0 0 80 70" className="h-20 w-20" aria-hidden>
      <path d="M10 28 Q10 8 40 8 Q70 8 70 28 V48 Q60 40 50 48 Q40 56 30 48 Q20 40 10 48Z" fill="white" />
      <circle cx="30" cy="30" r="5" fill="#1b1c1f" />
      <circle cx="50" cy="30" r="5" fill="#1b1c1f" />
    </svg>
  );
}

function BlobCluster({ small = false }: { small?: boolean }) {
  const size = small ? "h-28 w-40" : "h-40 w-56";
  return (
    <div className={cx("relative", size)} aria-hidden>
      <span className="absolute left-2 top-6 h-16 w-16 rounded-[46%_54%_50%_50%] bg-[#ff8ad4]" />
      <span className="absolute left-14 top-0 h-20 w-20 rounded-[50%_50%_46%_54%] bg-[#7dff95]" />
      <span className="absolute right-2 top-8 h-16 w-16 rounded-[48%_52%_60%_40%] bg-[#6ea2ff]" />
      <span className="absolute bottom-0 left-10 h-12 w-14 rounded-[50%] bg-[#ffb15a]" />
      <span className="absolute bottom-2 right-8 h-8 w-8 rounded-full bg-[#c9a6ff]" />
      {!small && <span className="absolute left-1/2 top-8 h-6 w-8 -translate-x-1/2 rounded-full bg-white/80" />}
    </div>
  );
}
