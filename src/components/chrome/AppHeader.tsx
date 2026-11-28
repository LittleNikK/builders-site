"use client";

import type { View } from "@/features/journey/types";
import { LogoIcon } from "@/components/ui/Icons";
import { BracketButton } from "./BracketButton";

export interface AppHeaderProps {
  variant: View;
  uiOpacity: number;
  uiPE: "auto" | "none";
  onGoHero: (e?: React.SyntheticEvent) => void;
  onEnterWorld: (e?: React.SyntheticEvent) => void;
  onBackToWorld: () => void;
  onToggleLog: (e?: React.SyntheticEvent) => void;
}

export function AppHeader({
  variant,
  uiOpacity,
  uiPE,
  onGoHero,
  onEnterWorld,
  onBackToWorld,
  onToggleLog,
}: AppHeaderProps) {
  const brand = (
    <button
      type="button"
      className="hero-brand text-left"
      onClick={onGoHero}
    >
      <LogoIcon />
      <div className="hero-brand-text">
        <span className="hero-brand-title">MST BLOCKCHAIN</span>
        <span className="hero-brand-sub">
          YOUR PATH TO A DECENTRALIZED FUTURE
        </span>
      </div>
    </button>
  );

  if (variant === "hero") {
    return (
      <header
        className="hero-header"
        style={{ opacity: uiOpacity, pointerEvents: uiPE }}
      >
        {brand}
        <nav className="hero-nav" aria-label="Primary">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorld(e);
            }}
            className="hero-nav-link"
          >
            PROGRAM
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onEnterWorld(e);
            }}
            className="hero-nav-link"
          >
            PROJECTS
          </a>
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onToggleLog(e);
            }}
            className="hero-nav-link"
          >
            DOCS
          </a>
        </nav>
        <div className="hero-header-right">
          <BracketButton onClick={onEnterWorld}>OPEN APP</BracketButton>
        </div>
      </header>
    );
  }

  return (
    <header
      className="world-header"
      style={
        variant === "world"
          ? { opacity: uiOpacity, pointerEvents: uiPE }
          : undefined
      }
    >
      {brand}
      <div className="world-header-actions">
        <BracketButton onClick={onToggleLog}>ACTIVITY LOGS</BracketButton>
        <BracketButton
          muted
          onClick={variant === "sea" ? onBackToWorld : onGoHero}
        >
          {variant === "sea" ? "← PHASES" : "← BACK"}
        </BracketButton>
      </div>
    </header>
  );
}

