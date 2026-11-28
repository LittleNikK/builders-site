"use client";

import { ArrowRightIcon } from "@/components/ui/Icons";
import type { WorldCardVM } from "@/features/journey/types";

export interface PhaseCardProps {
  card: WorldCardVM;
  chromePE: "auto" | "none";
  onDive: () => void;
}

export function PhaseCard({ card, chromePE, onDive }: PhaseCardProps) {
  return (
    <section
      className="world-phase-card"
      style={{ pointerEvents: chromePE }}
    >
      <div className="world-phase-head">
        <h2 className="world-phase-title">{card.name}</h2>
        <span className="world-phase-num">
          {card.seaName} · {card.n}
        </span>
      </div>

      <span className="world-phase-sub">{card.subtitle}</span>
      <span className="world-phase-coords">
        {card.coords} · {card.region}
      </span>

      <p className="world-phase-desc">{card.description}</p>

      {card.isLocked && (
        <div className="world-phase-lock">{card.lockText}</div>
      )}

      <button type="button" onClick={onDive} className="world-phase-cta">
        <span>{card.ctaLabel}</span>
        <ArrowRightIcon size={15} strokeWidth={2.2} />
      </button>
    </section>
  );
}

