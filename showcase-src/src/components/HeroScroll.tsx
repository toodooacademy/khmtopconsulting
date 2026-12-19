import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DemoDef } from "../demos/types";
import { BrowserFrame, PhoneFrame, TabletFrame } from "./Frames";

const PAGE_W = 1280;
const PAGE_H = 2700;
const SCROLL_MS = 5200;
const HOLD_MS = 900;

function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function HeroScrollPreview({
  demo,
  active,
  paused,
  reduce,
  run,
  onDone,
}: {
  demo: DemoDef;
  active: boolean;
  paused: boolean;
  reduce: boolean;
  run: number;
  onDone: () => void;
}) {
  const clipRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const onDoneRef = useRef(onDone);
  pausedRef.current = paused;
  onDoneRef.current = onDone;
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [ready, setReady] = useState(demo.kind !== "client");
  const live = demo.kind === "client" && Boolean(demo.liveUrl);

  useLayoutEffect(() => {
    const el = clipRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((prev) => (Math.abs(prev.w - w) < 1 && Math.abs(prev.h - h) < 1 ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const phoneLike = demo.frame === "phone" || demo.frame === "tablet";
  let scale = 1;
  let visualW = 0;
  let visualH = 0;
  if (box.w > 0 && box.h > 0) {
    if (live) {
      scale = box.w / PAGE_W;
      visualW = box.w;
      visualH = PAGE_H * scale;
    } else if (phoneLike) {
      scale = (box.h * 1.45) / demo.design.h;
      visualW = demo.design.w * scale;
      visualH = demo.design.h * scale;
    } else {
      scale = box.w / demo.design.w;
      visualH = demo.design.h * scale;
      if (visualH < box.h * 1.22) scale = (box.h * 1.38) / demo.design.h;
      visualW = demo.design.w * scale;
      visualH = demo.design.h * scale;
    }
  }
  const travel = Math.max(0, visualH - box.h);
  const offsetX = (box.w - visualW) / 2;

  useEffect(() => {
    const node = panRef.current;
    if (!node) return;
    node.style.transform = "translate3d(0, 0, 0)";
    if (!active || reduce || box.h < 2 || !ready) return;
    let raf = 0;
    let elapsed = 0;
    let last = performance.now();
    let stopped = false;
    const total = SCROLL_MS + HOLD_MS;
    const tick = (now: number) => {
      if (stopped) return;
      const dt = Math.min(64, now - last);
      last = now;
      if (!pausedRef.current) elapsed += dt;
      const y = -travel * ease(Math.min(1, elapsed / SCROLL_MS));
      node.style.transform = `translate3d(0, ${y}px, 0)`;
      if (elapsed < total) raf = requestAnimationFrame(tick);
      else onDoneRef.current();
    };
    raf = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
    };
  }, [active, reduce, ready, travel, box.h, demo.id, run]);

  const Screen = demo.Component;
  const shot = `${import.meta.env.BASE_URL}clients/${demo.id}.jpg`;
  const stage = (
    <div ref={clipRef} className="relative h-full w-full overflow-hidden bg-white">
      <div ref={panRef} className="absolute top-0 will-change-transform" style={{ left: offsetX, width: Math.max(visualW, 0), height: Math.max(visualH, 0) }}>
        {box.w > 0 && live && (
          <iframe
            title={demo.name}
            src={demo.liveUrl}
            className="pointer-events-none absolute left-0 top-0 border-0 bg-white"
            style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, transformOrigin: "top left" }}
            onLoad={() => {
              window.setTimeout(() => setReady(true), 700);
            }}
          />
        )}
        {box.w > 0 && !live && (
          <div
            className="pointer-events-none absolute left-0 top-0"
            style={{ width: demo.design.w, height: demo.design.h, transform: `scale(${scale})`, transformOrigin: "top left" }}
            inert
            aria-hidden
          >
            <Screen interactive={false} />
          </div>
        )}
      </div>
      {live && !ready && <img src={shot} alt="" className="absolute inset-0 h-full w-full object-cover object-top" />}
    </div>
  );

  if (demo.frame === "phone") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#171410]">
        <div className="aspect-[390/844] h-[96%] max-w-full">
          <PhoneFrame>{stage}</PhoneFrame>
        </div>
      </div>
    );
  }
  if (demo.frame === "tablet") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#171410] p-2">
        <div className="h-full w-full">
          <TabletFrame>{stage}</TabletFrame>
        </div>
      </div>
    );
  }
  return <BrowserFrame url={demo.url}>{stage}</BrowserFrame>;
}
