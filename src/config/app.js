// Same-origin /api proxy avoids browser CORS & ngrok ERR_NGROK_6024 interstitials.
export const API_BASE = "";

export const TOKEN_STORAGE_KEY = "mst_sb_jwt";

export const ROUTES = {
  home: "/",
  oceans: "/oceans",
  dashboard: "/dashboard",
  globe: (oceanIndex) => "/oceans?ocean=" + oceanIndex,
};

export const DASHBOARD_TABS = [
  { id: "home", label: "Dashboard Home", short: "Home" },
  { id: "milestones", label: "Milestones & Submissions", short: "Milestones" },
  { id: "gtm", label: "Profile", short: "Profile" },
  { id: "team", label: "Team & Projects", short: "Projects" },
  { id: "journey", label: "Startup Journey", short: "Journey" },
  { id: "updates", label: "Weekly Updates", short: "Updates" },
  { id: "traction", label: "Rewards", short: "Rewards" },
];

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const HTTP_URL_REGEX = /^https?:\/\/[^\s/]+\.[^\s]+$/i;
export const TX_HASH_REGEX = /^0x[a-fA-F0-9]{64}$/;
export const CONTRACT_ADDR_REGEX = /^0x[a-fA-F0-9]{40}$/;

const OCEAN_META = [
  {
    index: 0,
    number: "01",
    ocean: "Pacific",
    coords: "32°N 040°W",
    hue: "#5B91FF",
    badge: "Genesis Spark",
  },
  {
    index: 1,
    number: "02",
    ocean: "Atlantic",
    coords: "24°S 018°W",
    hue: "#00D09C",
    badge: "Keelwright",
  },
  {
    index: 2,
    number: "03",
    ocean: "Indian",
    coords: "22°S 078°E",
    hue: "#b088ff",
    badge: "Lumen Creator",
  },
  {
    index: 3,
    number: "04",
    ocean: "Southern",
    coords: "16°N 140°E",
    hue: "#ffa654",
    badge: "Forgehand",
  },
  {
    index: 4,
    number: "05",
    ocean: "Mediterranean",
    coords: "28°N 158°W",
    hue: "#5B91FF",
    badge: "Stormrider",
  },
  {
    index: 5,
    number: "06",
    ocean: "Caribbean",
    coords: "48°S 118°W",
    hue: "#ff5c5c",
    badge: "Trench Diver",
  },
  {
    index: 6,
    number: "07",
    ocean: "Arctic",
    coords: "80°N 010°W",
    hue: "#ffd27d",
    badge: "Pioneer's Crown",
  },
];

export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthToken() {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(ACTIVE_PROJECT_KEY);
  } catch {
    // Ignore storage errors
  }
}

/* ── Active project ──
 * A founder can own or join several projects. Project-scoped endpoints act on
 * the one named by ?projectId= (the backend also accepts X-Project-Id);
 * without it the backend uses the founder's default (first) project. */
export const ACTIVE_PROJECT_KEY = "mst_sb_active_project";

export function getActiveProjectId() {
  try {
    return window.localStorage.getItem(ACTIVE_PROJECT_KEY) || null;
  } catch {
    return null;
  }
}

export function setActiveProjectId(projectId) {
  try {
    if (projectId) window.localStorage.setItem(ACTIVE_PROJECT_KEY, projectId);
    else window.localStorage.removeItem(ACTIVE_PROJECT_KEY);
  } catch {
    // Ignore storage errors
  }
}

/** Adds ?projectId= — `projectId` undefined → active project; null → none. */
function scoped(path, projectId) {
  const id = projectId === undefined ? getActiveProjectId() : projectId;
  if (!id) return path;
  return `${path}${path.includes("?") ? "&" : "?"}projectId=${encodeURIComponent(id)}`;
}

/**
 * Shared fetch wrapper for the MST Startup Builder API.
 * Sends only Content-Type and Authorization so CORS preflight stays compliant.
 */
