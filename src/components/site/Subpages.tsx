"use client";

import type {
  AcademyCourse,
  CmsEvent,
  DirectoryProject,
  MstSiteData,
  PublicPageView,
} from "@/features/site/types";
import { cn } from "@/lib/cn";

function formatEventDate(iso: string) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export interface SubpagesProps {
  page: PublicPageView;
  site: MstSiteData;
  eventFilter: string;
  onEventFilter: (f: string) => void;
  cmsEvents: CmsEvent[];
  activeEvent: CmsEvent | null;
  eventsLoading: boolean;
  eventsError: string | null;
  onRetryEvents: () => void;
  onOpenEvent: (id: string) => void;
  projectFilter: string;
  onProjectFilter: (f: string) => void;
  filteredProjects: DirectoryProject[];
  activeProject: DirectoryProject | null;
  projectsLoading: boolean;
  projectsError: string | null;
  projectsAuthRequired: boolean;
  onRetryProjects: () => void;
  onGoToDashboard: () => void;
  projectReturnPage: PublicPageView;
  onBackFromProject: () => void;
  onOpenProject: (id: string) => void;
  submitProjectOpen: boolean;
  onToggleSubmitProject: () => void;
  projNameInput: string;
  onProjNameInput: (v: string) => void;
  projRepoInput: string;
  onProjRepoInput: (v: string) => void;
  projDescInput: string;
  onProjDescInput: (v: string) => void;
  onSubmitNewProject: () => void;
  grantStartup: string;
  onGrantStartup: (v: string) => void;
  grantContact: string;
  onGrantContact: (v: string) => void;
  grantPitch: string;
  onGrantPitch: (v: string) => void;
  onSubmitGrantApp: () => void;
  academyTab: string;
  onAcademyTab: (t: string) => void;
  activeCourse: AcademyCourse;
  onOpenCourse: (id: string) => void;
  onNavigate: (p: PublicPageView) => void;
  onToast: (msg: string) => void;
}

