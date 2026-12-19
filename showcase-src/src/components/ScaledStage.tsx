import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cx } from "../lib/cx";

export function ScaledStage({
  width,
  height,
  fit,
  interactive,
  children,
}: {
  width: number;
  height: number;
  fit: "cover" | "contain" | "fill";
  interactive: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      // clientWidth ignores ancestor transforms, so a shared-layout zoom
      // doesn't freeze the scale at the thumbnail size.
      const w = el.clientWidth;
      const h = el.clientHeight;
      setBox((prev) => (Math.abs(prev.w - w) < 0.5 && Math.abs(prev.h - h) < 0.5 ? prev : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // "fill": scale uniformly so the design fits the box, then grow the
  // design canvas along the leftover axis so the content fills the box
  // edge to edge with no letterbox gaps.
  let canvasW = width;
  let canvasH = height;
  let scale = 0;
  if (box.w > 0 && box.h > 0) {
    if (fit === "fill") {
      scale = Math.min(box.w / width, box.h / height);
      canvasW = Math.max(width, box.w / scale);
      canvasH = Math.max(height, box.h / scale);
    } else {
      scale = fit === "cover" ? Math.max(box.w / width, box.h / height) : Math.min(box.w / width, box.h / height);
    }
  }
  const sw = canvasW * scale;
  const sh = canvasH * scale;
  const x = fit === "fill" ? 0 : (box.w - sw) / 2;
  const y = fit === "fill" ? 0 : fit === "cover" ? Math.min(0, (box.h - sh) / 2) : (box.h - sh) / 2;

  return (
    <div ref={ref} className="relative h-full w-full overflow-hidden">
      {scale > 0 && (
        <div
          style={{
            width: canvasW,
            height: canvasH,
            transform: `translate(${x}px, ${y}px) scale(${scale})`,
            transformOrigin: "top left",
          }}
          className={cx(fit === "fill" && "absolute left-0 top-0", !interactive && "pointer-events-none select-none")}
          {...(interactive ? {} : { inert: true, "aria-hidden": true })}
        >
          {children}
        </div>
      )}
    </div>
  );
}