async function apiFetch(path, opts = {}) {
  const token = opts.auth === false ? null : getAuthToken();
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: opts.method || "GET",
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });

  let json = {};
  try {
    json = await res.json();
  } catch {
    json = {};
  }

  if (!res.ok) {
    if (res.status === 401 && opts.auth !== false) {
      clearAuthToken();
    }
    const err = new Error(
      typeof json.error === "string" && json.error
        ? json.error
        : `Request failed (${res.status})`,
    );
    err.status = res.status;
    throw err;
  }

  return json;
}

export async function checkApiHealth() {
  return apiFetch("/api/health", { auth: false });
}

export async function signupFounder({ founderName, email, password }) {
  const res = await apiFetch("/api/auth/signup", {
    method: "POST",
    auth: false,
    body: {
      founderName: String(founderName || "").trim(),
      email: String(email || "").trim(),
      password: String(password || ""),
    },
  });
  if (res.token) setAuthToken(res.token);
  return res;
}

export async function loginFounder({ email, password }) {
  const res = await apiFetch("/api/auth/login", {
    method: "POST",
    auth: false,
    body: {
      email: String(email || "").trim(),
      password: String(password || ""),
    },
  });
  if (res.token) setAuthToken(res.token);
  return res;
}

export async function loginWithGoogle(idToken) {
  const res = await apiFetch("/api/auth/google", {
    method: "POST",
    auth: false,
    body: {
      idToken: String(idToken || "").trim(),
    },
  });
  if (res.token) setAuthToken(res.token);
  return res;
}

/**
 * Revokes the token on the server (POST /api/auth/logout), then forgets it
 * locally. allDevices revokes every token the account holds. The local token
 * is cleared even if the server call fails, so sign-out always works.
 */
export async function logoutFounder({ allDevices = false } = {}) {
  try {
    if (getAuthToken()) {
      await apiFetch("/api/auth/logout", {
        method: "POST",
        body: allDevices ? { allDevices: true } : {},
      });
    }
  } catch {
    // Expired/revoked token or network error: nothing left to revoke.
  } finally {
    clearAuthToken();
  }
}

export async function getCurrentProject(projectId) {
  return apiFetch(scoped("/api/me", projectId));
}

/** Projects the founder owns or has joined: [{ projectId, projectName, ... }]. */
export async function listMyProjects() {
  const res = await apiFetch("/api/me/projects");
  const list = Array.isArray(res) ? res : res.projects || res.data || [];
  return (Array.isArray(list) ? list : [])
    .map((p) => ({ ...p, projectId: p.projectId || p.id || p._id }))
    .filter((p) => p.projectId);
}

/**
 * Creates a NEW startup with its team (POST /api/me/projects); the caller
 * becomes its owner and Level 1 unlocks. Max 10 per builder. teamMembers may
 * be an array or a comma-separated string.
 */
export async function createProject({ projectName, teamName, teamMembers }) {
  const members = (
    Array.isArray(teamMembers)
      ? teamMembers
      : String(teamMembers || "").split(",")
  )
    .map((s) => String(s).trim())
    .filter(Boolean);
  const res = await apiFetch("/api/me/projects", {
    method: "POST",
    body: {
      projectName: String(projectName || "").trim(),
      teamName: String(teamName || "").trim(),
      teamMembers: members,
    },
  });
  return res;
}

/** Join another builder's project as a member, by its code (MST-PRJ- optional). */
export async function joinProjectByCode(projectCode) {
  return apiFetch("/api/me/projects/join", {
    method: "POST",
    body: { projectCode: String(projectCode || "").trim() },
  });
}

/** Leave a project I joined (owners can't leave their own). */
export async function leaveProject(projectId) {
  return apiFetch(`/api/me/projects/${encodeURIComponent(projectId)}/leave`, {
    method: "POST",
    body: {},
  });
}

/**
 * Rewards paid to the founder: { totalRewards: [{unit, amount}], rewards: [{
 * projectId, projectName, level, levelId, amount, unit, weekStart, paidAt,
 * note, txHash }] }. Pass projectId to see every reward of one project.
 */
