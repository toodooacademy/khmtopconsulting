import { useRef, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { Img } from "../components/Img";
import { photo } from "../lib/photos";
import { cx } from "../lib/cx";

type Reaction = "like" | "idea" | "team" | "cheer" | "spark";

type Post = {
  id: string;
  tag: string;
  tone: string;
  kind: string;
  handle: string;
  avatar: string;
  title: string;
  body: string;
  comments: number;
  reactions: number;
  mine: Reaction | null;
  saved: boolean;
};

const seed: Post[] = [
  {
    id: "p1",
    tag: "Networkers",
    tone: "bg-[#efe7ff] text-[#5b3cc4]",
    kind: "Resource",
    handle: "@nightMarlin",
    avatar: photo.avatar1,
    title: "The note that got me 4 coffee chats",
    body: "Short, specific, and I asked for one thing they actually worked on. Happy to share the wording if useful.",
    comments: 38,
    reactions: 214,
    mine: null,
    saved: false,
  },
  {
    id: "p2",
    tag: "Pivoters",
    tone: "bg-[#e7f0ff] text-[#2450b5]",
    kind: "Question",
    handle: "@harbourling",
    avatar: photo.avatar2,
    title: "Portfolio reviewers who switched careers, what did you cut?",
    body: "Mine has three case studies and still feels long. Curious what made the final cut for you.",
    comments: 21,
    reactions: 86,
    mine: null,
    saved: false,
  },
  {
    id: "p3",
    tag: "Mentors",
    tone: "bg-[#e8f8ee] text-[#1d7a45]",
    kind: "Tip",
    handle: "@oakmentor",
    avatar: photo.avatar5,
    title: "Say the job you want in the first line",
    body: "Reviewers skim. Lead with the role, then the proof. The origin story can wait a paragraph.",
    comments: 12,
    reactions: 143,
    mine: null,
    saved: true,
  },
];

const reactions: { id: Reaction; label: string; bg: string; icon: string }[] = [
  { id: "like", label: "Like", bg: "#ff7a1a", icon: "👍" },
  { id: "idea", label: "Idea", bg: "#4c8dff", icon: "💡" },
  { id: "team", label: "Same", bg: "#2fbf71", icon: "🤝" },
  { id: "cheer", label: "Cheer", bg: "#ff4d8d", icon: "🎉" },
  { id: "spark", label: "Spark", bg: "#ff5c5c", icon: "✨" },
];

export function Pivot({ interactive = false }: DemoProps) {
  const [posts, setPosts] = useState<Post[]>(seed);
  const [tab, setTab] = useState<"feed" | "saved" | "profile">("feed");
  const [compose, setCompose] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [kind, setKind] = useState("Question");
  const [menu, setMenu] = useState<string | null>(null);

  const visible = tab === "saved" ? posts.filter((p) => p.saved) : posts;

  const react = (id: string, reaction: Reaction) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        if (post.mine === reaction) return { ...post, mine: null, reactions: post.reactions - 1 };
        const delta = post.mine ? 0 : 1;
        return { ...post, mine: reaction, reactions: post.reactions + delta };
      }),
    );
    setMenu(null);
  };

  return (
    <div data-mode={interactive ? "live" : "preview"} className="relative flex h-full w-full flex-col bg-[#eceff3] text-[#1c1f24]">
      <header className="px-4 pb-2 pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ff7a1a]">Pivot</p>
        <h1 className="text-xl font-semibold">Career switchers</h1>
      </header>
      <div className="demo-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-3 pb-24">
        {tab === "profile" ? (
          <section className="rounded-3xl bg-white p-4">
            <p className="text-lg font-semibold">You</p>
            <p className="text-sm text-black/50">@switching · product design, ex-teaching</p>
            <p className="mt-3 text-sm">{posts.filter((p) => p.saved).length} saved posts · {posts.length} in the feed</p>
          </section>
        ) : (
          visible.map((post) => (
            <article key={post.id} className="rounded-3xl bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-[11px]">
                <span className={cx("rounded-full px-2 py-0.5 font-semibold", post.tone)}>{post.tag}</span>
                <span className="rounded-full bg-[#f2f3f5] px-2 py-0.5 text-black/50">{post.kind}</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Img src={post.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
                <p className="text-sm font-semibold">{post.handle}</p>
              </div>
              <h2 className="mt-2 text-[15px] font-semibold leading-snug">{post.title}</h2>
              <p className="mt-1 text-sm text-black/70">{post.body}</p>
              <div className="relative mt-3 flex items-center justify-between text-xs text-black/50">
                <ReactButton
                  open={menu === post.id}
                  count={post.reactions}
                  mine={post.mine}
                  onOpen={() => setMenu(menu === post.id ? null : post.id)}
                  onPick={(id) => react(post.id, id)}
                />
                <span>{post.comments} comments</span>
                <button type="button" onClick={() => setPosts((prev) => prev.map((item) => (item.id === post.id ? { ...item, saved: !item.saved } : item)))} className={cx(post.saved && "text-[#ff7a1a]")}>
                  {post.saved ? "Saved" : "Save"}
                </button>
              </div>
            </article>
          ))
        )}
        {tab === "saved" && visible.length === 0 && <p className="px-2 text-sm text-black/50">Nothing saved yet. Tap Save on a post.</p>}
      </div>

      <nav className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-full bg-white px-4 py-2 shadow-lg">
        {(
          [
            ["feed", "Home"],
            ["saved", "Saved"],
            ["profile", "You"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={cx("px-3 py-1 text-xs", tab === id ? "font-semibold" : "text-black/45")}>
            {label}
          </button>
        ))}
        <button type="button" aria-label="Compose a post" onClick={() => setCompose(true)} className="grid h-12 w-12 place-items-center rounded-full bg-[#ff7a1a] text-xl text-white shadow">
          +
        </button>
      </nav>

      {compose && (
        <form
          className="absolute inset-x-0 bottom-0 z-30 rounded-t-3xl bg-white p-4 shadow-2xl"
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            setPosts((prev) => [
              {
                id: `new-${prev.length}`,
                tag: "Pivoters",
                tone: "bg-[#fff1e4] text-[#c45b12]",
                kind,
                handle: "@switching",
                avatar: photo.avatar6,
                title: title.trim(),
                body: body.trim() || "Posted from the composer.",
                comments: 0,
                reactions: 0,
                mine: null,
                saved: false,
              },
              ...prev,
            ]);
            setTitle("");
            setBody("");
            setCompose(false);
            setTab("feed");
          }}
        >
          <div className="flex items-center justify-between">
            <p className="font-semibold">New post</p>
            <button type="button" onClick={() => setCompose(false)} aria-label="Close composer">
              ×
            </button>
          </div>
          <div className="mt-2 flex gap-2">
            {["Question", "Tip", "Resource"].map((item) => (
              <button key={item} type="button" onClick={() => setKind(item)} className={cx("rounded-full px-3 py-1 text-xs", kind === item ? "bg-[#1c1f24] text-white" : "bg-[#f2f3f5]")}>
                {item}
              </button>
            ))}
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Title" aria-label="Title" className="mt-3 w-full rounded-2xl bg-[#f4f5f7] px-3 py-2 text-sm outline-none" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Say the useful part" aria-label="Body" rows={3} className="mt-2 w-full rounded-2xl bg-[#f4f5f7] px-3 py-2 text-sm outline-none" />
          <button type="submit" className="mt-3 w-full rounded-full bg-[#ff7a1a] py-2.5 text-sm font-semibold text-white">
            Post
          </button>
        </form>
      )}
    </div>
  );
}

