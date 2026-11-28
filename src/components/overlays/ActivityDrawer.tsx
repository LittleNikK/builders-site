"use client";

import { CloseIcon } from "@/components/ui/Icons";
import { DEMO_FOUNDER_IDENTITY } from "@/features/journey/demoIdentity";
import type { BadgeVM, TimelineEntryVM } from "@/features/journey/types";

export interface ActivityDrawerProps {
  open: boolean;
  voyageLabel: string;
  badgeCount: string;
  badges: BadgeVM[];
  entries: TimelineEntryVM[];
  onClose: () => void;
}

export function ActivityDrawer({
  open,
  voyageLabel,
  badgeCount,
  badges,
  entries,
  onClose,
}: ActivityDrawerProps) {
  if (!open) return null;

  return (
    <>
      <div onClick={onClose} className="drawer-backdrop" aria-hidden="true" />
      <aside className="glass-drawer" aria-label="Activity log">
        <div
          style={{
            padding: "22px 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            borderBottom: "1px solid rgba(255,255,255,.14)",
          }}
        >
          <div className="flex-col" style={{ gap: "4px" }}>
            <span
              className="label-sm"
              style={{ color: "rgba(255,255,255,.58)" }}
            >
              {DEMO_FOUNDER_IDENTITY}
            </span>
            <h2 className="headline-sm" style={{ color: "#FFFFFF" }}>
              Activity log
            </h2>
            <span
              className="caption"
              style={{ color: "rgba(255,255,255,.68)" }}
            >
              {voyageLabel} · {badgeCount}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="glass-icon-btn"
          >
            <CloseIcon />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "24px" }}>
          <div
            className="label-sm"
            style={{ color: "rgba(255,255,255,.58)", marginBottom: "12px" }}
          >
            BADGES
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: "8px",
              marginBottom: "28px",
            }}
          >
            {badges.map((b) => (
              <div
                key={b.n}
                style={{
                  padding: "12px",
                  display: "flex",
                  gap: "10px",
                  alignItems: "center",
                  borderRadius: "12px",
                  background: "rgba(255,255,255,.05)",
                  border: "1px solid rgba(255,255,255,.16)",
                }}
              >
                <div
                  className="badge-tile"
                  style={{
                    width: "36px",
                    height: "36px",
                    fontSize: "12px",
                    borderColor: b.tileBorder,
                    color: b.tileColor,
                  }}
                >
                  {b.n}
                </div>
                <div className="flex-col" style={{ minWidth: 0 }}>
                  <span
                    className="body-sm"
                    style={{ fontWeight: 500, color: "#FFFFFF" }}
                  >
                    {b.name}
                  </span>
                  <span
                    className="label-sm"
                    style={{ fontSize: "10px", color: "rgba(255,255,255,.55)" }}
                  >
                    {b.sub}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div
            className="label-sm"
            style={{ color: "rgba(255,255,255,.58)", marginBottom: "12px" }}
          >
            VERIFICATION TIMELINE
          </div>
          {entries.length > 0 ? (
            <div className="flex-col">
              {entries.map((e, idx) => (
                <div
                  key={`${e.date}-${idx}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "10px 1fr",
                    gap: "12px",
                    padding: "10px 0",
                    borderBottom: "1px solid rgba(255,255,255,.12)",
                  }}
                >
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      marginTop: "6px",
                      borderRadius: "9999px",
                      background: e.color,
                    }}
                  />
                  <div className="flex-col" style={{ gap: "2px" }}>
                    <span className="body-sm" style={{ color: "#FFFFFF" }}>
                      {e.text}
                    </span>
                    <span
                      className="label-sm"
                      style={{
                        fontSize: "10px",
                        color: "rgba(255,255,255,.55)",
                      }}
                    >
                      {e.date} · {e.ocean}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="body-sm" style={{ color: "rgba(255,255,255,.65)" }}>
              No activity recorded yet.
            </p>
          )}
        </div>
      </aside>
    </>
  );
}

