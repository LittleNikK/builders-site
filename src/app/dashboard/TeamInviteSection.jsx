"use client";

import { useEffect, useState } from "react";

const TEAM_MEMBERSHIP_KEY_PREFIX = "mst_sb_team_membership_v1:";
const TEAM_DIRECTORY_KEY = "mst_sb_team_code_directory_v1";

function safeStorageGet(key) {
  try {
    return typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage errors
  }
}

function safeStorageRemove(key) {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getFounderTeamCode(project) {
  if (!project) return "MST-TEAM";
  if (typeof project.teamCode === "string" && project.teamCode.trim()) {
    return project.teamCode.trim().toUpperCase();
  }
  const rawId = String(
    project.builderId || project.profile?.builderId || project.id || "TEAM",
  )
    .replace(/^MST-BLD-/i, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  return `MST-${rawId || "TEAM"}`;
}

export function registerTeamCodeSnapshot(code, project) {
  if (!code || !project) return;
  const normalized = String(code).trim().toUpperCase();
  const raw = safeStorageGet(TEAM_DIRECTORY_KEY);
  let dir = {};
  if (raw) {
    try {
      dir = JSON.parse(raw) || {};
    } catch {
      dir = {};
    }
  }
  dir[normalized] = {
    teamCode: normalized,
    teamName: project.teamName || "MST Team",
    projectName: project.projectName || "MST Project",
    founderName: project.founderName || "Founder",
    teamMembers: Array.isArray(project.teamMembers) ? project.teamMembers : [],
    category: project.category || null,
    projectDescription: project.projectDescription || null,
    mstUsage: project.mstUsage || null,
    deployedOnMstTestnet: Boolean(project.deployedOnMstTestnet),
    mstTestnetContractAddress: project.mstTestnetContractAddress || null,
    liveApplicationUrl: project.liveApplicationUrl || null,
    githubRepoUrl: project.githubRepoUrl || null,
    demoVideoUrl: project.demoVideoUrl || null,
    badges: Array.isArray(project.badges) ? project.badges : [],
    certified: Boolean(project.certified),
    updatedAt: new Date().toISOString(),
  };
  safeStorageSet(TEAM_DIRECTORY_KEY, JSON.stringify(dir));
}

export function resolveTeamByCode(code) {
  const normalized = String(code || "").trim().toUpperCase();
  if (!normalized) return null;
  const raw = safeStorageGet(TEAM_DIRECTORY_KEY);
  if (raw) {
    try {
      const dir = JSON.parse(raw) || {};
      if (dir[normalized]) return dir[normalized];
    } catch {
      // Ignore parse errors
    }
  }
  return null;
}

export function getStoredTeamMembership(email) {
  if (!email) return null;
  const raw = safeStorageGet(
    `${TEAM_MEMBERSHIP_KEY_PREFIX}${String(email).toLowerCase()}`,
  );
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed && parsed.teamCode ? parsed : null;
  } catch {
    return null;
  }
}

export function saveTeamMembership(email, membership) {
  if (!email || !membership) return;
  safeStorageSet(
    `${TEAM_MEMBERSHIP_KEY_PREFIX}${String(email).toLowerCase()}`,
    JSON.stringify(membership),
  );
}

export function clearTeamMembership(email) {
  if (!email) return;
  safeStorageRemove(
    `${TEAM_MEMBERSHIP_KEY_PREFIX}${String(email).toLowerCase()}`,
  );
}

export function JoinTeamCard({
  defaultName = "",
  initialCode = "",
  userEmail,
  onJoined,
  showToast,
}) {
  const [teamCode, setTeamCode] = useState(initialCode);
  const [memberName, setMemberName] = useState(defaultName);
  const [error, setError] = useState("");
  const [joining, setJoining] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    setError("");
    const cleanedCode = teamCode.trim().toUpperCase();
    const cleanedName = memberName.trim() || defaultName.trim() || "Team Member";

    if (cleanedCode.length < 4) {
      setError("Enter a valid team code (at least 4 characters).");
      return;
    }

    setJoining(true);
    try {
      const snapshot = resolveTeamByCode(cleanedCode);
      const baseMembers = snapshot?.teamMembers ? [...snapshot.teamMembers] : [];
      if (!baseMembers.some((m) => m.toLowerCase() === cleanedName.toLowerCase())) {
        baseMembers.push(cleanedName);
      }

      const membership = {
        role: "member",
        teamCode: cleanedCode,
        memberName: cleanedName,
        joinedAt: new Date().toISOString(),
        projectSnapshot: snapshot
          ? { ...snapshot, teamMembers: baseMembers }
          : {
              teamCode: cleanedCode,
              teamName: `Team ${cleanedCode}`,
              projectName: `Project (${cleanedCode})`,
              founderName: "Project Founder",
              teamMembers: baseMembers,
            },
      };

      saveTeamMembership(userEmail, membership);
      onJoined(membership);
      if (showToast) {
        showToast(
          `Joined ${membership.projectSnapshot.teamName} as a team member.`,
        );
      }
    } finally {
      setJoining(false);
    }
  };

  return (
    <section className="rounded-[20px] border border-border bg-surface p-5 sm:p-6">
      <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
        JOIN WITH TEAM CODE
      </span>
      <h3 className="mt-1 font-display text-lg font-bold text-primary">
        Join an existing project as a team member
      </h3>
      <p className="mt-1 text-xs text-muted">
        Enter the invite code shared by your founder. Team members can view
        progress, levels, and team details without founder or banking controls.
      </p>

      {error && (
        <p
          className="mt-3 rounded-lg border border-rose-soft/60 bg-rose-soft/15 p-2.5 text-xs text-error"
          role="alert"
        >
          {error}
        </p>
      )}

      <form onSubmit={handleJoin} className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor="join-team-code"
            className="block text-xs font-semibold text-primary"
          >
            Team code *
          </label>
          <input
            id="join-team-code"
            type="text"
            required
            value={teamCode}
            onChange={(e) => setTeamCode(e.target.value.toUpperCase())}
            placeholder="e.g. MST-0047"
            className="mt-1 h-10 w-full rounded-lg border border-border bg-neutral px-3 font-mono text-sm text-primary uppercase focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="join-member-name"
            className="block text-xs font-semibold text-primary"
          >
            Your name
          </label>
          <input
            id="join-member-name"
            type="text"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
            placeholder="Your full name"
            className="mt-1 h-10 w-full rounded-lg border border-border bg-neutral px-3 text-sm text-primary focus:border-primary focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={joining}
            className="inline-flex min-h-10 items-center rounded-full bg-primary px-5 text-xs font-semibold text-white transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            {joining ? "Joining team…" : "Join team as member →"}
          </button>
        </div>
      </form>
    </section>
  );
}

