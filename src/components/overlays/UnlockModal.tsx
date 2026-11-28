"use client";

import { useEffect, useRef } from "react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { UnlockModalVM } from "@/features/journey/types";

export interface UnlockModalProps {
  um: UnlockModalVM | null;
  onPrimary: () => void;
  onSecondary: () => void;
}

export function UnlockModal({ um, onPrimary, onSecondary }: UnlockModalProps) {
  const primaryRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!um) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    primaryRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      prevFocus?.focus?.();
    };
  }, [um]);

  if (!um) return null;

  return (
    <div className="modal-backdrop">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="unlock-modal-title"
        className="glass-modal"
      >
        <div style={{ height: "4px", background: um.hue }} />
        <div
          style={{
            padding: "28px",
            display: "grid",
            gridTemplateColumns: "auto 1fr",
            gap: "20px",
            alignItems: "start",
            borderBottom: "1px solid rgba(255,255,255,.14)",
          }}
        >
          <div
            className="badge-tile"
            style={{
              width: "84px",
              height: "84px",
              fontSize: "28px",
              borderColor: um.hue,
              color: um.hue,
            }}
          >
            {um.n}
          </div>
          <div className="flex-col" style={{ gap: "8px" }}>
            <span className="label-sm" style={{ color: "#00A67D" }}>
              {um.kicker}
            </span>
            <h2
              id="unlock-modal-title"
              className="headline-sm"
              style={{ color: "#FFFFFF" }}
            >
              {um.title}
            </h2>
            <p
              className="body-sm text-pretty"
              style={{ color: "rgba(255,255,255,.78)" }}
            >
              {um.text}
            </p>
            <span
              className="caption"
              style={{ color: "rgba(255,255,255,.65)" }}
            >
              Badge earned:{" "}
              <strong style={{ color: "#FFFFFF" }}>{um.badge}</strong>
            </span>
          </div>
        </div>
        <div
          style={{
            padding: "20px 28px",
            display: "flex",
            flexWrap: "wrap",
            gap: "10px",
            background: "rgba(255,255,255,.04)",
          }}
        >
          <button
            ref={primaryRef}
            type="button"
            onClick={onPrimary}
            className="sea-glass-btn"
            style={{ flex: "1 1 200px", width: "auto", height: "44px" }}
          >
            <span>{um.primary}</span>
            <ArrowRightIcon size={15} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            onClick={onSecondary}
            className="sea-glass-btn"
            style={{
              width: "auto",
              padding: "0 20px",
              height: "44px",
              background: "rgba(255,255,255,.12)",
              color: "#FFFFFF",
            }}
          >
            {um.secondary}
          </button>
        </div>
      </div>
    </div>
  );
}

