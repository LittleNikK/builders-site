"use client";

import { useCallback, useEffect, useState } from "react";
import { formatApiDate, getMyRewards, maskWalletOrId } from "@/config/app";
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

const fmtAmount = (amount, unit) =>
  `${(Number(amount) || 0).toLocaleString()} ${unit || ""}`.trim();

/**
 * Rewards from GET /api/me/rewards: totals per unit plus one row per payment.
 * "All my rewards" = rewards paid to me; picking a project shows every reward
 * of that project (one I own or joined).
 */
export function RewardsSection({
  vm,
  project,
  projects = [],
  onRefresh,
  error,
}) {
  const [refreshing, setRefreshing] = useState(false);
  const [updatedAt, setUpdatedAt] = useState(null);
  const [scope, setScope] = useState(""); // "" = all my rewards, else projectId
  const [data, setData] = useState(null);
  const [rewardsError, setRewardsError] = useState(null);

  const loadRewards = useCallback(async () => {
    try {
      setData(await getMyRewards(scope || null));
      setRewardsError(null);
      return true;
    } catch (e) {
      setRewardsError(e instanceof Error ? e.message : String(e));
      return false;
    }
  }, [scope]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    const [ok] = await Promise.all([onRefresh(), loadRewards()]);
    if (ok) setUpdatedAt(new Date());
    setRefreshing(false);
  }, [onRefresh, loadRewards]);

  // Reload from the database on open / scope change, then keep it current.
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
  const due = levels.filter((l) => l.status === "done" && !l.rewarded);
  const badges = project.badges || [];
  const rows = (data?.rewards || [])
    .slice()
    .sort((a, b) =>
      String(b.paidAt || b.weekStart).localeCompare(
        String(a.paidAt || a.weekStart),
      ),
    );
  const totals = data?.totalRewards || [];
  const totalLabel = totals.length
    ? totals.map((t) => fmtAmount(t.amount, t.unit)).join(" · ")
    : "0";

  const stats = [
    {
      label: "Total rewards",
      value: totalLabel,
      sub: scope ? "This project" : "Paid to you",
    },
    { label: "Payments", value: rows.length, sub: "Reward payouts received" },
    {
      label: "Awaiting payout",
      value: due.length,
      sub: `Approved levels · ${project.projectName || "current project"}`,
    },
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
          <p className="text-muted mt-1.5 text-sm">
            Rewards paid to you, week by week, across your projects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {projects.length > 1 && (
            <select
              className="db-input"
              style={{ width: "auto", minWidth: 200 }}
              aria-label="Show rewards for"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
            >
              <option value="">All my rewards</option>
              {projects.map((p) => (
                <option key={p.projectId} value={p.projectId}>
                  {p.projectName || "Untitled project"}
                </option>
              ))}
            </select>
          )}
          <span className="text-muted text-xs" role="status">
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

      {(error || rewardsError) && (
        <p className="db-alert" role="alert">
          Couldn’t update rewards: {rewardsError || error}
        </p>
      )}

      <div className="db-stats">
        {stats.map((s) => (
          <div key={s.label}>
            <span className="text-muted text-[13px]">{s.label}</span>
            <span className="text-primary mt-1 text-2xl font-semibold tabular-nums">
              {s.value}
            </span>
            <span className="text-muted mt-0.5 text-xs">{s.sub}</span>
          </div>
        ))}
      </div>

      <section className="db-card">
        <h2 className="db-card-title">Weekly rewards</h2>
        {data === null && !rewardsError ? (
          <p className="db-empty">Loading rewards…</p>
        ) : rows.length === 0 ? (
          <p className="db-empty">
            No rewards yet. They appear here, week by week, once MST pays out a
            reward for an approved level.
          </p>
        ) : (
          <ul>
            {rows.map((r, i) => (
              <li
                key={`${r.projectId}-${r.levelId}-${r.paidAt || r.weekStart}-${i}`}
                className="db-line"
              >
                <span>
                  <span className="font-semibold">
                    {r.weekStart
                      ? `Week of ${formatApiDate(r.weekStart)}`
                      : "Reward"}
                    {" · "}Level {r.levelId}
                    {r.level ? ` (${r.level})` : ""}
                  </span>
                  <span className="text-muted block text-xs">
                    {r.projectName || "Project"}
                    {r.note ? ` · ${r.note}` : ""}
                    {r.txHash ? ` · Tx ${maskWalletOrId(r.txHash)}` : ""}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-semibold tabular-nums">
                    {fmtAmount(r.amount, r.unit)}
                  </span>
                  <span className="text-muted block text-xs">
                    {r.paidAt ? `Paid ${formatApiDate(r.paidAt)}` : "Pending"}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="db-card">
        <h2 className="db-card-title">
          All levels · {project.projectName || "current project"}
        </h2>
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