export function TeamInviteSection({
  project,
  teamMembership,
  onJoined,
  onLeaveTeam,
  showToast,
}) {
  const [showJoinBox, setShowJoinBox] = useState(false);
  const teamCode = getFounderTeamCode(project);
  const isMember = Boolean(teamMembership && teamMembership.role === "member");

  useEffect(() => {
    if (!isMember && project && project.teamName) {
      registerTeamCodeSnapshot(teamCode, project);
    }
  }, [isMember, project, teamCode]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(teamCode);
      if (showToast) showToast("Team code copied to clipboard.");
    } catch {
      if (showToast) showToast(`Team code: ${teamCode}`);
    }
  };

  const handleCopyInviteLink = async () => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/dashboard?join=${encodeURIComponent(teamCode)}`
        : `/dashboard?join=${encodeURIComponent(teamCode)}`;
    try {
      await navigator.clipboard.writeText(url);
      if (showToast) showToast("Invite link copied to clipboard.");
    } catch {
      if (showToast) showToast(url);
    }
  };

  if (isMember) {
    return (
      <section className="rounded-[20px] border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
              TEAM MEMBERSHIP
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-primary">
              Joined as Team Member
            </h2>
          </div>
          <span className="rounded-full border border-border bg-neutral px-3 py-1 font-mono text-[11px] font-semibold text-primary">
            Code: {teamMembership.teamCode}
          </span>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          You are viewing this project as a{" "}
          <strong className="text-primary">Team Member</strong> (
          {teamMembership.memberName}). Team editing, banking details, and
          founder-only level submissions are managed by the project founder.
        </p>

        <div className="mt-4">
          <button
            type="button"
            onClick={onLeaveTeam}
            className="inline-flex min-h-9 items-center rounded-full border border-border bg-neutral px-4 text-xs font-semibold text-primary transition-colors hover:border-primary"
          >
            Leave team
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-4">
      <section className="rounded-[20px] border border-border bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-muted uppercase">
              INVITE TEAM MEMBERS
            </span>
            <h2 className="mt-1 font-display text-lg font-bold text-primary">
              Share your team code
            </h2>
            <p className="mt-1 text-xs text-muted">
              Teammates can enter this code to join your project as a normal
              team member.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowJoinBox((v) => !v)}
            className="inline-flex min-h-9 items-center rounded-full border border-border bg-neutral px-3.5 text-xs font-semibold text-primary transition-colors hover:border-primary"
          >
            {showJoinBox ? "Hide join form" : "Join a team by code"}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-border bg-neutral p-3.5">
          <div className="min-w-0 flex-1">
            <span className="block font-mono text-[10px] font-semibold tracking-[0.12em] text-muted uppercase">
              TEAM INVITE CODE
            </span>
            <span className="mt-0.5 block font-mono text-base font-bold tracking-wider text-primary">
              {teamCode}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              className="inline-flex min-h-9 items-center rounded-full bg-primary px-4 text-xs font-semibold text-white transition-colors hover:bg-primary/90"
            >
              Copy code
            </button>
            <button
              type="button"
              onClick={() => void handleCopyInviteLink()}
              className="inline-flex min-h-9 items-center rounded-full border border-border bg-surface px-4 text-xs font-semibold text-primary transition-colors hover:border-primary"
            >
              Copy invite link
            </button>
          </div>
        </div>
      </section>

      {showJoinBox && (
        <JoinTeamCard
          defaultName={project?.founderName || ""}
          userEmail={project?.founderEmail || ""}
          onJoined={(m) => {
            setShowJoinBox(false);
            onJoined(m);
          }}
          showToast={showToast}
        />
      )}
    </div>
  );
}

