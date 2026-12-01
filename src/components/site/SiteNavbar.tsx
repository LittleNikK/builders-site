"use client";

import { LogoIcon } from "@/components/ui/Icons";
import type { PublicPageView } from "@/features/site/types";
import { cn } from "@/lib/cn";

export interface SiteNavbarProps {
  activePage: PublicPageView;
  isLightNav: boolean;
  onGoHome: () => void;
  onOpenOceans: () => void;
  onOpenDashboard?: () => void;
  onNavigate: (page: PublicPageView) => void;
}

export function SiteNavbar({
  activePage,
  isLightNav,
  onGoHome,
  onOpenOceans,
  onOpenDashboard,
  onNavigate,
}: SiteNavbarProps) {
  const isEvents = activePage === "events" || activePage === "event-detail";
  const isShowcase =
    activePage === "showcase" || activePage === "project-detail";

  return (
    <header className={cn("site-nav", isLightNav && "is-light-nav")}>
      <div
        className="hero-brand"
        onClick={onGoHome}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") onGoHome();
        }}
      >
        <LogoIcon width={38} height={32} />
        <div className="hero-brand-text">
          <span className="hero-brand-title">MST BLOCKCHAIN</span>
          <span className="hero-brand-sub">STARTUP BUILDER</span>
        </div>
      </div>

      <nav className="site-nav-links" aria-label="Primary">
        <button
          type="button"
          onClick={onOpenOceans}
          className="site-nav-link"
        >
          Journey
        </button>
        {onOpenDashboard && (
          <button
            type="button"
            onClick={onOpenDashboard}
            className="site-nav-link"
          >
            Dashboard
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigate("events")}
          className={cn("site-nav-link", isEvents && "is-active")}
        >
          Events
        </button>
        <button
          type="button"
          onClick={() => onNavigate("showcase")}
          className={cn("site-nav-link", isShowcase && "is-active")}
        >
          Projects
        </button>
      </nav>

      <div className="site-nav-actions">
        <button
          type="button"
          onClick={onOpenOceans}
          className="btn-site-ghost"
        >
          Login
        </button>
        <button
          type="button"
          onClick={onOpenOceans}
          className="btn-site-primary"
        >
          Start Building
        </button>
      </div>
    </header>
  );
}