function ReactButton({
  open,
  count,
  mine,
  onOpen,
  onPick,
}: {
  open: boolean;
  count: number;
  mine: Reaction | null;
  onOpen: () => void;
  onPick: (id: Reaction) => void;
}) {
  const [hot, setHot] = useState<Reaction | null>(null);
  const moved = useRef(false);
  const glyph = reactions.find((r) => r.id === mine)?.icon ?? "👍";

  return (
    <div className="relative">
      {open && (
        <div className="absolute bottom-8 left-0 z-20 h-[180px] w-[180px]">
          <svg viewBox="-20 -150 190 180" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
            <path d={arcPath(78)} stroke="#111" strokeWidth="54" fill="none" strokeLinecap="round" />
          </svg>
          {reactions.map((reaction, i) => {
            const p = point(i, reactions.length, 78);
            return (
              <motion.button
                key={reaction.id}
                type="button"
                aria-label={reaction.label}
                data-reaction={reaction.id}
                initial={{ scale: 0, x: 0, y: 0 }}
                animate={{ scale: hot === reaction.id ? 1.12 : 1, x: p.x, y: p.y }}
                transition={{ type: "spring", stiffness: 460, damping: 18, delay: i * 0.03 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onPick(reaction.id);
                }}
                className="absolute left-3 top-[132px] grid h-10 w-10 place-items-center rounded-full text-lg text-white shadow"
                style={{ background: reaction.bg }}
              >
                {reaction.icon}
              </motion.button>
            );
          })}
        </div>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-label="React"
        className="flex items-center gap-1 rounded-full bg-[#f4f5f7] px-2 py-1"
        onPointerDown={(e) => {
          moved.current = false;
          e.currentTarget.setPointerCapture(e.pointerId);
          if (!open) onOpen();
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          moved.current = true;
          const nodes = document.querySelectorAll<HTMLElement>("[data-reaction]");
          let bestId: Reaction | null = null;
          let bestD = 36;
          for (const node of nodes) {
            const r = node.getBoundingClientRect();
            const d = Math.hypot(r.left + r.width / 2 - e.clientX, r.top + r.height / 2 - e.clientY);
            if (d < bestD) {
              bestD = d;
              bestId = (node.dataset.reaction as Reaction) ?? null;
            }
          }
          setHot(bestId);
        }}
        onPointerUp={() => {
          if (hot) onPick(hot);
          setHot(null);
        }}
      >
        <span>{glyph}</span>
        <motion.span key={count} initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="font-semibold text-[#1c1f24]">
          {count}
        </motion.span>
      </button>
    </div>
  );
}

function point(i: number, n: number, r: number) {
  const start = -80;
  const end = 70;
  const a = ((start + ((end - start) * i) / (n - 1)) * Math.PI) / 180;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r };
}

function arcPath(r: number) {
  const a1 = (-80 * Math.PI) / 180;
  const a2 = (70 * Math.PI) / 180;
  const x1 = Math.cos(a1) * r;
  const y1 = Math.sin(a1) * r;
  const x2 = Math.cos(a2) * r;
  const y2 = Math.sin(a2) * r;
  return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`;
}