export function Subpages({
  page,
  site,
  eventFilter,
  onEventFilter,
  cmsEvents,
  activeEvent,
  eventsLoading,
  eventsError,
  onRetryEvents,
  onOpenEvent,
  projectFilter,
  onProjectFilter,
  filteredProjects,
  activeProject,
  projectsLoading,
  projectsError,
  projectsAuthRequired,
  onRetryProjects,
  onGoToDashboard,
  projectReturnPage,
  onBackFromProject,
  onOpenProject,
  submitProjectOpen,
  onToggleSubmitProject,
  projNameInput,
  onProjNameInput,
  projRepoInput,
  onProjRepoInput,
  projDescInput,
  onProjDescInput,
  onSubmitNewProject,
  grantStartup,
  onGrantStartup,
  grantContact,
  onGrantContact,
  grantPitch,
  onGrantPitch,
  onSubmitGrantApp,
  academyTab,
  onAcademyTab,
  activeCourse,
  onOpenCourse,
  onNavigate,
  onToast,
}: SubpagesProps) {
  const eventTags = Array.from(
    new Set(cmsEvents.map((ev) => ev.tag).filter(Boolean)),
  );
  const hasUpcoming = cmsEvents.some(
    (ev) => ev.phase?.toLowerCase() === "upcoming",
  );
  const hasPast = cmsEvents.some((ev) => ev.phase?.toLowerCase() === "past");
  const eventFilters = [
    "All",
    ...eventTags,
    ...(hasUpcoming ? ["Upcoming"] : []),
    ...(hasPast ? ["Past"] : []),
  ];

  const filteredEvents = cmsEvents.filter((ev) => {
    if (eventFilter === "All") return true;
    if (eventFilter === "Upcoming") {
      return ev.phase?.toLowerCase() === "upcoming";
    }
    if (eventFilter === "Past") {
      return ev.phase?.toLowerCase() === "past";
    }
    return ev.tag === eventFilter;
  });

  if (page === "events") {
    return (
      <section className="site-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Events &amp; CampusVerse</span>
            <h1 className="section-title">MST Blockchain Events</h1>
            <p className="section-sub">
              Campus initiatives, academic partnerships, workshops, and
              buildathons across the MST ecosystem.
            </p>
          </div>
        </div>

        {eventFilters.length > 1 && (
          <div className="filter-bar">
            {eventFilters.map((lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => onEventFilter(lbl)}
                className={cn(
                  "filter-pill",
                  eventFilter === lbl && "is-active",
                )}
              >
                {lbl}
              </button>
            ))}
          </div>
        )}

        {eventsLoading ? (
          <div className="glass-panel">
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              Loading events from CMS…
            </p>
          </div>
        ) : eventsError ? (
          <div className="glass-panel" style={{ gap: "12px" }}>
            <h2 style={{ fontSize: "19px", fontWeight: 600, color: "#111111" }}>
              Could not load events
            </h2>
            <p style={{ fontSize: "14px", color: "#B91C1C" }}>{eventsError}</p>
            <button
              type="button"
              onClick={onRetryEvents}
              className="btn-site-ghost"
              style={{ alignSelf: "flex-start" }}
            >
              Retry
            </button>
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="glass-panel">
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              No events found for &ldquo;{eventFilter}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid-3">
            {filteredEvents.map((ev) => {
              const formattedDate = formatEventDate(ev.eventDate);
              const isPast = ev.phase?.toLowerCase() === "past";
              const titleText = ev.subHeading || ev.heading;

              return (
                <div
                  key={ev.id}
                  className="glass-panel glass-panel-hover"
                  onClick={() => onOpenEvent(ev.id)}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onOpenEvent(ev.id);
                  }}
                >
                  {ev.cardImage && (
                    <div
                      style={{
                        width: "100%",
                        aspectRatio: "16 / 10",
                        borderRadius: "14px",
                        overflow: "hidden",
                        background: "#F3F4F6",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={ev.cardImage}
                        alt={titleText}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    {ev.tag ? (
                      <span className="pill-tag pill-tag-blue">{ev.tag}</span>
                    ) : (
                      <span />
                    )}
                    {ev.phase && (
                      <span
                        className={cn(
                          "pill-tag",
                          !isPast && "pill-tag-green",
                        )}
                      >
                        {isPast ? "Past" : ev.phase}
                      </span>
                    )}
                  </div>

                  <div>
                    {ev.subHeading && ev.heading && (
                      <span
                        style={{
                          display: "block",
                          fontFamily: "var(--font-mono)",
                          fontSize: "11px",
                          fontWeight: 600,
                          color: "#0016CB",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          marginBottom: "4px",
                        }}
                      >
                        {ev.heading}
                      </span>
                    )}
                    <h2
                      style={{
                        fontSize: "18px",
                        fontWeight: 700,
                        lineHeight: 1.3,
                        color: "#111111",
                        margin: 0,
                      }}
                    >
                      {titleText}
                    </h2>
                  </div>

                  {ev.description && (
                    <p
                      style={{
                        fontSize: "13.5px",
                        lineHeight: 1.5,
                        color: "#4B5563",
                        margin: 0,
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {ev.description}
                    </p>
                  )}

                  <div
                    style={{
                      marginTop: "auto",
                      paddingTop: "10px",
                      borderTop: "1px solid #F1F5F9",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      fontSize: "12px",
                      color: "#6B7280",
                    }}
                  >
                    <span>
                      {[formattedDate, ev.venue].filter(Boolean).join(" · ")}
                    </span>
                    <span style={{ color: "#0016CB", fontWeight: 600 }}>
                      Open →
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  if (page === "event-detail") {
    if (!activeEvent) {
      return (
        <section className="site-section">
          <button
            type="button"
            onClick={() => onNavigate("events")}
            className="btn-site-ghost"
            style={{ marginBottom: "24px" }}
          >
            ← All Events
          </button>
          <div className="glass-panel">
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              {eventsLoading
                ? "Loading event details…"
                : "Select an event from the Events page."}
            </p>
          </div>
        </section>
      );
    }

    const formattedDate = formatEventDate(activeEvent.eventDate);
    const isPast = activeEvent.phase?.toLowerCase() === "past";
    const actionHref = activeEvent.ctaLink || activeEvent.bookingLink;
    const actionLabel = activeEvent.ctaLabel || "Register / Learn More ↗";
    const galleryImages = Array.isArray(activeEvent.media)
      ? activeEvent.media.filter((m) => m?.url)
      : [];

    return (
      <section className="site-section">
        <button
          type="button"
          onClick={() => onNavigate("events")}
          className="btn-site-ghost"
          style={{ marginBottom: "24px" }}
        >
          ← All Events
        </button>

        <div
          className="glass-panel"
          style={{ gap: "16px", marginBottom: "24px" }}
        >
          <div
            className="flex-between"
            style={{ flexWrap: "wrap", gap: "10px" }}
          >
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {activeEvent.tag && (
                <span className="pill-tag pill-tag-blue">
                  {activeEvent.tag}
                </span>
              )}
              {activeEvent.phase && (
                <span
                  className={cn("pill-tag", !isPast && "pill-tag-green")}
                >
                  {isPast ? "Past Event" : activeEvent.phase}
                </span>
              )}
            </div>
            {(formattedDate || activeEvent.venue) && (
              <span style={{ fontSize: "13px", color: "#4B5563" }}>
                {[formattedDate, activeEvent.venue]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            )}
          </div>

          <div>
            {activeEvent.heading && activeEvent.subHeading && (
              <span
                style={{
                  display: "block",
                  fontFamily: "var(--font-mono)",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#0016CB",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  marginBottom: "6px",
                }}
              >
                {activeEvent.heading}
              </span>
            )}
            <h1 className="section-title" style={{ marginBottom: "8px" }}>
              {activeEvent.subHeading || activeEvent.heading}
            </h1>
            {activeEvent.description && (
              <p className="section-sub" style={{ marginTop: 0 }}>
                {activeEvent.description}
              </p>
            )}
          </div>

          {actionHref && (
            <div>
              <a
                href={actionHref}
                target="_blank"
                rel="noreferrer"
                className="btn-site-primary"
              >
                {actionLabel}
              </a>
            </div>
          )}
        </div>

        {Array.isArray(activeEvent.keyTopics) &&
          activeEvent.keyTopics.length > 0 && (
            <div className="grid-2" style={{ marginBottom: "24px" }}>
              {activeEvent.keyTopics.map((topic, idx) => (
                <div
                  key={`${topic.heading}-${idx}`}
                  className="glass-panel"
                  style={{ gap: "8px" }}
                >
                  <span className="section-kicker">{topic.heading}</span>
                  <p
                    style={{
                      fontSize: "14px",
                      lineHeight: 1.6,
                      color: "#374151",
                      margin: 0,
                    }}
                  >
                    {topic.description}
                  </p>
                </div>
              ))}
            </div>
          )}

        {galleryImages.length > 0 && (
          <div className="glass-panel" style={{ gap: "14px" }}>
            <span className="section-kicker">Event Highlights</span>
            <div className="grid-3">
              {galleryImages.map((item, idx) => (
                <div
                  key={`${item.url}-${idx}`}
                  style={{
                    width: "100%",
                    aspectRatio: "16 / 10",
                    borderRadius: "14px",
                    overflow: "hidden",
                    background: "#F3F4F6",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={`${activeEvent.heading} highlight ${idx + 1}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (page === "showcase") {
    return (
      <section className="site-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Projects Directory</span>
            <h1 className="section-title">
              See what&apos;s being built on MST
            </h1>
            <p className="section-sub">
              Verified startups and hackathon winners progressing through the
              Seven Oceans.
            </p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={onToggleSubmitProject}
              className="btn-site-primary"
            >
              + Submit Project
            </button>
          </div>
        </div>

        {submitProjectOpen && (
          <div className="glass-panel" style={{ marginBottom: "24px" }}>
            <div className="flex-between">
              <h3 style={{ fontSize: "18px", fontWeight: 600 }}>
                Submit a Project to Showcase
              </h3>
              <button
                type="button"
                onClick={onToggleSubmitProject}
                className="btn-site-ghost"
              >
                Close
              </button>
            </div>
            <div className="grid-2">
              <input
                value={projNameInput}
                onChange={(e) => onProjNameInput(e.target.value)}
                placeholder="Project Name"
                className="site-input"
              />
              <input
                value={projRepoInput}
                onChange={(e) => onProjRepoInput(e.target.value)}
                placeholder="GitHub / Demo URL"
                className="site-input"
              />
            </div>
            <textarea
              value={projDescInput}
              onChange={(e) => onProjDescInput(e.target.value)}
              placeholder="One-line problem & solution on MST Chain..."
              className="site-textarea"
            />
            <button
              type="button"
              onClick={onSubmitNewProject}
              className="btn-site-primary"
              style={{ alignSelf: "flex-start", height: "40px" }}
            >
              Submit for Review →
            </button>
          </div>
        )}

        <div className="filter-bar">
          {["All", "Testnet", "Certified", "In Progress"].map((lbl) => (
            <button
              key={lbl}
              type="button"
              onClick={() => onProjectFilter(lbl)}
              className={cn(
                "filter-pill",
                projectFilter === lbl && "is-active",
              )}
            >
              {lbl}
            </button>
          ))}
        </div>

        {projectsLoading ? (
          <div className="glass-panel">
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              Loading projects from MST database…
            </p>
          </div>
        ) : projectsAuthRequired ? (
          <div className="glass-panel" style={{ gap: "12px" }}>
            <h2 style={{ fontSize: "19px", fontWeight: 600, color: "#111111" }}>
              Sign in to view the Projects Directory
            </h2>
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              The live Projects Directory requires an authenticated MST Builder
              session. Sign in on the Builder Dashboard and return here to
              browse all projects from the database.
            </p>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button
                type="button"
                onClick={onGoToDashboard}
                className="btn-site-primary"
              >
                Sign In on Builder Dashboard →
              </button>
              <button
                type="button"
                onClick={onRetryProjects}
                className="btn-site-ghost"
              >
                Retry
              </button>
            </div>
          </div>
        ) : projectsError ? (
          <div className="glass-panel" style={{ gap: "12px" }}>
            <h2 style={{ fontSize: "19px", fontWeight: 600, color: "#111111" }}>
              Could not load Projects Directory
            </h2>
            <p style={{ fontSize: "14px", color: "#B91C1C" }}>
              {projectsError}
            </p>
            <button
              type="button"
              onClick={onRetryProjects}
              className="btn-site-ghost"
              style={{ alignSelf: "flex-start" }}
            >
              Retry
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="glass-panel">
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              No projects found in the database for &ldquo;{projectFilter}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="grid-2">
            {filteredProjects.map((p) => {
              const totalLevels = p.totalLevels || 7;
              const progressPct = Math.max(
                0,
                Math.min(100, Math.round((p.levelsCompleted / totalLevels) * 100)),
              );
              const levelPill = p.currentLevel
                ? `L${p.currentLevel.levelId} · ${p.currentLevel.name}`
                : `${p.levelsCompleted}/${totalLevels} Levels`;

              return (
                <div
                  key={p.id}
                  className="glass-panel glass-panel-hover"
                  onClick={() => onOpenProject(p.id)}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "12px",
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onOpenProject(p.id);
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          flexWrap: "wrap",
                        }}
                      >
                        {p.category && (
                          <span className="pill-tag pill-tag-blue">
                            {p.category}
                          </span>
                        )}
                        {p.certified && (
                          <span className="pill-tag pill-tag-green">
                            Certified
                          </span>
                        )}
                      </div>
                      <span className="pill-tag">{levelPill}</span>
                    </div>

                    <div>
                      <h2
                        style={{
                          fontSize: "20px",
                          fontWeight: 700,
                          color: "#111111",
                          letterSpacing: "-0.015em",
                          margin: 0,
                        }}
                      >
                        {p.projectName}
                      </h2>
                      <div
                        style={{
                          fontSize: "12.5px",
                          color: "#6B7280",
                          marginTop: "3px",
                        }}
                      >
                        {p.founderName}
                        {p.teamName ? ` · Team ${p.teamName}` : ""}
                      </div>
                    </div>

                    {p.projectDescription && (
                      <p
                        style={{
                          fontSize: "13.5px",
                          lineHeight: 1.5,
                          color: "#4B5563",
                          margin: 0,
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {p.projectDescription}
                      </p>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      paddingTop: "10px",
                      borderTop: "1px solid #F1F5F9",
                    }}
                  >
                    <div
                      style={{
                        height: "5px",
                        width: "100%",
                        borderRadius: "999px",
                        background: "#E5E7EB",
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          height: "100%",
                          width: `${progressPct}%`,
                          borderRadius: "999px",
                          background: p.certified ? "#047857" : "#0016CB",
                        }}
                      />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontSize: "12px",
                        color: "#6B7280",
                      }}
                    >
                      <span style={{ fontFamily: "var(--font-mono)" }}>
                        {p.levelsCompleted}/{totalLevels} Levels
                        {p.deployedOnMstTestnet ? " · Testnet Live" : ""}
                      </span>
                      <span style={{ color: "#0016CB", fontWeight: 600 }}>
                        View Details →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    );
  }

  if (page === "project-detail") {
    const backLabel =
      projectReturnPage === "home"
        ? "← Back to Home"
        : "← Back to Projects Directory";

    if (!activeProject) {
      return (
        <section className="site-section">
          <button
            type="button"
            onClick={onBackFromProject}
            className="btn-site-ghost"
            style={{ marginBottom: "24px" }}
          >
            {backLabel}
          </button>
          <div className="glass-panel">
            <p style={{ fontSize: "14px", color: "#4B5563" }}>
              {projectsLoading
                ? "Loading project details from MST database…"
                : "Select a project from the Projects Directory."}
            </p>
          </div>
        </section>
      );
    }

    const totalLevels = activeProject.totalLevels || 7;
    const progressPct = Math.max(
      0,
      Math.min(
        100,
        Math.round((activeProject.levelsCompleted / totalLevels) * 100),
      ),
    );
    const detailLevelLabel = activeProject.currentLevel
      ? `L${activeProject.currentLevel.levelId} · ${activeProject.currentLevel.name} (${activeProject.currentLevel.status})`
      : `${activeProject.levelsCompleted}/${totalLevels} Levels`;

    const hasLinks = Boolean(
      activeProject.liveApplicationUrl ||
        activeProject.githubRepoUrl ||
        activeProject.demoVideoUrl,
    );

    return (
      <section className="site-section">
        <button
          type="button"
          onClick={onBackFromProject}
          className="btn-site-ghost"
          style={{ marginBottom: "24px" }}
        >
          {backLabel}
        </button>

        <div className="glass-panel" style={{ marginBottom: "20px", gap: "16px" }}>
          <div className="flex-between" style={{ flexWrap: "wrap", gap: "10px" }}>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {activeProject.category && (
                <span className="pill-tag pill-tag-blue">
                  {activeProject.category}
                </span>
              )}
              <span className="pill-tag">{detailLevelLabel}</span>
              {activeProject.certified && (
                <span className="pill-tag pill-tag-green">
                  Certified MST Startup
                </span>
              )}
              {activeProject.deployedOnMstTestnet && (
                <span className="pill-tag pill-tag-green">
                  MST Testnet Live
                </span>
              )}
            </div>
            <span style={{ fontSize: "13px", color: "#4B5563" }}>
              Founder: <strong style={{ color: "#111111" }}>{activeProject.founderName}</strong>
              {activeProject.teamName
                ? ` · Team ${activeProject.teamName}`
                : ""}
              {activeProject.teamLeaderName &&
              activeProject.teamLeaderName !== activeProject.founderName
                ? ` · Lead: ${activeProject.teamLeaderName}`
                : ""}
            </span>
          </div>

          <div>
            <h1 className="section-title" style={{ marginBottom: "6px" }}>
              {activeProject.projectName}
            </h1>
            {activeProject.projectDescription && (
              <p className="section-sub" style={{ marginTop: 0 }}>
                {activeProject.projectDescription}
              </p>
            )}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "12px",
            }}
          >
            <div
              style={{
                padding: "14px 16px",
                borderRadius: "14px",
                background: "#F8FAFC",
                border: "1px solid #E5E7EB",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: "#111111",
                }}
              >
                {activeProject.levelsCompleted}/{totalLevels}
              </div>
              <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px" }}>
                Levels Completed ({progressPct}%)
              </div>
            </div>

            {activeProject.currentLevel && (
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: "14px",
                  background: "#F8FAFC",
                  border: "1px solid #E5E7EB",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#0016CB",
                  }}
                >
                  Level {activeProject.currentLevel.levelId}
                </div>
                <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px" }}>
                  {activeProject.currentLevel.name} ·{" "}
                  {activeProject.currentLevel.status}
                </div>
              </div>
            )}

            <div
              style={{
                padding: "14px 16px",
                borderRadius: "14px",
                background: "#F8FAFC",
                border: "1px solid #E5E7EB",
              }}
            >
              <div
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "20px",
                  fontWeight: 700,
                  color: activeProject.deployedOnMstTestnet
                    ? "#047857"
                    : "#111111",
                }}
              >
                {activeProject.deployedOnMstTestnet ? "Deployed" : "Pending"}
              </div>
              <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px" }}>
                MST Testnet Status
              </div>
            </div>

            {activeProject.badges.length > 0 && (
              <div
                style={{
                  padding: "14px 16px",
                  borderRadius: "14px",
                  background: "#F8FAFC",
                  border: "1px solid #E5E7EB",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "20px",
                    fontWeight: 700,
                    color: "#111111",
                  }}
                >
                  {activeProject.badges.length}
                </div>
                <div style={{ fontSize: "12px", color: "#6B7280", marginTop: "2px" }}>
                  Program Badges Earned
                </div>
              </div>
            )}
          </div>
        </div>

        {(activeProject.mstUsage ||
          activeProject.mstTestnetContractAddress ||
          hasLinks ||
          activeProject.badges.length > 0) && (
          <div className="glass-panel" style={{ gap: "14px" }}>
            <span className="section-kicker">Project Details &amp; Links</span>

            {activeProject.mstUsage && (
              <p style={{ fontSize: "14px", color: "#374151", margin: 0 }}>
                <strong style={{ color: "#111111" }}>MST Chain Usage:</strong>{" "}
                {activeProject.mstUsage}
              </p>
            )}

            {activeProject.mstTestnetContractAddress && (
              <p
                style={{
                  fontSize: "13.5px",
                  color: "#374151",
                  margin: 0,
                  wordBreak: "break-all",
                }}
              >
                <strong style={{ color: "#111111" }}>Testnet Contract:</strong>{" "}
                <span style={{ fontFamily: "var(--font-mono)", color: "#0016CB" }}>
                  {activeProject.mstTestnetContractAddress}
                </span>
              </p>
            )}

            {activeProject.badges.length > 0 && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                <strong style={{ fontSize: "13.5px", color: "#111111" }}>
                  Badges:
                </strong>
                {activeProject.badges.map((badge) => (
                  <span key={badge} className="pill-tag pill-tag-green">
                    {badge}
                  </span>
                ))}
              </div>
            )}

            {hasLinks && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  paddingTop: "4px",
                }}
              >
                {activeProject.liveApplicationUrl && (
                  <a
                    href={activeProject.liveApplicationUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-site-primary"
                  >
                    Live Application ↗
                  </a>
                )}
                {activeProject.githubRepoUrl && (
                  <a
                    href={activeProject.githubRepoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-site-ghost"
                  >
                    GitHub Repository ↗
                  </a>
                )}
                {activeProject.demoVideoUrl && (
                  <a
                    href={activeProject.demoVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-site-ghost"
                  >
                    Demo Video ↗
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    );
  }

  if (page === "leaderboard") {
    return (
      <section className="site-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Composite Rankings</span>
            <h1 className="section-title">
              Recognition for those who keep building
            </h1>
            <p className="section-sub">
              Scored across Execution (30%), Quality (25%), Traction (20%), GTM
              (15%), and Ecosystem Contribution (10%).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("showcase")}
            className="btn-site-ghost"
          >
            ← Projects
          </button>
        </div>
        <div className="glass-panel" style={{ padding: 0, overflow: "hidden" }}>
          {site.leaderboard.map((lb) => (
            <div
              key={lb.rank}
              style={{
                display: "grid",
                gridTemplateColumns: "44px 1.4fr 1fr 1fr auto",
                gap: "16px",
                alignItems: "center",
                padding: "16px 24px",
                borderBottom: "1px solid rgba(255,255,255,.08)",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "15px",
                  color: "#7FA8FF",
                }}
              >
                #0{lb.rank}
              </span>
              <div>
                <div style={{ fontSize: "15px", fontWeight: 600 }}>
                  {lb.project}
                </div>
                <div
                  style={{ fontSize: "12px", color: "rgba(255,255,255,.58)" }}
                >
                  {lb.builder} · {lb.ocean}
                </div>
              </div>
              <div
                style={{ fontSize: "12.5px", color: "rgba(255,255,255,.72)" }}
              >
                Exec {lb.execution} · GTM {lb.gtm}
              </div>
              <span className="pill-tag pill-tag-green">{lb.badge}</span>
              <span
                style={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "16px",
                  fontWeight: 600,
                }}
              >
                {lb.score}/100
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (page === "grants") {
    return (
      <section className="site-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">ChainBuilders Grants</span>
            <h1 className="section-title">Funding is earned through progress</h1>
            <p className="section-sub">
              Initial support backs entry validation; subsequent tranches unlock
              strictly on verified milestones, traction, and weekly GTM.
            </p>
          </div>
        </div>

        <div className="grid-3" style={{ marginBottom: "24px" }}>
          {site.grantTracks.map((gt) => (
            <div key={gt.id} className="glass-panel">
              <div className="flex-between">
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    fontSize: "15px",
                    fontWeight: 600,
                    color: "#7FA8FF",
                  }}
                >
                  {gt.name}
                </span>
                <span className="pill-tag pill-tag-green">{gt.range}</span>
              </div>
              <span
                style={{ fontSize: "12px", color: "rgba(255,255,255,.58)" }}
              >
                {gt.levels}
              </span>
              <p
                style={{ fontSize: "13.5px", color: "rgba(255,255,255,.78)" }}
              >
                {gt.summary}
              </p>
              <span
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,.55)",
                  marginTop: "auto",
                }}
              >
                Criteria: {gt.criteria}
              </span>
            </div>
          ))}
        </div>

        <div className="grid-2">
          <div className="glass-panel">
            <span className="section-kicker">5-Layer Reward Stack</span>
            {site.rewardLayers.map((rl) => (
              <div
                key={rl.layer}
                style={{
                  display: "flex",
                  gap: "12px",
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(255,255,255,.08)",
                }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-mono)",
                    color: "#7FA8FF",
                    fontSize: "12px",
                  }}
                >
                  {rl.layer}
                </span>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: 600 }}>
                    {rl.name}
                  </div>
                  <div
                    style={{
                      fontSize: "12.5px",
                      color: "rgba(255,255,255,.68)",
                    }}
                  >
                    {rl.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="glass-panel">
            <span className="section-kicker">Apply for ChainBuilders Grant</span>
            <h3 style={{ fontSize: "20px", fontWeight: 600 }}>
              Submit your startup to Level 01 · Genesis
            </h3>
            <input
              value={grantStartup}
              onChange={(e) => onGrantStartup(e.target.value)}
              placeholder="Startup Name"
              className="site-input"
            />
            <input
              value={grantContact}
              onChange={(e) => onGrantContact(e.target.value)}
              placeholder="Founder Email / Wallet Address"
              className="site-input"
            />
            <textarea
              value={grantPitch}
              onChange={(e) => onGrantPitch(e.target.value)}
              placeholder="Problem statement, target users, and why MST Chain..."
              className="site-textarea"
            />
            <button
              type="button"
              onClick={onSubmitGrantApp}
              className="btn-site-primary"
              style={{ height: "42px" }}
            >
              Submit Application →
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (page === "academy") {
    return (
      <section className="site-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">MasterStroke Academy+</span>
            <h1 className="section-title">Learn. Build. Get mentored.</h1>
            <p className="section-sub">
              Courses, 1:1 mentor office hours, 2-month ecosystem internships,
              and developer starter kits.
            </p>
          </div>
        </div>

        <div className="filter-bar">
          {["Courses", "1:1 Mentorship", "2-Mo Internship", "Resources"].map(
            (lbl) => (
              <button
                key={lbl}
                type="button"
                onClick={() => onAcademyTab(lbl)}
                className={cn(
                  "filter-pill",
                  academyTab === lbl && "is-active",
                )}
              >
                {lbl}
              </button>
            ),
          )}
        </div>

        {academyTab === "Courses" && (
          <div className="grid-2">
            {site.academyCourses.map((c) => (
              <div
                key={c.id}
                className="glass-panel glass-panel-hover"
                onClick={() => onOpenCourse(c.id)}
                style={{ cursor: "pointer" }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onOpenCourse(c.id);
                }}
              >
                <div className="flex-between">
                  <span className="pill-tag pill-tag-blue">{c.level}</span>
                  <span
                    style={{ fontSize: "12px", color: "rgba(255,255,255,.58)" }}
                  >
                    {c.duration}
                  </span>
                </div>
                <h3 style={{ fontSize: "19px", fontWeight: 600 }}>{c.title}</h3>
                <p
                  style={{
                    fontSize: "13.5px",
                    color: "rgba(255,255,255,.72)",
                  }}
                >
                  {c.summary}
                </p>
                <span
                  style={{
                    fontSize: "12.5px",
                    color: "#7FA8FF",
                    fontWeight: 500,
                  }}
                >
                  View Syllabus →
                </span>
              </div>
            ))}
          </div>
        )}

        {academyTab === "1:1 Mentorship" && (
          <div className="grid-2">
            {site.mentors.map((m) => (
              <div key={m.name} className="glass-panel">
                <h3 style={{ fontSize: "18px", fontWeight: 600 }}>{m.name}</h3>
                <span style={{ fontSize: "13px", color: "#7FA8FF" }}>
                  {m.role}
                </span>
                <p style={{ fontSize: "13px", color: "rgba(255,255,255,.68)" }}>
                  Focus: {m.focus}
                </p>
                <button
                  type="button"
                  onClick={() => onToast("1:1 mentor session request sent.")}
                  className="btn-site-ghost"
                  style={{ alignSelf: "flex-start" }}
                >
                  Request 1:1 Session
                </button>
              </div>
            ))}
          </div>
        )}

        {academyTab === "2-Mo Internship" && (
          <div className="glass-panel">
            <span className="pill-tag pill-tag-green">
              2-Month Hands-On Program
            </span>
            <h3 style={{ fontSize: "21px", fontWeight: 600 }}>
              MST Ecosystem Internship
            </h3>
            <p style={{ fontSize: "14px", color: "rgba(255,255,255,.74)" }}>
              Work alongside MST core engineers and active startups across 7
              specialized tracks with weekly mentorship and an on-chain
              certificate.
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                margin: "6px 0",
              }}
            >
              {site.internshipTracks.map((it) => (
                <span key={it} className="pill-tag">
                  {it}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                onToast("2-Month Internship application opened.")
              }
              className="btn-site-primary"
              style={{ alignSelf: "flex-start", height: "40px" }}
            >
              Apply for Internship →
            </button>
          </div>
        )}

        {academyTab === "Resources" && (
          <div className="grid-2">
            {site.resources.map((res) => (
              <div key={res.title} className="glass-panel">
                <span className="pill-tag">{res.tag}</span>
                <h3 style={{ fontSize: "18px", fontWeight: 600 }}>
                  {res.title}
                </h3>
                <button
                  type="button"
                  onClick={() => onToast("Resource kit opened.")}
                  className="btn-site-ghost"
                  style={{ alignSelf: "flex-start" }}
                >
                  Open Resource →
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  }

  if (page === "course-detail") {
    return (
      <section className="site-section">
        <button
          type="button"
          onClick={() => onNavigate("academy")}
          className="btn-site-ghost"
          style={{ marginBottom: "24px" }}
        >
          ← Back to Academy+
        </button>
        <div className="glass-panel" style={{ gap: "16px" }}>
          <div className="flex-between">
            <span className="pill-tag pill-tag-blue">{activeCourse.level}</span>
            <span
              style={{ fontSize: "13px", color: "rgba(255,255,255,.65)" }}
            >
              {activeCourse.duration}
            </span>
          </div>
          <h1 className="section-title">{activeCourse.title}</h1>
          <p className="section-sub" style={{ marginTop: 0 }}>
            {activeCourse.summary}
          </p>
          <span className="section-kicker" style={{ marginTop: "8px" }}>
            Course Modules
          </span>
          {activeCourse.modules.map((mod) => (
            <div
              key={mod}
              style={{
                padding: "12px 14px",
                borderRadius: "12px",
                background: "rgba(255,255,255,.04)",
                border: "1px solid rgba(255,255,255,.10)",
                fontSize: "14px",
              }}
            >
              • {mod}
            </div>
          ))}
          <button
            type="button"
            onClick={() => onToast(`Started ${activeCourse.title}.`)}
            className="btn-site-primary"
            style={{
              alignSelf: "flex-start",
              height: "42px",
              marginTop: "6px",
            }}
          >
            Start Module &amp; Mint Progress →
          </button>
        </div>
      </section>
    );
  }

  return null;
}

