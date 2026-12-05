"use client";

import { useState } from "react";
import { formatApiDate, joinProjectByCode, leaveProject } from "@/config/app";

const inviteLink = (code) =>
  `${typeof window !== "undefined" ? window.location.origin : ""}/dashboard?join=${encodeURIComponent(code)}#team`;

/**
 * Join another builder's project with its project code
 * (POST /api/me/projects/join). You become a member of that project; your own
 * startups stay yours.
 */
export function JoinTeamCard({ initialCode = "", onJoined, showToast }) {
  const [code, setCode] = useState(initialCode);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError("");
    const cleaned = code.trim().toUpperCase();
    if (cleaned.replace(/^MST-PRJ-/, "").length < 4) {
      setError(
        "Enter the project code your founder shared, e.g. MST-PRJ-K7Q2M9XD.",
      );
      return;
    }
    setJoining(true);
    try {
      const res = await joinProjectByCode(cleaned);
      setCode("");
      await onJoined(res.project);
      showToast?.(
        `Joined ${res.project?.projectName || "the project"} as a member.`,
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not join this project.",
      );
    } finally {
      setJoining(false);
    }
  };

  return (
    <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6">
      <span className="db-eyebrow">Join with a project code</span>
      <h3 className="text-primary mt-1 text-base font-semibold">
        Join another startup as a team member
      </h3>
      <p className="text-muted mt-1 text-xs">
        Enter the code the founder shared. You get member access to that
        project; any startup you create yourself stays yours as founder.
      </p>
      {error && (
        <p className="db-alert mt-3" role="alert">
          {error}
        </p>
      )}
      <form
        onSubmit={handleJoin}
        className="mt-4 flex flex-wrap items-end gap-3"
      >
        <label className="text-primary grid min-w-[220px] flex-1 gap-1 text-xs font-semibold">
          Project code *
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="MST-PRJ-K7Q2M9XD"
            className="db-input w-full font-mono uppercase"
            autoComplete="off"
          />
        </label>
        <button
          type="submit"
          disabled={joining}
          className="db-btn db-btn-primary"
        >
          {joining ? "Joining…" : "Join as member →"}
        </button>
      </form>
    </section>
  );
}

/**
 * Owner: the project code + invite link and the member list.
 * Member: who owns it, the members, and a "Leave project" button.
 * Both: a form to join another project by code.
 */
export function TeamInviteSection({
  project,
  projectInfo,
  onJoined,
  onLeft,
  showToast,
}) {
  const [showJoin, setShowJoin] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const isMember = project?.role === "member";
  const code = project?.projectCode || projectInfo?.projectCode || "";
  const members = projectInfo?.members || [];

  const copy = async (text, ok) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast?.(ok);
    } catch {
      showToast?.(text, "info");
    }
  };

  const handleLeave = async () => {
    if (!project?.projectId) return;
    if (
      !window.confirm(
        `Leave ${project.projectName || "this project"}? You'll need its code to rejoin.`,
      )
    )
      return;
    setLeaving(true);
    try {
      await leaveProject(project.projectId);
      showToast?.(`Left ${project.projectName || "the project"}.`);
      await onLeft(project.projectId);
    } catch (err) {
      showToast?.(
        err instanceof Error ? err.message : "Could not leave the project.",
      );
    } finally {
      setLeaving(false);
    }
  };

  const memberList = members.length > 0 && (
    <div className="mt-4">
      <span className="db-eyebrow block">Members ({members.length})</span>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {members.map((m) => (
          <li
            key={m.builderId || m.name}
            className="border-border flex items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-sm"
          >
            <span className="min-w-0">
              <span className="text-primary block truncate font-semibold">
                {m.name || "Builder"}
              </span>
              <span className="text-muted block font-mono text-[11px]">
                {m.builderId}
                {m.joinedAt ? ` · joined ${formatApiDate(m.joinedAt)}` : ""}
              </span>
            </span>
            <span
              className={
                m.role === "owner" ? "db-state is-issued" : "db-state is-open"
              }
            >
              {m.role === "owner" ? "Founder" : "Member"}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="space-y-4">
      <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="db-eyebrow">
              {isMember ? "Team membership" : "Invite teammates"}
            </span>
            <h2 className="text-primary mt-1 text-base font-semibold">
              {isMember
                ? `Member of ${project?.projectName || "this project"}`
                : "Share your project code"}
            </h2>
            <p className="text-muted mt-1 text-xs">
              {isMember
                ? `Founded by ${project?.owner?.name || projectInfo?.founderName || "another builder"}. As a member you can follow the project's progress and post weekly updates; founder-only actions stay with the founder.`
                : "Teammates enter this code (or open the invite link) to join this project as members. Up to 20 members."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowJoin((v) => !v)}
            className="db-btn"
          >
            {showJoin ? "Hide join form" : "Join a project by code"}
          </button>
        </div>

        {!isMember && code && (
          <div className="border-border bg-neutral mt-4 flex flex-wrap items-center gap-3 rounded-[12px] border p-3.5">
            <div className="w-full min-w-0 sm:w-auto sm:flex-1">
              <span className="db-eyebrow block">Project code</span>
              <span className="text-primary mt-0.5 block font-mono text-base font-bold tracking-wider">
                {code}
              </span>
            </div>
            <div className="flex w-full gap-2 sm:w-auto">
              <button
                type="button"
                onClick={() => void copy(code, "Project code copied.")}
                className="db-btn db-btn-primary flex-1 sm:flex-none"
              >
                Copy code
              </button>
              <button
                type="button"
                onClick={() =>
                  void copy(inviteLink(code), "Invite link copied.")
                }
                className="db-btn flex-1 sm:flex-none"
              >
                Copy invite link
              </button>
            </div>
          </div>
        )}

        {memberList}

        {isMember && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => void handleLeave()}
              disabled={leaving}
              className="db-btn"
            >
              {leaving ? "Leaving…" : "Leave project"}
            </button>
          </div>
        )}
      </section>

      {showJoin && (
        <JoinTeamCard
          onJoined={async (p) => {
            setShowJoin(false);
            await onJoined(p);
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}
