"use client";

import type { View } from "@/features/journey/types";
import { LogoIcon } from "@/components/ui/Icons";
import { BracketButton } from "./BracketButton";

export interface AppHeaderProps {
  variant: View;
  uiOpacity: number;
  uiPE: "auto" | "none";
  onGoHome: () => void;
  onGoBack: () => void;
  onBackToWorld: () => void;
  onToggleLog: (e?: React.SyntheticEvent) => void;
}

export function AppHeader({
  variant,
  uiOpacity,
  uiPE,
  onGoHome,
  onGoBack,
  onBackToWorld,
  onToggleLog,
}: AppHeaderProps) {
  const brand = (
    <button
      type="button"
      className="hero-brand text-left"
      onClick={onGoHome}
    >
      <LogoIcon className="text-white" />
      <div className="hero-brand-text">
        <span className="hero-brand-title">MST BLOCKCHAIN</span>
        <span className="hero-brand-sub">STARTUP BUILDER</span>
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
          onClick={variant === "sea" ? onBackToWorld : onGoBack}
        >
          {variant === "sea" ? "← PHASES" : "← BACK"}
        </BracketButton>
      </div>
    </header>
  );
}

