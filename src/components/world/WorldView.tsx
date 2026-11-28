"use client";

import type { DockRowVM, WorldCardVM } from "@/features/journey/types";
import { PhaseCard } from "./PhaseCard";
import { PhaseDock } from "./PhaseDock";

export interface WorldViewProps {
  uiOpacity: number;
  chromePE: "auto" | "none";
  card: WorldCardVM;
  rows: DockRowVM[];
  onDive: () => void;
  onSelectOcean: (index: number) => void;
  onHoverOcean: (index: number) => void;
}

export function WorldView({
  uiOpacity,
  chromePE,
  card,
  rows,
  onDive,
  onSelectOcean,
  onHoverOcean,
}: WorldViewProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10"
      style={{ opacity: uiOpacity, transition: "opacity .28s ease" }}
    >
      <PhaseCard card={card} chromePE={chromePE} onDive={onDive} />
      <PhaseDock
        rows={rows}
        chromePE={chromePE}
        onSelect={onSelectOcean}
        onHover={onHoverOcean}
      />
    </div>
  );
}

