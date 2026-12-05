"use client";

import { LogoIcon } from "@/components/ui/Icons";
import { cn } from "@/lib/cn";

export interface PreloaderProps {
  show: boolean;
  wiping: boolean;
  pct: string;
}

export function Preloader({ show, wiping, pct }: PreloaderProps) {
  if (!show) return null;

  return (
    <div className={cn("mst-preloader", wiping && "is-wiping")}>
      <div className="preloader-col-left">
        <div className="hero-brand">
          <LogoIcon width={36} height={32} style={{ color: "#FFFFFF" }} aria-hidden="true" />
          <span className="hero-brand-title">MST BUILD</span>
        </div>
        <div className="preloader-list">
          <span className="is-lit">NORTH ATLANTIC</span>
          <span>SOUTH ATLANTIC</span>
          <span>INDIAN OCEAN</span>
          <span>PHILIPPINE SEA</span>
          <span>NORTH PACIFIC</span>
          <span>SOUTH PACIFIC</span>
          <span>ARCTIC</span>
        </div>
      </div>

      <div className="preloader-map-center">
        <svg
          viewBox="0 0 320 170"
          width="100%"
          style={{ maxWidth: "360px", opacity: 0.9 }}
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="dotMap"
              x="0"
              y="0"
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="2" cy="2" r="1.1" fill="rgba(255,255,255,0.22)" />
            </pattern>
          </defs>
          <rect x="10" y="15" width="300" height="140" rx="70" fill="url(#dotMap)" />
          <circle cx="96" cy="54" r="4" className="preloader-hub-dot" />
          <circle cx="118" cy="112" r="4" className="preloader-hub-dot" />
          <circle cx="182" cy="106" r="4.5" className="preloader-hub-dot" />
          <circle cx="226" cy="76" r="4" className="preloader-hub-dot" />
          <circle cx="256" cy="60" r="4" className="preloader-hub-dot" />
          <circle cx="238" cy="126" r="4" className="preloader-hub-dot" />
          <circle cx="160" cy="28" r="4" className="preloader-hub-dot" />
        </svg>
      </div>

      <div className="preloader-col-right">
        <div className="preloader-counter">
          <span>{pct}</span>
          <span className="preloader-spinner" />
        </div>
        <div className="preloader-list">
          <span className="is-lit">GENESIS</span>
          <span>BUILDER</span>
          <span>CREATOR</span>
          <span>PROTOTYPER</span>
          <span>LAUNCHER</span>
          <span>MAINNET</span>
          <span>PIONEER</span>
        </div>
      </div>
    </div>
  );
}

