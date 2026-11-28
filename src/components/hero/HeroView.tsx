"use client";

import { BracketButton } from "@/components/chrome/BracketButton";

export interface HeroViewProps {
  uiOpacity: number;
  onStartBuilding: (e?: React.SyntheticEvent) => void;
  onEnterWorld: (e?: React.SyntheticEvent) => void;
}

export function HeroView({
  uiOpacity,
  onStartBuilding,
  onEnterWorld,
}: HeroViewProps) {
  return (
    <main
      className="hero-stage"
      style={{ opacity: uiOpacity, transition: "opacity .24s ease" }}
    >
      <h1 className="hero-headline">
        BUILD AND LAUNCH ON MST
        <br />
        IN SEVEN STAGES
      </h1>
      <div className="hero-actions">
        <BracketButton onClick={onStartBuilding}>START BUILDING</BracketButton>
        <BracketButton onClick={onEnterWorld}>EXPLORE PHASES</BracketButton>
      </div>
    </main>
  );
}

