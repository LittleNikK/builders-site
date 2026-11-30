"use client";

import type {
  AcademyCourse,
  MstSiteData,
  PublicPageView,
  SiteEvent,
  SiteProject,
} from "@/features/site/types";
import { cn } from "@/lib/cn";

export interface SubpagesProps {
  page: PublicPageView;
  site: MstSiteData;
  eventFilter: string;
  onEventFilter: (f: string) => void;
  activeEvent: SiteEvent;
  onOpenEvent: (id: string) => void;
  regName: string;
  onRegName: (v: string) => void;
  regEmail: string;
  onRegEmail: (v: string) => void;
  onSubmitEventReg: () => void;
  projectFilter: string;
  onProjectFilter: (f: string) => void;
  filteredProjects: SiteProject[];
  activeProject: SiteProject;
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
  activeEvent,
  onOpenEvent,
  regName,
  onRegName,
  regEmail,
  onRegEmail,
  onSubmitEventReg,
  projectFilter,
  onProjectFilter,
  filteredProjects,
  activeProject,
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
  const filteredEvents = site.events.filter((ev) => {
    if (eventFilter === "All") return true;
    if (eventFilter === "Open")
      return ev.status === "Open" || ev.status === "Live";
    if (eventFilter === "Past") return ev.status === "Past";
    return ev.type === eventFilter;
  });

