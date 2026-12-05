"use client";

import type { DirectoryProject } from "@/features/site/types";
import { AchievementBadges } from "./AchievementBadges";
import { achievementsOf, bannerOf, statusOf } from "./achievements";
import "./projects.css";

export function ProjectDetail({
  project: p,
  rank,
  loading,
  backLabel,
  onBack,
}: {
  project: DirectoryProject | null;
  rank?: number | undefined;
  loading: boolean;
  backLabel: string;
  onBack: () => void;
}) {
  const back = (
    <button type="button" onClick={onBack} className="pj-back">
      {backLabel}
    </button>
  );

  if (!p) {
    return (
      <section className="pj-page">
        {back}
        <p className="pj-empty">
          {loading
            ? "Loading project…"
            : "This project isn’t available. It may have been removed, or you may need to sign in."}
        </p>
      </section>
    );
  }

  const achievements = achievementsOf({ ...p, rank });
  const total = p.totalLevels || 7;
  const links = [
    { label: "Live Demo", href: p.liveApplicationUrl },
    { label: "Source Code", href: p.githubRepoUrl },
    { label: "Video Demo", href: p.demoVideoUrl },
  ].filter((l) => l.href && /^https?:\/\//i.test(l.href));
  const team = [
    { role: "Founder", name: p.founderName },
    p.teamLeaderName && p.teamLeaderName !== p.founderName
      ? { role: "Team lead", name: p.teamLeaderName }
      : null,
  ].filter((m): m is { role: string; name: string } => Boolean(m));

  return (
    <article className="pj-page">
      {back}

      <header className="pj-detail-hero">
        <div className="pj-detail-banner" style={{ background: bannerOf(p.id) }}>
          <span aria-hidden="true">{p.projectName.slice(0, 1).toUpperCase()}</span>
        </div>
        <div className="pj-detail-head">
          <h1>{p.projectName}</h1>
          <p className="pj-detail-tagline">
            {p.projectDescription?.split(/(?<=\.)\s/)[0] ||
              "No description added yet."}
          </p>
          <div className="pj-detail-meta">
            {p.category && <span className="pj-chip">{p.category}</span>}
            <span className="pj-chip is-muted">{statusOf(p)}</span>
          </div>
          {links.length > 0 && (
            <div className="pj-links">
              {links.map((l) => (
                <a
                  key={l.label}
                  href={l.href ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pj-link"
                >
                  {l.label} <span aria-hidden="true">↗</span>
                </a>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="pj-detail-grid">
        <div className="pj-detail-main">
          {achievements.length > 0 && (
            <section>
              <h2>Achievements</h2>
              <AchievementBadges items={achievements} />
            </section>
          )}
          <section>
            <h2>Project Description</h2>
            <p>{p.projectDescription || "No description added yet."}</p>
          </section>
          {p.mstUsage && (
            <section>
              <h2>How it&apos;s Made</h2>
              <p>{p.mstUsage}</p>
            </section>
          )}
          {p.badges.length > 0 && (
            <section>
              <h2>Program Badges</h2>
              <div className="pj-detail-meta">
                {p.badges.map((b) => (
                  <span key={b} className="pj-chip">
                    {b}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="pj-detail-side">
          <div className="pj-side-card">
            <h3>Created at</h3>
            <p className="pj-side-strong">MST Startup Builder</p>
            <div className="pj-progress" aria-label={`${p.levelsCompleted} of ${total} levels`}>
              {Array.from({ length: total }, (_, i) => (
                <span key={i} className={i < p.levelsCompleted ? "is-done" : ""} />
              ))}
            </div>
            <p className="pj-side-muted">
              {p.levelsCompleted}/{total} levels completed
            </p>
          </div>

          <div className="pj-side-card">
            <h3>Team{p.teamName ? ` · ${p.teamName}` : ""}</h3>
            <ul className="pj-team">
              {team.map((m) => (
                <li key={m.role}>
                  <span className="pj-avatar" aria-hidden="true">
                    {m.name.slice(0, 1).toUpperCase()}
                  </span>
                  <span>
                    <span className="pj-side-strong">{m.name}</span>
                    <span className="pj-side-muted">{m.role}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {p.mstTestnetContractAddress && (
            <div className="pj-side-card">
              <h3>MST Testnet contract</h3>
              <code className="pj-code">{p.mstTestnetContractAddress}</code>
            </div>
          )}
        </aside>
      </div>
    </article>
  );
}