export async function getMyRewards(projectId) {
  const res = await apiFetch(scoped("/api/me/rewards", projectId || null));
  return {
    totalRewards: Array.isArray(res?.totalRewards) ? res.totalRewards : [],
    rewards: Array.isArray(res?.rewards) ? res.rewards : [],
  };
}

/* ---- Weekly updates: one per builder per project per week ---- */

/** Every update of the project (active one unless given), newest week first. */
export async function listWeeklyUpdates(projectId) {
  const res = await apiFetch(scoped("/api/weekly-updates", projectId));
  return Array.isArray(res?.updates) ? res.updates : [];
}

/** { progress, nextWeekPlan, blockers, links: string[], weekStart: "YYYY-MM-DD" } */
export async function createWeeklyUpdate(body, projectId) {
  const res = await apiFetch(scoped("/api/weekly-updates", projectId), {
    method: "POST",
    body,
  });
  return res.update;
}

/** Author only; send any of the fields. */
export async function updateWeeklyUpdate(updateId, body) {
  const res = await apiFetch(
    `/api/weekly-updates/${encodeURIComponent(updateId)}`,
    { method: "PATCH", body },
  );
  return res.update;
}

export async function getBuilderProfile() {
  return apiFetch("/api/profile");
}

export async function updateBuilderProfile(payload) {
  return apiFetch("/api/profile", {
    method: "PATCH",
    body: payload,
  });
}

export const PHONE_REGEX = /^\+?[0-9\s()-]{7,20}$/;
export const ACCOUNT_NUMBER_REGEX = /^\d{9,18}$/;
export const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export function validateBankDetails(form) {
  const errors = {};
  const holder = String(form.accountHolderName || "").trim();
  const acct = String(form.accountNumber || "").trim();
  const ifsc = String(form.ifscCode || "")
    .trim()
    .toUpperCase();
  const bank = String(form.bankName || "").trim();
  const branch = String(form.branchName || "").trim();
  const wallet = String(form.walletAddress || "").trim();

  if (holder.length > 100) {
    errors.accountHolderName =
      "Account holder name must be 100 characters or fewer.";
  }
  if (acct && !ACCOUNT_NUMBER_REGEX.test(acct)) {
    errors.accountNumber = "Account number must be 9–18 digits.";
  }
  if (ifsc && !IFSC_REGEX.test(ifsc)) {
    errors.ifscCode =
      "Enter a valid 11-character IFSC code (e.g. SBIN0001234).";
  }
  if (bank.length > 100) {
    errors.bankName = "Bank name must be 100 characters or fewer.";
  }
  if (branch.length > 100) {
    errors.branchName = "Branch name must be 100 characters or fewer.";
  }
  if (wallet && !CONTRACT_ADDR_REGEX.test(wallet)) {
    errors.walletAddress =
      "Enter a valid EVM wallet address (0x followed by 40 hex characters).";
  }
  return errors;
}

