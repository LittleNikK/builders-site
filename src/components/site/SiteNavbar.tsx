"use client";

import Link from "next/link";
import { useState } from "react";
import { LogoIcon } from "@/components/ui/Icons";
import type { PublicPageView } from "@/features/site/types";
import { cn } from "@/lib/cn";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";

export interface SiteNavbarProps {
  activePage: PublicPageView;
  isLightNav: boolean;
  signedIn: boolean;
  onSignOut: () => void;
  onNavigate: (page: PublicPageView) => void;
}

const VIEWS: { page: PublicPageView; detail: PublicPageView; label: string }[] =
  [
    { page: "events", detail: "event-detail", label: "Events" },
    { page: "showcase", detail: "project-detail", label: "Projects" },
    { page: "academy-plus", detail: "academy-plus-join", label: "Academy+" },
  ];

export function SiteNavbar({
  activePage,
  isLightNav,
  signedIn,
  onSignOut,
  onNavigate,
}: SiteNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const closeAll = () => {
    setMenuOpen(false);
    setAccountOpen(false);
  };
  useEscapeKey(closeAll);

  // Plain clicks switch the view in place; modified clicks open a new tab.
  const go = (page: PublicPageView) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    closeAll();
    onNavigate(page);
  };

  const links = (
    <>
      <Link href="/oceans" className="site-nav-link">
        Journey
      </Link>
      <Link href="/dashboard" className="site-nav-link">
        Dashboard
      </Link>
      {VIEWS.map((v) => {
        const active = activePage === v.page || activePage === v.detail;
        return (
          <a
            key={v.page}
            href={`/?view=${v.page}`}
            onClick={go(v.page)}
            aria-current={active ? "page" : undefined}
            className={cn("site-nav-link", active && "is-active")}
          >
            {v.label}
          </a>
        );
      })}
    </>
  );

  const signOut = () => {
    closeAll();
    onSignOut();
  };

  return (
    <header
      className={cn(
        "site-nav",
        (isLightNav || menuOpen) && "is-light-nav",
        menuOpen && "is-menu-open",
      )}
    >
      <Link
        href="/"
        className="hero-brand"
        onClick={go("home")}
        aria-label="MST Blockchain Startup Builder, home"
      >
        <LogoIcon width={38} height={32} />
        <div className="hero-brand-text">
          <span className="hero-brand-title">MST BLOCKCHAIN</span>
          <span className="hero-brand-sub">STARTUP BUILDER</span>
        </div>
      </Link>

      <nav className="site-nav-links" aria-label="Primary">
        {links}
      </nav>

      <div className="site-nav-actions">
        {signedIn ? (
          <div
            className="site-account"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) {
                setAccountOpen(false);
              }
            }}
          >
            <button
              type="button"
              className="btn-site-ghost"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((v) => !v)}
            >
              Account <span aria-hidden="true">▾</span>
            </button>
            {accountOpen && (
              <div className="site-account-menu">
                <Link href="/dashboard">Dashboard</Link>
                <button type="button" onClick={signOut}>
                  Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link href="/dashboard" className="btn-site-ghost site-nav-login">
            Login
          </Link>
        )}
        <Link href="/oceans" className="btn-site-primary site-nav-start">
          Start Building
        </Link>
        <button
          type="button"
          className="site-menu-btn"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="site-mobile-menu"
          onClick={() => {
            setAccountOpen(false);
            setMenuOpen((v) => !v);
          }}
        >
          <span aria-hidden="true">{menuOpen ? "✕" : "☰"}</span>
        </button>
      </div>

      {menuOpen && (
        <nav
          id="site-mobile-menu"
          className="site-mobile-menu"
          aria-label="Menu"
        >
          {links}
          {signedIn ? (
            <button type="button" className="site-nav-link" onClick={signOut}>
              Sign out
            </button>
          ) : (
            <Link href="/dashboard" className="site-nav-link">
              Login
            </Link>
          )}
          <Link href="/oceans" className="btn-site-primary">
            Start Building
          </Link>
        </nav>
      )}
    </header>
  );
}
