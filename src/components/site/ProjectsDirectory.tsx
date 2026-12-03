"use client";

import { useState } from "react";
import type { DirectoryProject } from "@/features/site/types";
import { cn } from "@/lib/cn";

const FILTERS = ["All", "Testnet", "Certified", "In Progress"];

function Progress({ done, total }: { done: number; total: number }) {
  return (
    <span className="pr-progress">
      <span className="pr-segments" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={cn(i < done && "is-done")} />
        ))}
      </span>
      <span>
        {done}/{total} levels
      </span>
    </span>
  );
}

const statusOf = (p: DirectoryProject) =>
  p.certified
    ? "Certified"
    : p.deployedOnMstTestnet
      ? "Live on testnet"
      : p.currentLevel
        ? `Level ${p.currentLevel.levelId} · ${p.currentLevel.name}`
        : "In progress";

export function ProjectList({
  projects,
  filter,
  onFilter,
  onOpen,
  loading,
  error,
  authRequired,
  onRetry,
  onSignIn,
  action,
  children,
}: {
  projects: DirectoryProject[];
  filter: string;
  onFilter: (f: string) => void;
  onOpen: (id: string) => void;
  loading: boolean;
  error: string | null;
  authRequired: boolean;
  onRetry: () => void;
  onSignIn: () => void;
  action: React.ReactNode;
  children?: React.ReactNode;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = projects.filter((p) =>
    [p.projectName, p.founderName, p.teamName, p.category]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
  const ready = !loading && !error && !authRequired;

  return (
    <section className="site-section ev-page">
      <header className="ev-head">
        <div>
          <span className="section-kicker">Projects Directory</span>
          <h1 className="ev-title">
            <span>Being built</span>
            on MST.
          </h1>
        </div>
        {!authRequired && action}
      </header>

      {children}

      {authRequired ? (
        <div className="pr-notice">
          <h2>Sign in to view the Projects Directory</h2>
          <p>The directory is available to signed-in MST builders.</p>
          <button type="button" className="btn-uc-dark" onClick={onSignIn}>
            Sign in on the Dashboard →
          </button>
        </div>
      ) : (
        <div className="pr-toolbar">
          <div className="pr-filters" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => onFilter(f)}
                className={cn("ev-filter", filter === f && "is-active")}
              >
                {f}
              </button>
            ))}
          </div>
          <input
            type="search"
            className="pr-search"
            aria-label="Search projects"
            placeholder="Search name, founder or category"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      )}

      {loading && !authRequired && (
        <div role="status" aria-label="Loading projects">
          {[0, 1, 2].map((i) => (
            <div key={i} className="pr-row is-skeleton" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="pr-notice" role="alert">
          <h2>Could not load the directory</h2>
          <p>{error}</p>
          <button type="button" className="btn-uc-dark" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {ready && (
        <>
          {shown.length === 0 ? (
            <p className="ev-empty">No projects match this search.</p>
          ) : (
            <ul className="pr-list">
              {shown.map((p) => (
                <li key={p.id} className="pr-row">
                  <span className="pr-mark" aria-hidden="true">
                    {p.projectName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="pr-main">
                    <h2>
                      <button type="button" onClick={() => onOpen(p.id)}>
                        {p.projectName}
                      </button>
                    </h2>
                    <p>{p.projectDescription || "No description added yet."}</p>
                    <span className="pr-by">
                      {p.founderName}
                      {p.teamName ? ` · ${p.teamName}` : ""}
                    </span>
                  </div>
                  <span className="pr-category">{p.category || "—"}</span>
                  <div className="pr-state">
                    <span className={cn(p.certified && "is-certified")}>
                      {statusOf(p)}
                    </span>
                    <Progress
                      done={p.levelsCompleted}
                      total={p.totalLevels || 7}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

export function ProjectDetail({
  project: p,
  loading,
  backLabel,
  onBack,
}: {
  project: DirectoryProject | null;
  loading: boolean;
  backLabel: string;
  onBack: () => void;
}) {
  const back = (
    <button type="button" onClick={onBack} className="uc-intro-pill-btn">
      {backLabel}
    </button>
  );

  if (!p) {
    return (
      <section className="site-section ev-page">
        {back}
        <p className="ev-empty">
          {loading
            ? "Loading project…"
            : "This project isn’t available. It may have been removed, or you may need to sign in."}
        </p>
      </section>
    );
  }

  const facts = [
    { label: "Founder", value: p.founderName },
    { label: "Team", value: p.teamName },
    {
      label: "Team lead",
      value: p.teamLeaderName !== p.founderName ? p.teamLeaderName : null,
    },
    { label: "Category", value: p.category },
    {
      label: "MST testnet",
      value: p.deployedOnMstTestnet ? "Deployed" : "Not deployed yet",
    },
    { label: "Contract", value: p.mstTestnetContractAddress },
  ].filter((f) => f.value);
  const links = [
    { label: "Live application", href: p.liveApplicationUrl },
    { label: "GitHub repository", href: p.githubRepoUrl },
    { label: "Demo video", href: p.demoVideoUrl },
  ].filter((l) => l.href && /^https?:\/\//i.test(l.href));

  return (
    <article className="site-section ev-page">
      {back}
      <h1 className="ev-detail-title">{p.projectName}</h1>
      <p className="pr-status-line">
        {statusOf(p)}
        <Progress done={p.levelsCompleted} total={p.totalLevels || 7} />
      </p>

      <div className="pr-detail">
        <div className="pr-body">
          <h2>About</h2>
          <p>{p.projectDescription || "No description added yet."}</p>
          {p.mstUsage && (
            <>
              <h2>How it uses MST Blockchain</h2>
              <p>{p.mstUsage}</p>
            </>
          )}
          {p.badges.length > 0 && (
            <>
              <h2>Badges earned</h2>
              <p>{p.badges.join(" · ")}</p>
            </>
          )}
        </div>
        <aside>
          <dl>
            {facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href ?? undefined}
              target="_blank"
              rel="noopener noreferrer"
            >
              {l.label} <span aria-hidden="true">↗</span>
            </a>
          ))}
        </aside>
      </div>
    </article>
  );
}
