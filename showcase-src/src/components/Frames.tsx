import type { ReactNode } from "react";

export function BrowserFrame({ url, children }: { url: string; children: ReactNode }) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-black/5 bg-[#eceae4] px-3">
        <span className="flex gap-1.5" aria-hidden>
          <i className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <i className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <div className="mx-auto w-[min(46%,280px)] truncate rounded-md bg-white/80 px-3 py-1 text-center text-[11px] text-zinc-500">
          {url}
        </div>
        <span className="w-10" aria-hidden />
      </div>
      <div className="relative min-h-0 flex-1 bg-white">{children}</div>
    </div>
  );
}

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full rounded-[36px] bg-[#0c0c0d] p-[9px] shadow-[0_18px_50px_rgba(0,0,0,.45),inset_0_0_0_1px_rgba(255,255,255,.14)]">
      <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-white">
        {children}
        <div className="pointer-events-none absolute left-1/2 top-[7px] z-40 h-[22px] w-[92px] -translate-x-1/2 rounded-full bg-black" />
      </div>
    </div>
  );
}

export function TabletFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full rounded-[22px] bg-[#0c0c0d] p-[10px] shadow-[0_18px_50px_rgba(0,0,0,.45),inset_0_0_0_1px_rgba(255,255,255,.12)]">
      <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-[#fff6f0]">
        {children}
        <div className="pointer-events-none absolute left-1/2 top-[7px] z-40 h-2 w-2 -translate-x-1/2 rounded-full bg-black/80" />
      </div>
    </div>
  );
}