export function validateBuilderProfile(form) {
  const errors = {};
  if (form.fullName !== undefined && !String(form.fullName).trim()) {
    errors.fullName = "Full name is required.";
  } else if (String(form.fullName || "").trim().length > 80) {
    errors.fullName = "Full name must be 80 characters or fewer.";
  }

  const phone = String(form.phone || "").trim();
  if (phone && !PHONE_REGEX.test(phone)) {
    errors.phone =
      "Use digits, spaces, ( ) - and optional + (7–20 characters).";
  }

  const bio = String(form.bio || "").trim();
  if (bio.length > 500) {
    errors.bio = "Bio must be 500 characters or fewer.";
  }

  const experience = String(form.experience || "").trim();
  if (experience.length > 2000) {
    errors.experience = "Experience must be 2000 characters or fewer.";
  }

  const urlFields = [
    ["profilePictureUrl", "Profile picture URL"],
    ["linkedinUrl", "LinkedIn URL"],
    ["xUrl", "X (Twitter) URL"],
    ["githubUrl", "GitHub URL"],
    ["portfolioUrl", "Portfolio URL"],
  ];
  for (const [key, label] of urlFields) {
    const val = String(form[key] || "").trim();
    if (val && !HTTP_URL_REGEX.test(val)) {
      errors[key] = `${label} must be a valid http(s) URL.`;
    }
  }

  const skillsArr = String(form.skills || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (skillsArr.length > 20) {
    errors.skills = "Maximum 20 skills allowed.";
  } else if (skillsArr.some((s) => s.length > 40)) {
    errors.skills = "Each skill must be 40 characters or fewer.";
  }

  return errors;
}

export async function getProgramLevels() {
  return apiFetch("/api/levels", { auth: false });
}

export async function getProjectsDirectory() {
  return apiFetch("/api/projects");
}

export async function saveTeamSetup({ teamName, teamMembers }) {
  return apiFetch(scoped("/api/team"), {
    method: "POST",
    body: {
      teamName: String(teamName || "").trim(),
      teamMembers: Array.isArray(teamMembers)
        ? teamMembers
        : String(teamMembers || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
    },
  });
}

export async function saveProjectSetup({
  projectName,
  projectDescription,
  category,
}) {
  const body = {
    projectName: String(projectName || "").trim(),
  };
  if (projectDescription && String(projectDescription).trim()) {
    body.projectDescription = String(projectDescription).trim();
  }
  if (category && String(category).trim()) {
    body.category = String(category).trim();
  }
  // Scoped: names/renames the active project (or creates the first one).
  return apiFetch(scoped("/api/project"), {
    method: "POST",
    body,
  });
}

export async function submitLevel({ levelId, checks, data, projectId }) {
  return apiFetch(scoped(`/api/levels/${levelId}/submit`, projectId), {
    method: "POST",
    body: {
      checks: Array.isArray(checks) ? checks : [],
      data: data && typeof data === "object" ? data : {},
    },
  });
}

export function formatApiDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

export function maskWalletOrId(value) {
  const str = String(value || "").trim();
  if (!str) return "Not linked";
  if (str.startsWith("0x") && str.length > 12) {
    return `${str.slice(0, 6)}…${str.slice(-4)}`;
  }
  return str;
}

export function validateLevelSubmission(levelDef, checks, data) {
  const errors = {};
  if (!levelDef) return errors;

  const reqCount = Array.isArray(levelDef.requirements)
    ? levelDef.requirements.length
    : 0;
  const checkedSet = new Set(Array.isArray(checks) ? checks : []);
  if (reqCount > 0 && checkedSet.size === 0) {
    errors._checks = "Select at least 1 checklist requirement.";
  }

  const fields = Array.isArray(levelDef.fields) ? levelDef.fields : [];
  for (const field of fields) {
    const raw = data?.[field.key] ?? "";
    const val = String(raw).trim();
    if (field.required && !val) {
      errors[field.key] = `${field.label} is required.`;
      continue;
    }
    if (!val) continue;

    if (field.type === "url" && !HTTP_URL_REGEX.test(val)) {
      errors[field.key] =
        "Enter a valid URL starting with http:// or https://.";
    } else if (field.type === "urlList") {
      const lines = val
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const invalidLine = lines.find((l) => !HTTP_URL_REGEX.test(l));
      if (invalidLine) {
        errors[field.key] =
          "Every line must be a valid URL starting with http:// or https://.";
      } else if (
        typeof field.minItems === "number" &&
        field.minItems > 0 &&
        lines.length < field.minItems
      ) {
        errors[field.key] =
          `Enter at least ${field.minItems} URL(s), one per line.`;
      }
    } else if (
      (field.key === "contractAddress" ||
        field.key === "mainnetContractAddress") &&
      !CONTRACT_ADDR_REGEX.test(val)
    ) {
      errors[field.key] = "Enter a valid 0x + 40 hex contract address.";
    }
  }

  return errors;
}

export function buildPortalViewModel(project, levelDefs = []) {
  const projectLevels = Array.isArray(project?.levels) ? project.levels : [];
  const defById = new Map(
    (Array.isArray(levelDefs) ? levelDefs : []).map((d) => [d.id, d]),
  );

  const mergedLevels = OCEAN_META.map((meta, idx) => {
    const levelId = idx + 1;
    const prog = projectLevels.find((l) => l.levelId === levelId) || {};
    const def = defById.get(levelId) || {};
    return {
      ...meta,
      levelId,
      name: prog.name || def.name || meta.badge,
      title: prog.title || def.title || `Level ${levelId}`,
      objective: prog.objective || def.objective || "",
      status: prog.status || "locked",
      checks: Array.isArray(prog.checks) ? prog.checks : [],
      data: prog.data && typeof prog.data === "object" ? prog.data : {},
      submittedAt: prog.submittedAt || null,
      reviewedAt: prog.reviewedAt || null,
      rejectionReason: prog.rejectionReason || "",
      rewarded: Boolean(prog.rewarded),
      rewardedAt: prog.rewardedAt || null,
      milestones: Array.isArray(def.milestones) ? def.milestones : [],
      requirements: Array.isArray(def.requirements) ? def.requirements : [],
      fields: Array.isArray(def.fields) ? def.fields : [],
    };
  });

  const activeLevel =
    mergedLevels.find((l) => l.status === "current") ||
    mergedLevels.find((l) => l.status === "pending_review") ||
    mergedLevels.filter((l) => l.status === "done").slice(-1)[0] ||
    mergedLevels[0];

  const doneCount = mergedLevels.filter((l) => l.status === "done").length;
  const pendingCount = mergedLevels.filter(
    (l) => l.status === "pending_review",
  ).length;
  const rewardedCount = mergedLevels.filter((l) => l.rewarded).length;
  const unlockedCount = mergedLevels.filter(
    (l) => l.status !== "locked",
  ).length;

  const recentActivity = [];
  mergedLevels.forEach((lvl) => {
    if (lvl.rewardedAt) {
      recentActivity.push({
        id: `rew-${lvl.levelId}`,
        title: `Level ${lvl.levelId} (${lvl.name}) reward issued`,
        detail: "Program reward marked as distributed.",
        date: formatApiDate(lvl.rewardedAt),
        sortTime: new Date(lvl.rewardedAt).getTime() || 0,
      });
    }
    if (lvl.reviewedAt) {
      recentActivity.push({
        id: `rev-${lvl.levelId}`,
        title:
          lvl.status === "done"
            ? `Level ${lvl.levelId} (${lvl.name}) approved`
            : `Level ${lvl.levelId} (${lvl.name}) returned for updates`,
        detail:
          lvl.status === "done"
            ? "Badge granted and next level unlocked."
            : lvl.rejectionReason || "Reviewer requested updates.",
        date: formatApiDate(lvl.reviewedAt),
        sortTime: new Date(lvl.reviewedAt).getTime() || 0,
      });
    }
    if (lvl.submittedAt) {
      recentActivity.push({
        id: `sub-${lvl.levelId}`,
        title: `Level ${lvl.levelId} (${lvl.name}) submitted`,
        detail: "Queued for MST review desk.",
        date: formatApiDate(lvl.submittedAt),
        sortTime: new Date(lvl.submittedAt).getTime() || 0,
      });
    }
  });
  if (project?.createdAt) {
    recentActivity.push({
      id: "created",
      title: "Founder account created",
      detail: `${project.founderName} (${project.founderEmail}) joined MST Startup Builder.`,
      date: formatApiDate(project.createdAt),
      sortTime: new Date(project.createdAt).getTime() || 0,
    });
  }
  recentActivity.sort((a, b) => b.sortTime - a.sortTime);

  return {
    project,
    mergedLevels,
    activeLevel,
    doneCount,
    pendingCount,
    rewardedCount,
    unlockedCount,
    recentActivity,
  };
}
