"use client";

import { useState } from "react";
import { rankProjects } from "@/features/dashboard/ranking";
import type { DirectoryProject } from "@/features/site/types";
import { cn } from "@/lib/cn";
import { ProjectCard } from "./ProjectCard";
import "./projects.css";

const FILTERS = ["All", "Testnet", "Certified", "In Progress"];

export function ProjectList({
  projects,
  allProjects,
  filter,
  onFilter,
  onOpen,
  loading,
  error,
  authRequired,
  onRetry,
  onSignIn,
}: {
  projects: DirectoryProject[];
  /** Unfiltered list, so a project keeps its overall rank under any filter. */
  allProjects: DirectoryProject[];
  filter: string;
  onFilter: (f: string) => void;
  onOpen: (id: string) => void;
  loading: boolean;
  error: string | null;
  authRequired: boolean;
  onRetry: () => void;
  onSignIn: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = new Set(projects.map((p) => p.id));
  const shown = rankProjects(allProjects).filter((p) =>
    visible.has(p.id) &&
    [p.projectName, p.founderName, p.teamName, p.category, p.projectDescription]
      .join(" ")
      .toLowerCase()
      .includes(q),
  );
  const ready = !loading && !error && !authRequired;

  return (
    <section className="pj-page">
      <header className="pj-hero">
        <span className="pj-kicker">Project Showcase</span>
        <h1>Being built on MST.</h1>
        <p>
          Discover the projects founders are shipping through the MST Startup
          Builder program, ranked by progress and achievements.
        </p>
        {!authRequired && (
          <input
            type="search"
            className="pj-search"
            aria-label="Search projects"
            placeholder="Search projects, founders or categories"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
      </header>

      {authRequired ? (
        <div className="pj-notice">
          <h2>Sign in to view the showcase</h2>
          <p>The showcase is available to signed-in MST builders.</p>
          <button type="button" className="btn-uc-dark" onClick={onSignIn}>
            Sign in on the Dashboard →
          </button>
        </div>
      ) : (
        <div className="pj-toolbar">
          <div className="pj-filters" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => onFilter(f)}
                className={cn("pj-filter", filter === f && "is-active")}
              >
                {f}
              </button>
            ))}
          </div>
          {ready && (
            <span className="pj-count">
              {shown.length} project{shown.length === 1 ? "" : "s"}
            </span>
          )}
        </div>
      )}

      {loading && !authRequired && (
        <ul className="pj-grid" role="status" aria-label="Loading projects">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <li key={i} className="pj-card is-skeleton" />
          ))}
        </ul>
      )}

      {error && !loading && (
        <div className="pj-notice" role="alert">
          <h2>Could not load projects</h2>
          <p>{error}</p>
          <button type="button" className="btn-uc-dark" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {ready &&
        (shown.length === 0 ? (
          <p className="pj-empty">No projects match this search.</p>
        ) : (
          <ul className="pj-grid">
            {shown.map((p) => (
              <ProjectCard key={p.id} project={p} onOpen={onOpen} />
            ))}
          </ul>
        ))}
    </section>
  );
}
