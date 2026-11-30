"use client";

import type { PublicPageView } from "@/features/site/types";
import { cn } from "@/lib/cn";

export interface SiteNavbarProps {
  activePage: PublicPageView;
  isLightNav: boolean;
  onGoHome: () => void;
  onOpenOceans: () => void;
  onNavigate: (page: PublicPageView) => void;
}

export function SiteNavbar({
  activePage,
  isLightNav,
  onGoHome,
  onOpenOceans,
  onNavigate,
}: SiteNavbarProps) {
  const isEvents = activePage === "events" || activePage === "event-detail";
  const isShowcase =
    activePage === "showcase" || activePage === "project-detail";
  const isLeaderboard = activePage === "leaderboard";
  const isAcademy = activePage === "academy" || activePage === "course-detail";
  const isAbout = activePage === "about";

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
        <svg
          width="32"
          height="28"
          viewBox="0 0 40 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M20 3L37 31L20 34L3 31L20 3Z"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M20 10L30 27L20 29L10 27L20 10Z"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M20 17L24.5 24.5L20 25.5L15.5 24.5L20 17Z"
            fill="#FFFFFF"
          />
        </svg>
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
        <button
          type="button"
          onClick={() => onNavigate("leaderboard")}
          className={cn("site-nav-link", isLeaderboard && "is-active")}
        >
          Leaderboard
        </button>
        <button
          type="button"
          onClick={() => onNavigate("academy")}
          className={cn("site-nav-link", isAcademy && "is-active")}
        >
          Academy+
        </button>
        <button
          type="button"
          onClick={() => onNavigate("about")}
          className={cn("site-nav-link", isAbout && "is-active")}
        >
          About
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