  if (page === "events") {
    return (
      <section className="site-section">
        <div className="section-head">
          <div>
            <span className="section-kicker">Events &amp; Buildathons</span>
            <h1 className="section-title">Find your next build</h1>
            <p className="section-sub">
              Hackathons, 48-hour buildathons, CampusVerse workshops, and global
              summits on MST Chain.
            </p>
          </div>
        </div>
        <div className="filter-bar">
          {["All", "Buildathon", "Campus", "Summit", "Open", "Past"].map(
            (lbl) => (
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
            ),
          )}
        </div>
        <div className="grid-3">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="glass-panel glass-panel-hover"
              onClick={() => onOpenEvent(ev.id)}
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") onOpenEvent(ev.id);
              }}
            >
              <div className="flex-between">
                <span className="pill-tag pill-tag-blue">
                  {ev.type} · {ev.format}
                </span>
                <span className="pill-tag">{ev.badge}</span>
              </div>
              <h2 style={{ fontSize: "19px", fontWeight: 600 }}>{ev.title}</h2>
              <p
                style={{
                  fontSize: "13.5px",
                  lineHeight: 1.5,
                  color: "rgba(255,255,255,.72)",
                }}
              >
                {ev.summary}
              </p>
              <span
                style={{ fontSize: "12px", color: "rgba(255,255,255,.58)" }}
              >
                {ev.date} · {ev.location}
              </span>
              <div
                style={{
                  marginTop: "auto",
                  paddingTop: "12px",
                  borderTop: "1px solid rgba(255,255,255,.08)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <span style={{ fontSize: "12px", color: "#6EE7B7" }}>
                  {ev.prizePool}
                </span>
                <span style={{ fontSize: "12.5px", fontWeight: 600 }}>
                  Open →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (page === "event-detail") {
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
          style={{ gap: "18px", marginBottom: "24px" }}
        >
          <div className="flex-between" style={{ flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              <span className="pill-tag pill-tag-blue">{activeEvent.type}</span>
              <span className="pill-tag pill-tag-green">
                {activeEvent.badge}
              </span>
            </div>
            <span
              style={{ fontSize: "13px", color: "#6EE7B7", fontWeight: 600 }}
            >
              {activeEvent.prizePool}
            </span>
          </div>
          <h1 className="section-title">{activeEvent.title}</h1>
          <p className="section-sub" style={{ marginTop: 0 }}>
            {activeEvent.summary}
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "18px",
              fontSize: "13px",
              color: "rgba(255,255,255,.7)",
            }}
          >
            <span>Date: {activeEvent.date}</span>
            <span>Location: {activeEvent.location}</span>
          </div>
        </div>

        <div className="grid-2">
          <div className="glass-panel">
            <span className="section-kicker">Tracks &amp; Schedule</span>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              {activeEvent.tracks.map((tr) => (
                <span key={tr} className="pill-tag">
                  {tr}
                </span>
              ))}
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginTop: "8px",
              }}
            >
              {activeEvent.schedule.map((sc) => (
                <div
                  key={sc.time + sc.item}
                  style={{
                    padding: "10px 0",
                    borderBottom: "1px solid rgba(255,255,255,.08)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "11px",
                      color: "#7FA8FF",
                    }}
                  >
                    {sc.time}
                  </div>
                  <div
                    style={{
                      fontSize: "13.5px",
                      color: "rgba(255,255,255,.86)",
                    }}
                  >
                    {sc.item}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel">
            <span className="section-kicker">
              Register for {activeEvent.title}
            </span>
            <h3 style={{ fontSize: "19px", fontWeight: 600 }}>
              Reserve your builder spot
            </h3>
            <input
              value={regName}
              onChange={(e) => onRegName(e.target.value)}
              placeholder="Builder or Team Name"
              className="site-input"
            />
            <input
              value={regEmail}
              onChange={(e) => onRegEmail(e.target.value)}
              placeholder="Email or Telegram handle"
              className="site-input"
            />
            <button
              type="button"
              onClick={onSubmitEventReg}
              className="btn-site-primary"
              style={{ height: "42px", marginTop: "4px" }}
            >
              Confirm Registration →
            </button>
            <div
              style={{
                marginTop: "10px",
                fontSize: "12px",
                color: "rgba(255,255,255,.58)",
              }}
            >
              Sponsors: {activeEvent.sponsors.join(" · ")} · Judges:{" "}
              {activeEvent.judges.join(" · ")}
            </div>
          </div>
        </div>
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
              onClick={() => onNavigate("leaderboard")}
              className="btn-site-ghost"
            >
              Leaderboard
            </button>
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
          {["All", "Mainnet", "Testnet", "Winners"].map((lbl) => (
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

        <div className="grid-2">
          {filteredProjects.map((p) => (
            <div
              key={p.id}
              className="glass-panel glass-panel-hover"
              onClick={() => onOpenProject(p.id)}
              style={{ cursor: "pointer" }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") onOpenProject(p.id);
              }}
            >
              <div className="flex-between">
                <span className="pill-tag pill-tag-green">{p.badge}</span>
                <span className="pill-tag">{p.oceanLabel}</span>
              </div>
              <h2 style={{ fontSize: "21px", fontWeight: 600 }}>{p.name}</h2>
              <p style={{ fontSize: "14px", color: "rgba(255,255,255,.74)" }}>
                {p.tagline}
              </p>
              <div
                style={{
                  display: "flex",
                  gap: "18px",
                  fontSize: "12.5px",
                  color: "rgba(255,255,255,.6)",
                  marginTop: "4px",
                }}
              >
                <span>
                  Released:{" "}
                  <strong style={{ color: "#FFFFFF" }}>
                    {p.grantReleased}
                  </strong>
                </span>
                <span>
                  Transactions:{" "}
                  <strong style={{ color: "#FFFFFF" }}>{p.txCount}</strong>
                </span>
                <span>
                  Wallets:{" "}
                  <strong style={{ color: "#FFFFFF" }}>{p.wallets}</strong>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (page === "project-detail") {
    return (
      <section className="site-section">
        <button
          type="button"
          onClick={() => onNavigate("showcase")}
          className="btn-site-ghost"
          style={{ marginBottom: "24px" }}
        >
          ← Back to Showcase
        </button>
        <div className="glass-panel" style={{ marginBottom: "20px" }}>
          <div className="flex-between" style={{ flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: "8px" }}>
              <span className="pill-tag pill-tag-green">
                {activeProject.badge}
              </span>
              <span className="pill-tag pill-tag-blue">
                {activeProject.oceanLabel}
              </span>
            </div>
            <span style={{ fontSize: "12.5px", color: "rgba(255,255,255,.6)" }}>
              {activeProject.category} · Updated {activeProject.lastUpdate}
            </span>
          </div>
          <h1 className="section-title">{activeProject.name}</h1>
          <p className="section-sub" style={{ marginTop: 0 }}>
            {activeProject.tagline}
          </p>
          <div
            className="stats-strip"
            style={{ margin: "8px 0 0", maxWidth: "100%" }}
          >
            <div className="stat-cell">
              <span className="stat-val" style={{ fontSize: "22px" }}>
                {activeProject.grantReleased}
              </span>
              <span className="stat-lbl">
                Released of {activeProject.grantApproved}
              </span>
            </div>
            <div className="stat-cell">
              <span className="stat-val" style={{ fontSize: "22px" }}>
                {activeProject.txCount}
              </span>
              <span className="stat-lbl">Verified Transactions</span>
            </div>
            <div className="stat-cell">
              <span className="stat-val" style={{ fontSize: "22px" }}>
                {activeProject.wallets}
              </span>
              <span className="stat-lbl">Unique Wallets</span>
            </div>
            <div className="stat-cell">
              <span className="stat-val" style={{ fontSize: "22px" }}>
                {activeProject.gtmFollowers}
              </span>
              <span className="stat-lbl">GTM Reach</span>
            </div>
          </div>
        </div>

        <div className="grid-2">
          <div className="glass-panel">
            <span className="section-kicker">Startup Overview</span>
            <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,.8)" }}>
              <strong style={{ color: "#FFFFFF" }}>Problem:</strong>{" "}
              {activeProject.problem}
            </p>
            <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,.8)" }}>
              <strong style={{ color: "#FFFFFF" }}>Solution:</strong>{" "}
              {activeProject.solution}
            </p>
            <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,.8)" }}>
              <strong style={{ color: "#FFFFFF" }}>Why MST Chain:</strong>{" "}
              {activeProject.whyMst}
            </p>
            <span className="section-kicker" style={{ marginTop: "8px" }}>
              Build Log
            </span>
            {activeProject.buildLog.map((bl) => (
              <div
                key={bl.week}
                style={{
                  padding: "8px 0",
                  borderBottom: "1px solid rgba(255,255,255,.08)",
                  fontSize: "13px",
                }}
              >
                <span
                  style={{ fontFamily: "var(--font-mono)", color: "#7FA8FF" }}
                >
                  {bl.week}
                </span>{" "}
                · {bl.text}
              </div>
            ))}
          </div>

          <div className="glass-panel">
            <span className="section-kicker">Milestone Grant Ledger</span>
            {activeProject.grants.map((gr) => (
              <div
                key={gr.milestone}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(255,255,255,.08)",
                }}
              >
                <div>
                  <div style={{ fontSize: "13.5px", fontWeight: 500 }}>
                    {gr.milestone}
                  </div>
                  <div
                    style={{ fontSize: "12px", color: "rgba(255,255,255,.58)" }}
                  >
                    {gr.amount}
                  </div>
                </div>
                <span className="pill-tag">{gr.status}</span>
              </div>
            ))}
          </div>
        </div>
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

  return (
    <section className="site-section">
      <div className="section-head">
        <div>
          <span className="section-kicker">About MST Build</span>
          <h1 className="section-title">
            Make blockchain practical. Build open, trusted systems.
          </h1>
          <p className="section-sub">
            MST Chain combines 4,000+ TPS performance and 86,000+ validators
            with a structured accelerator that funds execution, not slide
            decks.
          </p>
        </div>
      </div>
      <div className="grid-2">
        <div className="glass-panel">
          <span className="section-kicker">Ambassador Program</span>
          <h3 style={{ fontSize: "20px", fontWeight: 600 }}>
            Lead campus clubs &amp; local builder meetups
          </h3>
          <p style={{ fontSize: "13.5px", color: "rgba(255,255,255,.72)" }}>
            Represent MST Chain at your university, host CampusVerse workshops,
            and help incoming teams enter Level 01 · Genesis.
          </p>
          <button
            type="button"
            onClick={() => onToast("Campus Ambassador application submitted.")}
            className="btn-site-primary"
            style={{ alignSelf: "flex-start", height: "40px" }}
          >
            Apply as Ambassador →
          </button>
        </div>
        <div className="glass-panel">
          <span className="section-kicker">Sponsors &amp; Partners</span>
          <h3 style={{ fontSize: "20px", fontWeight: 600 }}>
            Ecosystem collaborators
          </h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
            {site.partners.map((pt) => (
              <span
                key={pt}
                className="pill-tag"
                style={{ padding: "7px 14px" }}
              >
                {pt}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate("grants")}
            className="btn-site-ghost"
            style={{ alignSelf: "flex-start", marginTop: "auto" }}
          >
            Partner with MST →
          </button>
        </div>
      </div>
    </section>
  );
}

