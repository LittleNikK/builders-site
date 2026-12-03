"use client";

import type {
  AcademyCourse,
  CmsEvent,
  DirectoryProject,
  MstSiteData,
  PublicPageView,
} from "@/features/site/types";
import { toCollegeEvents } from "@/features/events/events";
import { cn } from "@/lib/cn";
import { EventDetail, EventList } from "./CollegeEvents";
import { ProjectDetail, ProjectList } from "./ProjectsDirectory";

export interface SubpagesProps {
  page: PublicPageView;
  site: MstSiteData;
  eventFilter: string;
  onEventFilter: (f: string) => void;
  cmsEvents: CmsEvent[];
  eventSlug: string;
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
  eventSlug,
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
  const collegeEvents = toCollegeEvents(cmsEvents);

  if (page === "events" || page === "event-detail") {
    const event =
      page === "event-detail"
        ? collegeEvents.find((e) => e.slug === eventSlug)
        : undefined;
    return event ? (
      <EventDetail
        key={event.slug}
        event={event}
        onBack={() => onNavigate("events")}
      />
    ) : (
      <EventList
        events={collegeEvents}
        loading={eventsLoading}
        error={eventsError}
        onRetry={onRetryEvents}
        filter={eventFilter}
        onFilter={onEventFilter}
        onOpen={onOpenEvent}
      />
    );
  }

  if (page === "showcase") {
    return (
      <ProjectList
        projects={filteredProjects}
        filter={projectFilter}
        onFilter={onProjectFilter}
        onOpen={onOpenProject}
        loading={projectsLoading}
        error={projectsError}
        authRequired={projectsAuthRequired}
        onRetry={onRetryProjects}
        onSignIn={onGoToDashboard}
        action={
          <button
            type="button"
            onClick={onToggleSubmitProject}
            aria-expanded={submitProjectOpen}
            className="btn-uc-dark"
          >
            {submitProjectOpen ? "Close" : "Edit my project"}
          </button>
        }
      >
        {submitProjectOpen && (
          <form
            className="pr-form"
            onSubmit={(e) => {
              e.preventDefault();
              onSubmitNewProject();
            }}
          >
            <p>This updates the project registered to your account.</p>
            <input
              value={projNameInput}
              onChange={(e) => onProjNameInput(e.target.value)}
              placeholder="Project Name"
              aria-label="Project name"
              className="site-input"
            />
            <textarea
              value={projDescInput}
              onChange={(e) => onProjDescInput(e.target.value)}
              placeholder="One-line problem & solution on MST Chain..."
              aria-label="Project description"
              className="site-textarea"
            />
            <button type="submit" className="btn-uc-dark">
              Save project
            </button>
          </form>
        )}
      </ProjectList>
    );
  }

  if (page === "project-detail") {
    return (
      <ProjectDetail
        project={activeProject}
        loading={projectsLoading}
        backLabel={
          projectReturnPage === "home"
            ? "← Back to Home"
            : "← Back to Projects Directory"
        }
        onBack={onBackFromProject}
      />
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

