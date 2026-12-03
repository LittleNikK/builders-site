"use client";

import { useCallback, useEffect, useState } from "react";
import { formatApiDate, maskWalletOrId } from "@/config/app";
import { cn } from "@/lib/cn";

const REFRESH_MS = 60_000;

const stateOf = (lvl) => {
  if (lvl.rewarded) return { key: "issued", label: "Reward issued" };
  if (lvl.status === "done") return { key: "due", label: "Awaiting payout" };
  if (lvl.status === "pending_review")
    return { key: "review", label: "In review" };
  if (lvl.status === "current") return { key: "open", label: "In progress" };
  return { key: "locked", label: "Locked" };
};

export function RewardsSection({ vm, project, onRefresh, error }) {
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const ok = await onRefresh();
    if (ok) setUpdatedAt(new Date());
    setRefreshing(false);
  }, [onRefresh]);

  // Reload from the database on open, then keep it current while visible.
  useEffect(() => {
    const first = setTimeout(refresh, 0);
    const timer = setInterval(() => {
      if (!document.hidden) void refresh();
    }, REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [refresh]);

  const levels = vm.mergedLevels;
  const issued = levels
    .filter((l) => l.rewarded)
    .sort((a, b) => String(b.rewardedAt).localeCompare(String(a.rewardedAt)));
  const due = levels.filter((l) => l.status === "done" && !l.rewarded);
  const badges = project.badges || [];

  const stats = [
    { label: "Rewards issued", value: issued.length, sub: "Paid out by MST" },
    { label: "Awaiting payout", value: due.length, sub: "Approved levels" },
    {
      label: "Badges earned",
      value: badges.length,
      sub: project.certified ? "Certified Pioneer" : badges.join(" · ") || "—",
    },
    {
      label: "Payout wallet",
      value: project.profile?.walletAddress
        ? maskWalletOrId(project.profile.walletAddress)
        : "Not added",
      sub: "Set in Profile",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="db-title">Rewards</h1>
          <p className="mt-1.5 text-sm text-muted">
            Rewards and review status for each level.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted" role="status">
            {refreshing
              ? "Updating…"
              : updatedAt
                ? `Updated ${updatedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                : ""}
          </span>
          <button
            type="button"
            className="db-btn"
            onClick={() => void refresh()}
            disabled={refreshing}
          >
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <p className="db-alert" role="alert">
          Couldn’t update rewards: {error}
        </p>
      )}

      <div className="db-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <span className="text-[13px] text-muted">{s.label}</span>
            <span className="mt-1 text-2xl font-semibold text-primary tabular-nums">
              {s.value}
            </span>
            <span className="mt-0.5 text-xs text-muted">{s.sub}</span>
          </div>
        ))}
      </div>

      <section className="db-card">
        <h2 className="db-card-title">Issued rewards</h2>
        {issued.length === 0 ? (
          <p className="db-empty">
            No rewards issued yet. They appear here once MST marks an approved
            level as paid.
          </p>
        ) : (
          <ul>
            {issued.map((l) => (
              <li key={l.levelId} className="db-line">
                <span className="font-semibold">
                  Level {l.levelId} · {l.name}
                </span>
                <span className="text-muted">
                  {l.rewardedAt ? formatApiDate(l.rewardedAt) : "Date not set"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="db-card">
        <h2 className="db-card-title">All levels</h2>
        <ul>
          {levels.map((l) => {
            const state = stateOf(l);
            return (
              <li key={l.levelId} className="db-line">
                <span>
                  <span className="text-muted">0{l.levelId}</span>{" "}
                  <span className="font-semibold">
                    {l.ocean} · {l.name}
                  </span>
                </span>
                <span className={cn("db-state", `is-${state.key}`)}>
                  {state.label}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
