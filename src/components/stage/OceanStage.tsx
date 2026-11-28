"use client";

import { cn } from "@/lib/cn";
import type { BuoyVM } from "@/features/journey/types";
import { Buoys } from "./Buoys";
import { MarkerLayer } from "./MarkerLayer";

export interface OceanStageProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  markerRef: React.RefObject<HTMLDivElement | null>;
  glFail: boolean;
  glReady: boolean;
  scrimOpacity: number;
  buoys: BuoyVM[];
  onOpenBuoy: (taskId: string) => void;
}

export function OceanStage({
  stageRef,
  markerRef,
  glFail,
  glReady,
  scrimOpacity,
  buoys,
  onOpenBuoy,
}: OceanStageProps) {
  return (
    <>
      {glFail && <div className="stage-fallback" />}
      <div ref={stageRef} className="stage-canvas-host" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(3,6,10,.35) 0px, rgba(3,6,10,0) 180px)",
          opacity: scrimOpacity,
          transition: "opacity .8s ease",
        }}
        aria-hidden="true"
      />
      <div
        className={cn("stage-skeleton", glReady && "is-loaded")}
        aria-hidden="true"
      >
        <div className="skeleton-orb" />
      </div>
      <MarkerLayer markerRef={markerRef}>
        <Buoys buoys={buoys} onOpen={onOpenBuoy} />
      </MarkerLayer>
    </>
  );
}

