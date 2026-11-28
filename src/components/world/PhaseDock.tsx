"use client";

import { cn } from "@/lib/cn";
import type { DockRowVM } from "@/features/journey/types";

export interface PhaseDockProps {
  rows: DockRowVM[];
  chromePE: "auto" | "none";
  onSelect: (index: number) => void;
  onHover: (index: number) => void;
}

export function PhaseDock({
  rows,
  chromePE,
  onSelect,
  onHover,
}: PhaseDockProps) {
  return (
    <nav
      className="world-phase-dock"
      aria-label="Build phases"
      style={{ pointerEvents: chromePE }}
    >
      {rows.map((r) => (
        <button
          key={r.n}
          type="button"
          onClick={() => onSelect(r.index)}
          onMouseEnter={() => onHover(r.index)}
          onMouseLeave={() => onHover(-1)}
          data-selected={r.isSelected ? "true" : "false"}
          aria-pressed={r.isSelected}
          className={cn("world-dock-item", r.isSelected && "is-selected")}
        >
          {r.name}
        </button>
      ))}
    </nav>
  );
}

