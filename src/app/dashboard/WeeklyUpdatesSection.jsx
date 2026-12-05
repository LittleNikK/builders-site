"use client";

import { useCallback, useEffect, useState } from "react";
import {
  createWeeklyUpdate,
  formatApiDate,
  listWeeklyUpdates,
  updateWeeklyUpdate,
} from "@/config/app";
import { ProjectPicker } from "./ProjectsSection";

const EMPTY = {
  weekStart: "",
  progress: "",
  nextWeekPlan: "",
  blockers: "",
  links: "",
};
const pad = (n) => String(n).padStart(2, "0");
const ymd = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** Monday of the week containing d (local time), as YYYY-MM-DD. */
const mondayOf = (d) => {
  const m = new Date(d);
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return ymd(m);
};
const weekKey = (iso) => (iso ? mondayOf(new Date(iso)) : "");
const parseLinks = (text) =>
  text
    .split(/[\n,]/)
    .map((l) => l.trim())
    .filter(Boolean);

/**
 * Weekly progress updates for the active project (GET/POST/PATCH
 * /api/weekly-updates). Every owner and member reads all of them; each builder
 * posts one per week and can edit only their own.
 */
export function WeeklyUpdatesSection({
  project,
  projects = [],
  activeProjectId,
  onSwitch,
  switching,
}) {
  const [updates, setUpdates] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null); // null = closed, "new" = posting
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const myId = project?.profile?.builderId || project?.builderId || "";
  const today = ymd(new Date());
  const thisWeek = mondayOf(new Date());

  const load = useCallback(async () => {
    try {
      setUpdates(await listWeeklyUpdates());
      setLoadError("");
    } catch (e) {
      setLoadError(
        e instanceof Error ? e.message : "Could not load weekly updates.",
      );
      setUpdates((u) => u ?? []);
    }
  }, []);

  // Reload whenever the active project changes.
  useEffect(() => {
    const t = setTimeout(() => {
      setUpdates(null);
      setEditingId(null);
      void load();
    }, 0);
    return () => clearTimeout(t);
  }, [activeProjectId, load]);

  const mine = (u) => Boolean(myId) && u.author?.builderId === myId;
  const myThisWeek = (updates || []).find(
    (u) => mine(u) && weekKey(u.weekStart) === thisWeek,
  );

  const openNew = () => {
    setForm({ ...EMPTY, weekStart: today });
    setFormError("");
    setEditingId("new");
  };
  const openEdit = (u) => {
    setForm({
      weekStart: weekKey(u.weekStart),
      progress: u.progress || "",
      nextWeekPlan: u.nextWeekPlan || "",
      blockers: u.blockers || "",
      links: (u.links || []).join("\n"),
    });
    setFormError("");
    setEditingId(u.id);
  };
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.progress.trim())
      return setFormError("Tell us what you shipped this week.");
    const links = parseLinks(form.links);
    const bad = links.find((l) => !/^https?:\/\/\S+\.\S+/i.test(l));
    if (bad) return setFormError(`Not a valid link: ${bad}`);
    if (form.weekStart && form.weekStart > today)
      return setFormError("The week can't be in the future.");

    const body = {
      progress: form.progress.trim(),
      nextWeekPlan: form.nextWeekPlan.trim(),
      blockers: form.blockers.trim(),
      links,
    };
    setSaving(true);
    try {
      if (editingId === "new") {
        await createWeeklyUpdate({
          ...body,
          ...(form.weekStart ? { weekStart: form.weekStart } : {}),
        });
      } else {
        await updateWeeklyUpdate(editingId, body);
      }
      setEditingId(null);
      await load();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save the update.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Group by week, newest first (server already sorts; keep that order).
  const weeks = [];
  for (const u of updates || []) {
    const k = weekKey(u.weekStart);
    const last = weeks[weeks.length - 1];
    if (last && last.key === k) last.items.push(u);
    else weeks.push({ key: k, items: [u] });
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="db-title">Weekly Updates</h1>
          <p className="text-muted mt-1.5 text-sm">
            Post one progress update a week for{" "}
            {project?.projectName || "your project"}. Everyone on the team can
            read them, and MST reviews them.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ProjectPicker
            projects={projects}
            activeProjectId={activeProjectId}
            onSwitch={onSwitch}
            disabled={switching || saving}
            label="Project"
          />
          {editingId === null &&
            (myThisWeek ? (
              <button
                type="button"
                className="db-btn"
                onClick={() => openEdit(myThisWeek)}
              >
                Edit this week&apos;s update
              </button>
            ) : (
              <button
                type="button"
                className="db-btn db-btn-primary"
                onClick={openNew}
              >
                + Post this week&apos;s update
              </button>
            ))}
        </div>
      </section>

      {loadError && (
        <p className="db-alert" role="alert">
          {loadError}
        </p>
      )}

      {editingId !== null && (
        <form onSubmit={submit} className="db-card grid gap-4" noValidate>
          <h2 className="db-card-title">
            {editingId === "new" ? "New weekly update" : "Edit weekly update"}
          </h2>
          {editingId === "new" && (
            <label className="grid gap-1.5 text-sm">
              <span className="font-medium">Week (any day in it)</span>
              <input
                type="date"
                className="db-input"
                style={{ maxWidth: 220 }}
                max={today}
                value={form.weekStart}
                onChange={set("weekStart")}
              />
            </label>
          )}
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">
              What did you ship / progress this week?{" "}
              <span className="text-error">*</span>
            </span>
            <textarea
              className="db-textarea"
              rows={4}
              value={form.progress}
              onChange={set("progress")}
              placeholder="Shipped wallet login and the onboarding flow"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Plan for next week</span>
            <textarea
              className="db-textarea"
              rows={3}
              value={form.nextWeekPlan}
              onChange={set("nextWeekPlan")}
              placeholder="Deploy contracts to MST testnet"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Blockers</span>
            <textarea
              className="db-textarea"
              rows={2}
              value={form.blockers}
              onChange={set("blockers")}
              placeholder="Anything MST can help unblock"
            />
          </label>
          <label className="grid gap-1.5 text-sm">
            <span className="font-medium">Links (one per line)</span>
            <textarea
              className="db-textarea"
              rows={3}
              value={form.links}
              onChange={set("links")}
              placeholder="https://github.com/org/repo/pull/12"
            />
          </label>
          {formError && (
            <p className="db-alert" role="alert">
              {formError}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              className="db-btn db-btn-primary"
              disabled={saving}
            >
              {saving
                ? "Saving…"
                : editingId === "new"
                  ? "Post update"
                  : "Save changes"}
            </button>
            <button
              type="button"
              className="db-btn"
              disabled={saving}
              onClick={() => setEditingId(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {updates === null ? (
        <p className="db-empty">Loading weekly updates…</p>
      ) : weeks.length === 0 ? (
        <section className="db-card">
          <p className="db-empty">
            No weekly updates yet. Post the first one for this project.
          </p>
        </section>
      ) : (
        weeks.map((w) => (
          <section key={w.key} className="db-card">
            <h2 className="db-card-title">
              Week of {formatApiDate(w.key)}
              {w.key === thisWeek ? " · This week" : ""}
            </h2>
            <ul className="mt-3 space-y-4">
              {w.items.map((u) => (
                <li
                  key={u.id}
                  className="border-border rounded-[12px] border p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <p className="text-primary text-sm font-semibold">
                      {u.author?.name || "Builder"}
                      {mine(u) && (
                        <span className="text-muted font-normal"> (you)</span>
                      )}
                    </p>
                    <div className="flex items-center gap-2">
                      <span
                        className={
                          u.readByAdmin
                            ? "db-state is-issued"
                            : "db-state is-review"
                        }
                      >
                        {u.readByAdmin ? "Read by MST" : "Unread"}
                      </span>
                      {mine(u) && editingId === null && (
                        <button
                          type="button"
                          className="db-btn"
                          onClick={() => openEdit(u)}
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  </div>
                  <dl className="mt-3 grid gap-3 text-sm">
                    {[
                      ["Progress", u.progress],
                      ["Next week", u.nextWeekPlan],
                      ["Blockers", u.blockers],
                    ]
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-muted text-xs font-semibold uppercase">
                            {k}
                          </dt>
                          <dd className="text-primary mt-0.5 break-words whitespace-pre-wrap">
                            {v}
                          </dd>
                        </div>
                      ))}
                    {u.links?.length > 0 && (
                      <div>
                        <dt className="text-muted text-xs font-semibold uppercase">
                          Links
                        </dt>
                        <dd className="mt-0.5 grid gap-1">
                          {u.links.map((l) => (
                            <a
                              key={l}
                              href={l}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary break-all underline"
                            >
                              {l}
                            </a>
                          ))}
                        </dd>
                      </div>
                    )}
                  </dl>
                  <p className="text-muted mt-3 text-xs">
                    Posted {formatApiDate(u.createdAt)}
                    {u.updatedAt && u.updatedAt !== u.createdAt
                      ? ` · edited ${formatApiDate(u.updatedAt)}`
                      : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
