import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

// SHA-256 of the admin PIN. The PIN itself is never stored in the site.
const PIN_HASH = "a1fb4e703a9ef1fa4936801721ff285a97ac85330856674412e054892afe6972";
const KEY = "khm-admin-pin-ok";

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function readUnlocked() { try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; } }
function writeUnlocked(v: boolean) { try { if (v) sessionStorage.setItem(KEY, "1"); else sessionStorage.removeItem(KEY); } catch { /* ignore */ } }

const LockContext = createContext<() => void>(() => {});

export function LockButton({ className = "" }: { className?: string }) {
  const lock = useContext(LockContext);
  return (
    <button type="button" onClick={lock} className={"rounded-full bg-white px-3 py-2 text-sm font-semibold ring-1 ring-[#e7dfd4] " + className}>
      Lock
    </button>
  );
}

export function PinGate({ children }: { children: ReactNode }) {
  const [unlocked, setUnlocked] = useState(readUnlocked);
  const lock = useCallback(() => { writeUnlocked(false); setUnlocked(false); }, []);
  if (!unlocked) return <PinScreen onUnlock={() => { writeUnlocked(true); setUnlocked(true); }} />;
  return <LockContext.Provider value={lock}>{children}</LockContext.Provider>;
}

function PinScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [shake, setShake] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { input.current?.focus(); }, []);

  const check = async (value: string) => {
    if (value.length !== 4 || checking) return;
    setChecking(true);
    const ok = (await sha256(value)) === PIN_HASH;
    setChecking(false);
    if (ok) { setError(""); onUnlock(); return; }
    setError("That PIN didn't work. Try again.");
    setPin("");
    setShake(true);
    setTimeout(() => setShake(false), 400);
    input.current?.focus();
  };

  const press = (d: string) => {
    setError("");
    setPin((p) => { const n = (p + d).slice(0, 4); if (n.length === 4) setTimeout(() => check(n), 0); return n; });
  };
  const back = () => { setError(""); setPin((p) => p.slice(0, -1)); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); }
      else if (e.key === "Backspace") { e.preventDefault(); back(); }
      else if (e.key === "Enter") { e.preventDefault(); check(pin); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <main className="grid min-h-screen place-items-center bg-[#f7f3ec] px-4 py-10 text-[#1c1612]" onClick={() => input.current?.focus()}>
      <style>{"@keyframes khmshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}.khm-shake{animation:khmshake .35s}"}</style>
      <div className="w-full max-w-xs rounded-[28px] bg-white p-6 text-center shadow-sm ring-1 ring-[#e7dfd4] sm:p-7">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a3412]">KHM Top Consulting</p>
        <h1 className="mt-2 font-serif text-3xl">Admin</h1>
        <p className="mt-2 text-sm text-[#5c534c]">Enter your 4-digit PIN</p>
        <input
          ref={input}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          pattern="[0-9]*"
          maxLength={4}
          aria-label="4-digit PIN"
          value={pin}
          onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 4); setError(""); setPin(v); if (v.length === 4) check(v); }}
          className="absolute h-px w-px opacity-0"
        />
        <div className={"mt-5 flex justify-center gap-3 " + (shake ? "khm-shake" : "")} aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className={"grid h-12 w-12 place-items-center rounded-2xl border text-2xl " + (pin.length === i ? "border-[#c2410c]" : "border-[#e7dfd4]") + " bg-[#f7f3ec]"}>
              {i < pin.length ? "•" : ""}
            </span>
          ))}
        </div>
        <p className="mt-3 min-h-5 text-sm text-[#9a3412]" role="alert">{error}</p>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
            <button key={d} type="button" onClick={() => press(d)} className="h-12 rounded-2xl bg-[#f7f3ec] text-lg font-semibold ring-1 ring-[#e7dfd4] active:bg-[#fbe9df]">{d}</button>
          ))}
          <button type="button" onClick={() => { setPin(""); setError(""); }} className="h-12 rounded-2xl text-sm font-semibold text-[#5c534c]">Clear</button>
          <button type="button" onClick={() => press("0")} className="h-12 rounded-2xl bg-[#f7f3ec] text-lg font-semibold ring-1 ring-[#e7dfd4] active:bg-[#fbe9df]">0</button>
          <button type="button" onClick={back} aria-label="Delete" className="h-12 rounded-2xl text-lg font-semibold text-[#5c534c]">⌫</button>
        </div>
        <a href="/" className="mt-5 inline-block text-xs font-semibold text-[#9a3412]">← Back to the site</a>
      </div>
    </main>
  );
}
