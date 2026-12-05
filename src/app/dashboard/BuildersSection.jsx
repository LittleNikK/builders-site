"use client";

import { useCallback, useEffect, useState } from "react";
import { getProjectsDirectory } from "@/config/app";
import { rankProjects } from "@/features/dashboard/ranking";
import { cn } from "@/lib/cn";

export function BuildersSection({ ownName, onSessionExpired }) {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getProjectsDirectory();
      setProjects(rankProjects(res?.projects ?? []));
    } catch (err) {
      if (err?.status === 401) onSessionExpired();
      else setError(err?.message || "Could not load projects.");
    } finally {
      setLoading(false);
    }
  }, [onSessionExpired]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="db-title">Startup Builders</h1>
          <p className="text-muted mt-1.5 text-sm">
            Projects ranked by certification, levels completed, badges, then
            testnet deployment.
          </p>
        </div>
        <button
          type="button"
          className="db-btn"
          onClick={() => void load()}
          disabled={loading}
        >
          {loading ? "Updating…" : "Refresh"}
        </button>
      </section>

      {error && (
        <p className="db-alert" role="alert">
          {error}
        </p>
      )}

      {loading && !projects && (
        <p className="db-empty" role="status">
          Loading rankings…
        </p>
      )}

      {projects && projects.length === 0 && (
        <p className="db-empty">No projects have been registered yet.</p>
      )}

      {projects && projects.length > 0 && (
        <ol className="db-card">
          {projects.map((p) => {
            const own = Boolean(ownName) && p.projectName === ownName;
            return (
              <li key={p.id} className={cn("db-rank", own && "is-own")}>
                <span
                  className={cn("db-place", p.rank <= 3 && "is-top")}
                  aria-label={`Rank ${p.rank}`}
                >
                  {p.rank}
                </span>
                <div className="min-w-0">
                  <p className="text-primary truncate font-semibold">
                    {p.projectName}
                    {own && <span className="db-you">Your project</span>}
                  </p>
                  <p className="text-muted truncate text-xs">
                    {[p.founderName, p.teamName, p.category]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                <div className="db-rank-stats">
                  <span>
                    {p.levelsCompleted}/{p.totalLevels || 7} levels
                  </span>
                  <span className="text-muted">
                    {p.certified
                      ? "Certified"
                      : `${p.badges?.length ?? 0} badge${p.badges?.length === 1 ? "" : "s"}`}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
