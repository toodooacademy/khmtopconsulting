import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { DemoProps } from "./types";
import { cx } from "../lib/cx";

type Tab = "home" | "play" | "story" | "themes" | "words";

const sounds = [
  { id: "S", pct: 80 },
  { id: "R", pct: 45 },
  { id: "L", pct: 62 },
  { id: "TH", pct: 30 },
  { id: "CH", pct: 55 },
];

const themes = [
  ["Outer space", "🪐"],
  ["Dinosaurs", "🦕"],
  ["Ocean", "🐠"],
  ["Jungle", "🦁"],
  ["Bakery", "🧁"],
  ["Construction", "🚧"],
  ["Music", "🎵"],
  ["Sports", "⚽️"],
  ["Camping", "⛺️"],
  ["Weather", "🌈"],
  ["Robots", "🤖"],
  ["Farm", "🐄"],
  ["Art studio", "🎨"],
  ["Trains", "🚂"],
  ["Holidays", "🎁"],
  ["Bugs", "🐞"],
  ["Castle", "🏰"],
  ["Garden", "🌷"],
  ["Night sky", "🌙"],
];

const riddles = [
  { prompt: "Guess what? I am bright, I live in the sky, and I start with S.", options: ["Soup", "Sun", "Sock"], answer: "Sun" },
  { prompt: "Guess what? I slither, I hiss, and I start with S.", options: ["Seal", "Snake", "Star"], answer: "Snake" },
  { prompt: "Guess what? You ride me to school and I start with B.", options: ["Bus", "Ball", "Bee"], answer: "Bus" },
];

const story = "Sam the seal saw six silver stars. She sang a soft song and smiled at the sea.";
const storyWords = story.split(" ");

const cards = [
  { word: "sun", emoji: "☀️", sound: "S" },
  { word: "bus", emoji: "🚌", sound: "S" },
  { word: "soup", emoji: "🥣", sound: "S" },
  { word: "seal", emoji: "🦭", sound: "S" },
  { word: "star", emoji: "⭐", sound: "S" },
  { word: "nest", emoji: "🪺", sound: "S" },
];

const days = ["M", "T", "W", "T", "F", "S", "S"];

