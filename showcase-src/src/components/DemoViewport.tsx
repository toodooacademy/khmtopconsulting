import type { DemoDef } from "../demos/types";
import { BrowserFrame, PhoneFrame, TabletFrame } from "./Frames";
import { ScaledStage } from "./ScaledStage";
import { DemoBoundary } from "./DemoBoundary";

export function DemoViewport({
  demo,
  interactive,
  cropPhone = false,
}: {
  demo: DemoDef;
  interactive: boolean;
  // Grid thumbnails: the card itself is the portrait phone, so drop the dark
  // backdrop and let the phone frame fill the card edge to edge.
  cropPhone?: boolean;
}) {
  const Screen = demo.Component;
  const live = demo.kind === "client" && !!demo.liveUrl;
  // Live client sites are responsive iframes: in the popup, render them at
  // 1:1 so they fill the popup and use their own mobile/desktop layout.
  const stage = interactive && live ? (
    <div className="h-full w-full">
      <DemoBoundary>
        <Screen interactive={interactive} />
      </DemoBoundary>
    </div>
  ) : (
    <ScaledStage
      width={demo.design.w}
      height={demo.design.h}
      fit={interactive ? "fill" : "cover"}
      interactive={interactive}
    >
      <DemoBoundary>
        <Screen interactive={interactive} />
      </DemoBoundary>
    </ScaledStage>
  );

  if (demo.frame === "browser") {
    return <BrowserFrame url={demo.url}>{stage}</BrowserFrame>;
  }

  if (demo.frame === "tablet") {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#171410] p-1.5">
        <div className="h-full max-h-full w-full">
          <TabletFrame>{stage}</TabletFrame>
        </div>
      </div>
    );
  }

  if (cropPhone) {
    return (
      <div className="h-full w-full bg-transparent">
        <PhoneFrame>{stage}</PhoneFrame>
      </div>
    );
  }

  return (
    <div className="@container flex h-full w-full items-center justify-center bg-[#171410]">
      <div className="aspect-[390/844] h-[min(100cqh,calc(100cqw*844/390))] max-h-full max-w-full">
        <PhoneFrame>{stage}</PhoneFrame>
      </div>
    </div>
  );
}
