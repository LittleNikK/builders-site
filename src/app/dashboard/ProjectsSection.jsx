"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { JoinTeamCard } from "./TeamInviteSection";

export const MAX_PROJECTS = 10;

const levelOf = (p) => {
  const lv = Array.isArray(p.levels) ? p.levels : [];
  const done =
    typeof p.levelsCompleted === "number"
      ? p.levelsCompleted
      : lv.filter((l) => l.status === "done").length;
  const total = p.totalLevels || 7;
  const cur =
    p.currentLevel ||
    lv.find((l) => l.status === "current" || l.status === "pending_review");
  return { done, total, cur };
};
const EMPTY_FORM = { projectName: "", teamName: "", teamMembers: "" };

/**
 * All projects the founder owns or joined (GET /api/me/projects), with a
 * switcher and an "Add project" form (POST /api/project without a project id).
 */
export function ProjectsSection({
  projects,
  activeProjectId,
  loading,
  error,
  onSwitch,
  onCreate,
  onJoined,
  showToast,
}) {
  const [open, setOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  // The 10-startup limit counts only projects you founded.
  const owned = projects.filter((p) => p.role !== "member").length;
  const atLimit = owned >= MAX_PROJECTS;
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.projectName.trim() || !form.teamName.trim()) {
      setFormError("Project name and team name are required.");
      return;
    }
    setSaving(true);
    const err = await onCreate(form);
    setSaving(false);
    if (err) {
      setFormError(err);
      return;
    }
    setForm(EMPTY_FORM);
    setOpen(false);
  };

  return (
    <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="db-eyebrow">Projects</span>
          <p className="text-muted mt-1 text-sm">
            {owned} of {MAX_PROJECTS} startups founded
            {projects.length > owned
              ? ` · member of ${projects.length - owned}`
              : ""}{" "}
            · Switch to work on a project.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onJoined && (
            <button
              type="button"
              className="db-btn"
              onClick={() => setJoinOpen((v) => !v)}
            >
              {joinOpen ? "Hide join" : "Join by code"}
            </button>
          )}
          {!open && (
            <button
              type="button"
              className="db-btn db-btn-primary"
              disabled={atLimit}
              title={
                atLimit
                  ? `You can found up to ${MAX_PROJECTS} startups.`
                  : undefined
              }
              onClick={() => setOpen(true)}
            >
              + New startup
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="db-alert mt-4" role="alert">
          {error}
        </p>
      )}

      {joinOpen && onJoined && (
        <div className="mt-4">
          <JoinTeamCard
            onJoined={async (p) => {
              setJoinOpen(false);
              await onJoined(p);
            }}
            showToast={showToast}
          />
        </div>
      )}

      {open && (
        <form
          onSubmit={submit}
          className="border-border mt-4 grid gap-3 rounded-[12px] border p-4 sm:grid-cols-2"
        >
          <label className="grid gap-1.5 text-sm sm:col-span-2">
            <span className="font-medium">Project name *</span>
            <input
              className="db-input"
              value={form.projectName}
              onChange={set("projectName")}
              maxLength={120}
              autoFocus
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Team name *</span>
            <input
              className="db-input"
              value={form.teamName}
              onChange={set("teamName")}
              maxLength={120}
              placeholder="Team Rocket"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Team members (comma-separated)</span>
            <input
              className="db-input"
              value={form.teamMembers}
              onChange={set("teamMembers")}
              placeholder="Ada Lovelace, Charles Babbage"
            />
          </label>
          {formError && (
            <p className="db-alert sm:col-span-2" role="alert">
              {formError}
            </p>
          )}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button
              type="submit"
              className="db-btn db-btn-primary"
              disabled={saving}
            >
              {saving ? "Creating…" : "Create project"}
            </button>
            <button
              type="button"
              className="db-btn"
              onClick={() => setOpen(false)}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
          <p className="text-muted text-xs sm:col-span-2">
            You&apos;ll be the founder of this startup and Level 1 unlocks right
            away. Projects you joined by code are unaffected.
          </p>
        </form>
      )}

      {loading && projects.length === 0 ? (
        <p className="db-empty">Loading projects…</p>
      ) : projects.length === 0 ? (
        <p className="db-empty">
          No projects yet. Create a startup or join one with a project code.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {projects.map((p) => {
            const active = p.projectId === activeProjectId;
            const { done, total, cur } = levelOf(p);
            return (
              <li
                key={p.projectId}
                className={cn(
                  "flex flex-col gap-2 rounded-[12px] border p-4",
                  active ? "border-primary" : "border-border",
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-primary truncate font-semibold">
                      {p.projectName || "Untitled project"}
                    </p>
                    <p className="text-muted text-xs">
                      {p.teamName ? `${p.teamName} · ` : ""}
                      {p.role === "member" ? "Member" : "Founder"}
                      {p.projectCode ? ` · ${p.projectCode}` : ""}
                    </p>
                  </div>
                  {active && <span className="db-state is-open">Active</span>}
                </div>
                <p className="text-muted text-xs">
                  {done}/{total} levels done
                  {cur?.levelId
                    ? ` · Now: ${cur.name || `Level ${cur.levelId}`}`
                    : ""}
                  {Array.isArray(p.members) && p.members.length
                    ? ` · ${p.members.length} member${p.members.length === 1 ? "" : "s"}`
                    : ""}
                </p>
                {!active && (
                  <button
                    type="button"
                    className="db-btn self-start"
                    onClick={() => onSwitch(p.projectId)}
                  >
                    Switch to this project
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** Compact project picker used above level submissions and in the header. */
export function ProjectPicker({
  projects,
  activeProjectId,
  onSwitch,
  label = "Project",
  disabled,
}) {
  if (projects.length < 2) return null;
  return (
    <label className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted font-medium">{label}</span>
      <select
        className="db-input"
        style={{ width: "auto", minWidth: 200 }}
        value={activeProjectId || ""}
        disabled={disabled}
        onChange={(e) => onSwitch(e.target.value)}
      >
        {projects.map((p) => (
          <option key={p.projectId} value={p.projectId}>
            {p.projectName || "Untitled project"}
            {p.role === "member" ? " (member)" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