export function SoundSprouts({ interactive = false }: DemoProps) {
  const [tab, setTab] = useState<Tab>("home");
  const [theme, setTheme] = useState(0);
  const [riddle, setRiddle] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [cursor, setCursor] = useState(-1);
  const [card, setCard] = useState(0);
  const [recording, setRecording] = useState<"idle" | "rec" | "play">("idle");

  useEffect(() => {
    if (cursor < 0) return;
    if (cursor >= storyWords.length) return;
    const t = window.setTimeout(() => setCursor((c) => c + 1), 420);
    return () => window.clearTimeout(t);
  }, [cursor]);

  useEffect(() => {
    if (recording !== "rec") return;
    const t = window.setTimeout(() => setRecording("play"), 1600);
    return () => window.clearTimeout(t);
  }, [recording]);

  const current = riddles[riddle % riddles.length]!;

  return (
    <div data-mode={interactive ? "live" : "preview"} className="flex h-full w-full flex-col bg-gradient-to-br from-[#ffe8d8] via-[#ffd8c4] to-[#ffe7c8] text-[#3a2418]">
      <header className="flex items-center justify-between px-6 pt-4">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white text-xl shadow-sm">🌱</span>
          <div>
            <p className="font-['Syne'] text-lg font-extrabold leading-none text-[#ff5a2a]">SoundSprouts</p>
            <p className="text-xs text-[#8a5a42]">Hi Milo · {themes[theme]![0]}</p>
          </div>
        </div>
        <p className="rounded-full bg-white px-3 py-1 text-sm font-semibold shadow-sm">★ {score + 12}</p>
      </header>

      <div className="min-h-0 flex-1 px-6 py-3">
        {tab === "home" && (
          <div className="grid h-full grid-cols-[1.1fr_.9fr] gap-4">
            <section className="rounded-[28px] bg-white/80 p-5 shadow-sm">
              <h1 className="font-['Syne'] text-4xl font-extrabold leading-none text-[#ff5a2a]">
                Practice that
                <br />
                feels like play
              </h1>
              <p className="mt-2 text-sm text-[#8a5a42]">This week · days practiced</p>
              <div className="mt-3 flex gap-2">
                {days.map((day, i) => (
                  <div key={`${day}-${i}`} className={cx("grid h-12 w-12 place-items-center rounded-2xl text-sm font-bold", i < 5 ? "bg-[#ff5a2a] text-white" : "bg-[#ffe1d2] text-[#8a5a42]")}>
                    {day}
                  </div>
                ))}
              </div>
              <button type="button" onClick={() => setTab("play")} className="mt-4 rounded-full bg-[#6d4aff] px-5 py-2.5 text-sm font-semibold text-white">
                Play a round
              </button>
            </section>
            <section className="rounded-[28px] bg-white/80 p-5 shadow-sm">
              <h2 className="font-semibold">Sound progress</h2>
              <ul className="mt-3 space-y-2">
                {sounds.map((sound) => (
                  <li key={sound.id}>
                    <div className="flex justify-between text-xs font-semibold">
                      <span>{sound.id}</span>
                      <span>{sound.pct}%</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-[#ffe1d2]">
                      <div className="h-full rounded-full bg-[#ff5a2a]" style={{ width: `${sound.pct}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}

        {tab === "play" && (
          <section className="mx-auto flex h-full max-w-3xl flex-col rounded-[28px] bg-white/85 p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6d4aff]">Guess What?</p>
            <h2 className="mt-2 font-['Syne'] text-3xl font-extrabold leading-tight">{current.prompt}</h2>
            <div className="mt-5 grid grid-cols-3 gap-3">
              {current.options.map((option) => {
                const state = picked === option ? (option === current.answer ? "good" : "bad") : "";
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setPicked(option);
                      if (option === current.answer) setScore((s) => s + 1);
                    }}
                    className={cx(
                      "rounded-3xl py-8 text-2xl font-bold shadow-sm",
                      state === "good" && "bg-[#b6f3c0]",
                      state === "bad" && "bg-[#ffd0d0]",
                      !state && "bg-[#fff4ec]",
                    )}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            {picked && (
              <button
                type="button"
                onClick={() => {
                  setPicked(null);
                  setRiddle((n) => n + 1);
                }}
                className="mt-4 self-start rounded-full bg-[#ff5a2a] px-4 py-2 text-sm font-semibold text-white"
              >
                {picked === current.answer ? "Nice! Next riddle" : "Try the next one"}
              </button>
            )}
          </section>
        )}

        {tab === "story" && (
          <section className="flex h-full flex-col rounded-[28px] bg-white/85 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-['Syne'] text-3xl font-extrabold text-[#ff5a2a]">Sam the seal</h2>
              <button
                type="button"
                onClick={() => {
                  setCursor(0);
                  if (interactive && "speechSynthesis" in window) {
                    window.speechSynthesis.cancel();
                    window.speechSynthesis.speak(new SpeechSynthesisUtterance(story));
                  }
                }}
                className="rounded-full bg-[#6d4aff] px-4 py-2 text-sm font-semibold text-white"
              >
                {cursor >= 0 && cursor < storyWords.length ? "Reading…" : "Read aloud"}
              </button>
            </div>
            <p className="mt-6 text-3xl leading-relaxed">
              {storyWords.map((word, i) => {
                const target = /s/i.test(word);
                const on = i === cursor;
                return (
                  <span key={`${word}-${i}`} className={cx("mr-2 inline-block rounded-lg px-1", target && "bg-[#ffe08a]", on && "bg-[#ff5a2a] text-white")}>
                    {word}
                  </span>
                );
              })}
            </p>
            <p className="mt-auto text-sm text-[#8a5a42]">Yellow words carry the target sound. Follow along as they light up.</p>
          </section>
        )}

        {tab === "themes" && (
          <section className="h-full overflow-hidden rounded-[28px] bg-white/85 p-5 shadow-sm">
            <h2 className="font-['Syne'] text-3xl font-extrabold text-[#ff5a2a]">Pick a theme</h2>
            <p className="text-sm text-[#8a5a42]">Nineteen worlds, from outer space to the holidays.</p>
            <div className="demo-scroll mt-3 grid h-[calc(100%-72px)] grid-cols-5 gap-2 overflow-y-auto pr-1">
              {themes.map(([name, emoji], i) => (
                <button key={name} type="button" onClick={() => setTheme(i)} className={cx("rounded-2xl px-2 py-3 text-center text-sm", theme === i ? "bg-[#ff5a2a] text-white" : "bg-[#fff1e8]")}>
                  <span className="block text-2xl">{emoji}</span>
                  {name}
                </button>
              ))}
            </div>
          </section>
        )}

        {tab === "words" && (
          <section className="grid h-full place-items-center">
            <div className="w-[420px] rounded-[32px] bg-white p-6 text-center shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#6d4aff]">Sound {cards[card]!.sound}</p>
              <motion.div key={cards[card]!.word} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-2 text-7xl">
                {cards[card]!.emoji}
              </motion.div>
              <p className="mt-2 font-['Syne'] text-5xl font-extrabold">{cards[card]!.word}</p>
              <div className="mt-4 flex justify-center gap-2">
                <button type="button" onClick={() => setCard((n) => (n + cards.length - 1) % cards.length)} className="rounded-full bg-[#ffe1d2] px-4 py-2 text-sm font-semibold">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setRecording("rec")}
                  className={cx("rounded-full px-4 py-2 text-sm font-semibold text-white", recording === "rec" ? "bg-[#e23b3b]" : "bg-[#6d4aff]")}
                >
                  {recording === "rec" ? "Listening…" : recording === "play" ? "Play back" : "Record"}
                </button>
                <button type="button" onClick={() => { setCard((n) => (n + 1) % cards.length); setRecording("idle"); }} className="rounded-full bg-[#ff5a2a] px-4 py-2 text-sm font-semibold text-white">
                  Next
                </button>
              </div>
              {recording === "play" && <p className="mt-3 text-sm text-[#1f8a70]">Nice try. The simulated mic heard “{cards[card]!.word}”.</p>}
              {recording === "rec" && (
                <div className="mt-3 flex justify-center gap-1" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <motion.span key={i} className="w-1.5 rounded-full bg-[#6d4aff]" animate={{ height: [8, 22, 8] }} transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.08 }} />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      <nav className="grid grid-cols-5 gap-2 px-6 pb-4">
        {(
          [
            ["home", "Home"],
            ["play", "Play"],
            ["story", "Story"],
            ["themes", "Themes"],
            ["words", "Words"],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={cx("rounded-2xl py-2 text-sm font-semibold", tab === id ? "bg-[#ff5a2a] text-white" : "bg-white/70")}>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
