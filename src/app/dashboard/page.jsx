"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogoIcon } from "@/components/ui/Icons";
import { Toaster, useToasts } from "@/components/ui/Toaster";
import { JoinTeamCard, TeamInviteSection } from "./TeamInviteSection";
import {
  DASHBOARD_TABS,
  EMAIL_REGEX,
  ROUTES,
  buildPortalViewModel,
  formatApiDate,
  getAuthToken,
  createProject,
  getCurrentProject,
  listMyProjects,
  setActiveProjectId,
  getProgramLevels,
  loginFounder,
  loginWithGoogle,
  logoutFounder,
  maskWalletOrId,
  saveProjectSetup,
  saveTeamSetup,
  signupFounder,
  submitLevel,
  updateBuilderProfile,
  validateBankDetails,
  validateBuilderProfile,
  validateLevelSubmission,
} from "@/config/app";
import { cn } from "@/lib/cn";
import "./dashboard.css";
import { RewardsSection } from "./RewardsSection";
import { WeeklyUpdatesSection } from "./WeeklyUpdatesSection";
import { ProjectPicker, ProjectsSection } from "./ProjectsSection";
import { DemoVideo, DEMO_VIDEOS } from "./DemoVideo";

const DRAFT_STORAGE_KEY = "mst-bp.draft.v1";
const VALID_TAB_IDS = new Set(DASHBOARD_TABS.map((t) => t.id));
const EMPTY_GTM_DRAFT = {
  built: "",
  nextUp: "",
  learnings: "",
  gtmProgress: "",
};

const LEVEL_STATUS_META = {
  locked: {
    label: "Locked",
    classes: "border-border bg-neutral text-muted",
  },
  current: {
    label: "In progress",
    classes: "border-accent/40 bg-accent/10 text-primary",
  },
  pending_review: {
    label: "Pending review",
    classes: "border-amber-soft/60 bg-amber-soft/15 text-warning",
  },
  done: {
    label: "Approved",
    classes: "border-mint-soft/60 bg-mint-soft/15 text-success",
  },
};

function parseHashTab(hashValue) {
  const clean = String(hashValue || "")
    .replace(/^#/, "")
    .trim();
  return VALID_TAB_IDS.has(clean) ? clean : "home";
}

function buildRequirementIndexMap(levelDef) {
  const milestones = Array.isArray(levelDef?.milestones)
    ? levelDef.milestones
    : [];
  const flatReqs = Array.isArray(levelDef?.requirements)
    ? levelDef.requirements
    : [];
  if (milestones.length === 0) {
    return [
      {
        id: "all",
        title: "Level requirements",
        items: flatReqs.map((text, idx) => ({ text, index: idx })),
        fields: Array.isArray(levelDef?.fields) ? levelDef.fields : [],
      },
    ];
  }

  let cursor = 0;
  return milestones.map((m) => {
    const reqs = Array.isArray(m.requirements) ? m.requirements : [];
    const items = reqs.map((text) => {
      const matchedIdx = flatReqs.indexOf(text, cursor);
      const index = matchedIdx >= 0 ? matchedIdx : cursor;
      cursor = index + 1;
      return { text, index };
    });
    return {
      id: m.id,
      title: m.title,
      items,
      fields: Array.isArray(m.fields) ? m.fields : [],
    };
  });
}

const st_label = (st) =>
  !st
    ? ""
    : st.id === "all" || st.id === "submit"
      ? st.title
      : `${st.id} — ${st.title}`;

export default function BuilderPortalPage() {
  const router = useRouter();
  const tabBaseId = useId();
  const tabRefs = useRef({});

  const [activeTab, setActiveTab] = useState("home");
  const [authStatus, setAuthStatus] = useState("checking"); // checking | unauthenticated | authenticated
  const [authMode, setAuthMode] = useState("login"); // login | signup
  const [authForm, setAuthForm] = useState({
    founderName: "",
    email: "",
    password: "",
  });
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const googleBtnRef = useRef(null);
  const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

  const [project, setProject] = useState(null);
  // All projects the founder owns or joined; the active one drives every view.
  const [myProjects, setMyProjects] = useState([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState("");
  const [switchingProject, setSwitchingProject] = useState(false);
  const [levelDefs, setLevelDefs] = useState([]);
  const [loadError, setLoadError] = useState("");
  const [teamRefreshError, setTeamRefreshError] = useState("");
  const [editingTeam, setEditingTeam] = useState(false);
  const [editTeamName, setEditTeamName] = useState("");
  const [editTeamMembersList, setEditTeamMembersList] = useState([]);
  const [teamEditError, setTeamEditError] = useState("");
  const [teamEditSaving, setTeamEditSaving] = useState(false);
  const [joinCodeParam, setJoinCodeParam] = useState("");
  const { toasts, showToast, dismiss } = useToasts();

  // Onboarding (team & project)
  const [teamForm, setTeamForm] = useState({ teamName: "", teamMembers: "" });
  const [projectForm, setProjectForm] = useState({
    projectName: "",
    category: "",
    projectDescription: "",
  });
  const [setupError, setSetupError] = useState("");
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  // Level submission state
  const [selectedLevelId, setSelectedLevelId] = useState(1);
  const [checksByLevel, setChecksByLevel] = useState({});
  const [dataByLevel, setDataByLevel] = useState({});
  const [levelErrors, setLevelErrors] = useState({});
  // Current milestone step (M1, M2, …) per level in the submission wizard.
  const [levelStepById, setLevelStepById] = useState({});
  const [levelSubmitting, setLevelSubmitting] = useState(false);

  // GTM local draft state
  const [gtmDraft, setGtmDraft] = useState(EMPTY_GTM_DRAFT);
  const [draftHydrated, setDraftHydrated] = useState(false);

  // Builder profile form state (PATCH /api/profile)
  const [profileForm, setProfileForm] = useState({
    fullName: "",
    phone: "",
    profilePictureUrl: "",
    bio: "",
    city: "",
    country: "",
    skills: "",
    experience: "",
    linkedinUrl: "",
    xUrl: "",
    githubUrl: "",
    portfolioUrl: "",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // Banking details state (PATCH /api/profile -> bankDetails + walletAddress)
  const [bankForm, setBankForm] = useState({
    accountHolderName: "",
    accountNumber: "",
    ifscCode: "",
    bankName: "",
    branchName: "",
    walletAddress: "",
  });
  const [bankErrors, setBankErrors] = useState({});
  const [bankSaving, setBankSaving] = useState(false);
  const [bankSaved, setBankSaved] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (typeof window !== "undefined") {
        const joinParam = new URLSearchParams(window.location.search).get(
          "join",
        );
        if (joinParam) {
          setJoinCodeParam(joinParam.trim().toUpperCase());
          // Invite links open the tab that holds the join form.
          if (!window.location.hash) window.location.hash = "team";
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const hydrateFormFromProject = useCallback((proj) => {
    if (!proj || !Array.isArray(proj.levels)) return;
    const nextChecks = {};
    const nextData = {};
    for (const lvl of proj.levels) {
      nextChecks[lvl.levelId] = Array.isArray(lvl.checks)
        ? [...lvl.checks]
        : [];
      nextData[lvl.levelId] =
        lvl.data && typeof lvl.data === "object" ? { ...lvl.data } : {};
    }
    setChecksByLevel(nextChecks);
    setDataByLevel(nextData);
    const current =
      proj.levels.find((l) => l.status === "current") ||
      proj.levels.find((l) => l.status === "pending_review") ||
      proj.levels[0];
    if (current) setSelectedLevelId(current.levelId);

    const prof = proj.profile || {};
    setProfileForm({
      fullName: prof.fullName || proj.founderName || "",
      phone: prof.phone || "",
      profilePictureUrl: prof.profilePictureUrl || "",
      bio: prof.bio || "",
      city: prof.location?.city || "",
      country: prof.location?.country || "",
      skills: Array.isArray(prof.skills) ? prof.skills.join(", ") : "",
      experience: prof.experience || "",
      linkedinUrl: prof.linkedinUrl || "",
      xUrl: prof.xUrl || "",
      githubUrl: prof.githubUrl || "",
      portfolioUrl: prof.portfolioUrl || "",
    });
    const hasSavedProfile = Boolean(
      prof.phone ||
      prof.profilePictureUrl ||
      prof.bio ||
      prof.location?.city ||
      prof.location?.country ||
      (Array.isArray(prof.skills) && prof.skills.length > 0) ||
      prof.experience ||
      prof.linkedinUrl ||
      prof.xUrl ||
      prof.githubUrl ||
      prof.portfolioUrl,
    );
    setProfileSaved(hasSavedProfile);

    const bank = prof.bankDetails || {};
    setBankForm({
      accountHolderName: bank.accountHolderName || "",
      accountNumber: bank.accountNumber || "",
      ifscCode: bank.ifscCode || "",
      bankName: bank.bankName || "",
      branchName: bank.branchName || "",
      walletAddress: prof.walletAddress || "",
    });
    const hasSavedBank = Boolean(
      bank.accountHolderName ||
      bank.accountNumber ||
      bank.ifscCode ||
      bank.bankName ||
      bank.branchName ||
      prof.walletAddress,
    );
    setBankSaved(hasSavedBank);
  }, []);

  // Bootstrap session + levels on mount
  useEffect(() => {
    let cancelled = false;
    const token = getAuthToken();

    getProgramLevels()
      .then((lvlRes) => {
        if (!cancelled && Array.isArray(lvlRes.levels)) {
          setLevelDefs(lvlRes.levels);
        }
      })
      .catch(() => {
        // Handled if portal fails
      });

    if (!token) {
      void Promise.resolve().then(() => {
        if (!cancelled) setAuthStatus("unauthenticated");
      });
      return () => {
        cancelled = true;
      };
    }

    getCurrentProject()
      .catch((err) => {
        if (err && err.status === 404) {
          setActiveProjectId(null);
          return getCurrentProject();
        }
        throw err;
      })
      .then((res) => {
        if (cancelled) return;
        setProject(res.project);
        hydrateFormFromProject(res.project);
        setAuthStatus("authenticated");
        setLoadError("");
      })
      .catch((err) => {
        if (cancelled) return;
        if (err && err.status === 401) {
          setAuthStatus("unauthenticated");
          setAuthError("Your session expired. Please log in again.");
        } else {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Could not connect to MST Startup Builder API.",
          );
          setAuthStatus("authenticated");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [hydrateFormFromProject]);

  // Sync active tab with URL hash
  useEffect(() => {
    const syncFromHash = () => {
      setActiveTab(parseHashTab(window.location.hash));
    };
    const t = setTimeout(syncFromHash, 0);
    window.addEventListener("hashchange", syncFromHash);
    return () => {
      clearTimeout(t);
      window.removeEventListener("hashchange", syncFromHash);
    };
  }, []);

  // Load saved GTM draft
  useEffect(() => {
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            setGtmDraft({
              built: typeof parsed.built === "string" ? parsed.built : "",
              nextUp: typeof parsed.nextUp === "string" ? parsed.nextUp : "",
              learnings:
                typeof parsed.learnings === "string" ? parsed.learnings : "",
              gtmProgress:
                typeof parsed.gtmProgress === "string"
                  ? parsed.gtmProgress
                  : "",
            });
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        setDraftHydrated(true);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!draftHydrated) return;
    try {
      const hasContent = Object.values(gtmDraft).some((v) => v.length > 0);
      if (hasContent) {
        window.localStorage.setItem(
          DRAFT_STORAGE_KEY,
          JSON.stringify(gtmDraft),
        );
      } else {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, [draftHydrated, gtmDraft]);

  const scrolledProgramLevelsRef = useRef(false);
  useEffect(() => {
    if (scrolledProgramLevelsRef.current) return;
    if (authStatus !== "authenticated" || !project || activeTab !== "home") {
      return;
    }
    if (typeof window === "undefined") return;
    const section = new URLSearchParams(window.location.search).get("section");
    if (section !== "program-levels") return;
    const el = document.getElementById("program-levels");
    if (!el) return;
    scrolledProgramLevelsRef.current = true;
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [authStatus, project, activeTab]);

  const selectTab = useCallback((nextTabId, focusTab = false) => {
    const valid = VALID_TAB_IDS.has(nextTabId) ? nextTabId : "home";
    setActiveTab(valid);
    if (typeof window !== "undefined" && window.location.hash !== `#${valid}`) {
      window.location.hash = valid;
    }
    const el = tabRefs.current[valid];
    if (el) {
      el.scrollIntoView({ inline: "nearest", block: "nearest" });
      if (focusTab) el.focus();
    }
  }, []);

  const handleTabKeyDown = (e, currentIdx) => {
    let targetIdx = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      targetIdx = (currentIdx + 1) % DASHBOARD_TABS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      targetIdx =
        (currentIdx - 1 + DASHBOARD_TABS.length) % DASHBOARD_TABS.length;
    } else if (e.key === "Home") {
      targetIdx = 0;
    } else if (e.key === "End") {
      targetIdx = DASHBOARD_TABS.length - 1;
    }
    if (targetIdx !== null) {
      e.preventDefault();
      const targetTab = DASHBOARD_TABS[targetIdx];
      if (targetTab) selectTab(targetTab.id, true);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    const email = authForm.email.trim();
    const password = authForm.password;
    const founderName = authForm.founderName.trim();

    if (authMode === "signup" && founderName.length < 2) {
      setAuthError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      setAuthError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setAuthError("Password must be at least 8 characters.");
      return;
    }

    setAuthSubmitting(true);
    try {
      const res =
        authMode === "signup"
          ? await signupFounder({ founderName, email, password })
          : await loginFounder({ email, password });

      setProject(res.project);
      hydrateFormFromProject(res.project);
      setAuthStatus("authenticated");
      setLoadError("");

      if (levelDefs.length === 0) {
        try {
          const lvlRes = await getProgramLevels();
          if (Array.isArray(lvlRes.levels)) setLevelDefs(lvlRes.levels);
        } catch {
          // Non-fatal
        }
      }
      showToast(
        authMode === "signup"
          ? `Welcome, ${res.project.founderName}`
          : `Welcome back, ${res.project.founderName}`,
      );
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Authentication failed.",
      );
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleGoogleCredential = useCallback(
    async (response) => {
      const credential = response?.credential;
      if (!credential) {
        setAuthError("Google did not return an ID token.");
        return;
      }
      setAuthError("");
      setAuthSubmitting(true);
      try {
        const res = await loginWithGoogle(credential);
        setProject(res.project);
        hydrateFormFromProject(res.project);
        setAuthStatus("authenticated");
        setLoadError("");

        if (levelDefs.length === 0) {
          try {
            const lvlRes = await getProgramLevels();
            if (Array.isArray(lvlRes.levels)) setLevelDefs(lvlRes.levels);
          } catch {
            // Non-fatal
          }
        }
        showToast(
          `Signed in with Google as ${res.project?.founderName || "Founder"}`,
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : "";
        if (/not configured/i.test(message))
          console.error(
            "Google sign-in: the API server has no GOOGLE_CLIENT_ID. Set it to the same OAuth client ID as NEXT_PUBLIC_GOOGLE_CLIENT_ID.",
          );
        // Server setup errors are not something a visitor can act on.
        setAuthError(
          !message || /not configured/i.test(message)
            ? "Google sign-in isn’t available right now. Please use your email and password."
            : message,
        );
      } finally {
        setAuthSubmitting(false);
      }
    },
    [hydrateFormFromProject, levelDefs.length, showToast],
  );

  useEffect(() => {
    if (authStatus !== "unauthenticated" || !googleClientId) return;
    let cancelled = false;

    const renderGoogleButton = () => {
      if (cancelled || !googleBtnRef.current) return;
      const gsi = window.google?.accounts?.id;
      if (!gsi) return;
      gsi.initialize({
        client_id: googleClientId,
        callback: handleGoogleCredential,
      });
      googleBtnRef.current.innerHTML = "";
      gsi.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        shape: "pill",
        // Google accepts 200–400px; fit narrow phones.
        width: Math.max(
          200,
          Math.min(360, googleBtnRef.current.clientWidth || 360),
        ),
        text: "continue_with",
      });
    };

    if (window.google?.accounts?.id) {
      renderGoogleButton();
      return () => {
        cancelled = true;
      };
    }

    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    );
    if (existing) {
      existing.addEventListener("load", renderGoogleButton);
      return () => {
        cancelled = true;
        existing.removeEventListener("load", renderGoogleButton);
      };
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", renderGoogleButton);
    script.addEventListener("error", () => {
      script.remove();
      if (!cancelled) {
        setAuthError(
          "Google sign-in couldn’t load. Please use your email and password.",
        );
      }
    });
    document.head.appendChild(script);

    return () => {
      cancelled = true;
      script.removeEventListener("load", renderGoogleButton);
    };
  }, [authStatus, googleClientId, handleGoogleCredential]);

  const handleLogout = async (allDevices = false) => {
    await logoutFounder({ allDevices });
    setProject(null);
    setAuthStatus("unauthenticated");
    setAuthError("");
    setAuthForm({ founderName: "", email: "", password: "" });
    showToast("Signed out.");
  };

  // Refreshes server data only. Rehydrating the forms here would discard
  // unsaved submission and profile drafts.
  const refreshTeamAndProject = useCallback(async () => {
    setTeamRefreshError("");
    try {
      const meRes = await getCurrentProject();
      if (meRes?.project) {
        setProject(meRes.project);
      }
      return true;
    } catch (err) {
      if (err && err.status === 401) {
        setAuthStatus("unauthenticated");
      } else {
        setTeamRefreshError(
          err instanceof Error
            ? err.message
            : "Unable to fetch team and project details.",
        );
      }
      return false;
    }
  }, []);

  const loadMyProjects = useCallback(async () => {
    setProjectsLoading(true);
    try {
      setMyProjects(await listMyProjects());
      setProjectsError("");
    } catch (err) {
      if (err && err.status === 401) setAuthStatus("unauthenticated");
      else
        setProjectsError(
          err instanceof Error ? err.message : "Could not load your projects.",
        );
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  // Keep the stored active project in step with the project on screen, and
  // load the project list once signed in.
  const activeProjectId = project?.projectId || null;
  useEffect(() => {
    if (activeProjectId) setActiveProjectId(activeProjectId);
  }, [activeProjectId]);
  useEffect(() => {
    if (authStatus !== "authenticated") return;
    const t = setTimeout(() => void loadMyProjects(), 0);
    return () => clearTimeout(t);
  }, [authStatus, loadMyProjects]);

  const switchProject = useCallback(
    async (projectId) => {
      if (!projectId || projectId === activeProjectId) return;
      setSwitchingProject(true);
      try {
        const res = await getCurrentProject(projectId);
        setActiveProjectId(projectId);
        setProject(res.project);
        hydrateFormFromProject(res.project);
        setLevelErrors({});
        showToast(`Switched to ${res.project?.projectName || "project"}.`);
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : "Could not switch project.",
        );
      } finally {
        setSwitchingProject(false);
      }
    },
    [activeProjectId, hydrateFormFromProject, showToast],
  );

  // Returns an error message, or "" on success.
  const handleCreateProject = useCallback(
    async (form) => {
      try {
        const res = await createProject(form);
        const created = res?.project;
        await loadMyProjects();
        if (created?.projectId) {
          setActiveProjectId(created.projectId);
          setProject(created);
          hydrateFormFromProject(created);
        }
        showToast(
          `Project "${created?.projectName || form.projectName}" created and set as active.`,
        );
        return "";
      } catch (err) {
        return err instanceof Error ? err.message : "Could not create project.";
      }
    },
    [hydrateFormFromProject, loadMyProjects, showToast],
  );

  // After joining by code: the joined project becomes the active one.
  const handleJoinedProject = useCallback(
    async (joined) => {
      setEditingTeam(false);
      await loadMyProjects();
      if (joined?.projectId) {
        setActiveProjectId(joined.projectId);
        setProject(joined);
        hydrateFormFromProject(joined);
      }
    },
    [hydrateFormFromProject, loadMyProjects],
  );

  // After leaving: fall back to the default (own) project.
  const handleLeftProject = useCallback(async () => {
    setActiveProjectId(null);
    try {
      const res = await getCurrentProject(null);
      setProject(res.project);
      hydrateFormFromProject(res.project);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not reload.");
    }
    await loadMyProjects();
  }, [hydrateFormFromProject, loadMyProjects, showToast]);

  const expireSession = useCallback(() => {
    setAuthStatus("unauthenticated");
    setAuthError("Your session expired. Please log in again.");
  }, []);

  const openTeamEditor = () => {
    setEditTeamName(project?.teamName || "");
    const existing = Array.isArray(project?.teamMembers)
      ? project.teamMembers
      : [];
    setEditTeamMembersList(existing.length > 0 ? [...existing] : [""]);
    setTeamEditError("");
    setEditingTeam(true);
  };

  const handleUpdateTeam = async (e) => {
    e.preventDefault();
    setTeamEditError("");
    if (!editTeamName.trim()) {
      setTeamEditError("Team name is required.");
      return;
    }
    const members = editTeamMembersList
      .map((m) => String(m || "").trim())
      .filter(Boolean);
    setTeamEditSaving(true);
    try {
      const res = await saveTeamSetup({
        teamName: editTeamName.trim(),
        teamMembers: members,
      });
      if (res?.project) {
        setProject(res.project);
        hydrateFormFromProject(res.project);
      }
      setEditingTeam(false);
      showToast("Team details updated.");
    } catch (err) {
      setTeamEditError(
        err instanceof Error ? err.message : "Could not update team details.",
      );
    } finally {
      setTeamEditSaving(false);
    }
  };

  useEffect(() => {
    if (authStatus !== "authenticated" || activeTab !== "team") return;
    const timer = setTimeout(() => {
      void refreshTeamAndProject();
    }, 0);
    return () => clearTimeout(timer);
  }, [authStatus, activeTab, refreshTeamAndProject]);

  const handleRetryLoad = async () => {
    setLoadError("");
    setAuthStatus("checking");
    try {
      const [meRes, lvlRes] = await Promise.all([
        getCurrentProject(),
        getProgramLevels(),
      ]);
      setProject(meRes.project);
      hydrateFormFromProject(meRes.project);
      if (Array.isArray(lvlRes.levels)) setLevelDefs(lvlRes.levels);
      setAuthStatus("authenticated");
    } catch (err) {
      if (err && err.status === 401) {
        setAuthStatus("unauthenticated");
      } else {
        setLoadError(
          err instanceof Error ? err.message : "Unable to load project data.",
        );
        setAuthStatus("authenticated");
      }
    }
  };

  const handleSaveTeam = async (e) => {
    e.preventDefault();
    setSetupError("");
    if (!teamForm.teamName.trim()) {
      setSetupError("Team name is required.");
      return;
    }
    setSetupSubmitting(true);
    try {
      const res = await saveTeamSetup(teamForm);
      setProject(res.project);
      hydrateFormFromProject(res.project);
      showToast("Team registered.");
    } catch (err) {
      setSetupError(
        err instanceof Error ? err.message : "Failed to save team.",
      );
    } finally {
      setSetupSubmitting(false);
    }
  };

  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSetupError("");
    if (!projectForm.projectName.trim()) {
      setSetupError("Project name is required.");
      return;
    }
    setSetupSubmitting(true);
    try {
      const res = await saveProjectSetup(projectForm);
      setProject(res.project);
      hydrateFormFromProject(res.project);
      showToast("Project registered — Level 1 (Genesis) is now unlocked.");
    } catch (err) {
      setSetupError(
        err instanceof Error ? err.message : "Failed to save project.",
      );
    } finally {
      setSetupSubmitting(false);
    }
  };

  const handleToggleCheck = (levelId, reqIdx) => {
    setChecksByLevel((prev) => {
      const current = Array.isArray(prev[levelId]) ? prev[levelId] : [];
      const exists = current.includes(reqIdx);
      const next = exists
        ? current.filter((i) => i !== reqIdx)
        : [...current, reqIdx].sort((a, b) => a - b);
      return { ...prev, [levelId]: next };
    });
    setLevelErrors((prev) => {
      if (!prev._checks) return prev;
      const copy = { ...prev };
      delete copy._checks;
      return copy;
    });
  };

  const handleCheckAll = (levelId, count) => {
    setChecksByLevel((prev) => ({
      ...prev,
      [levelId]: Array.from({ length: count }, (_, i) => i),
    }));
    setLevelErrors((prev) => {
      if (!prev._checks) return prev;
      const copy = { ...prev };
      delete copy._checks;
      return copy;
    });
  };

  const handleFieldChange = (levelId, key, val) => {
    setDataByLevel((prev) => ({
      ...prev,
      [levelId]: {
        ...(prev[levelId] || {}),
        [key]: val,
      },
    }));
    setLevelErrors((prev) => {
      if (!prev[key]) return prev;
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleLevelSubmit = async (e, levelObj) => {
    e.preventDefault();
    const checks = checksByLevel[levelObj.levelId] || [];
    const data = dataByLevel[levelObj.levelId] || {};
    const errs = validateLevelSubmission(levelObj, checks, data);
    setLevelErrors(errs);
    if (Object.keys(errs).length > 0) {
      // Jump the wizard to the first milestone step with a problem.
      const groups = buildRequirementIndexMap(levelObj);
      const ids = groups.map((g) => g.id);
      let target = errs._checks ? 0 : -1;
      if (target < 0) {
        const bad = levelObj.fields.find((f) => errs[f.key]);
        const gi = bad ? ids.indexOf(bad.milestone) : -1;
        target = gi >= 0 ? gi : ids.length; // unmatched fields → final step
      }
      setLevelStepById((m) => ({ ...m, [levelObj.levelId]: target }));
      return;
    }

    setLevelSubmitting(true);
    try {
      const res = await submitLevel({
        levelId: levelObj.levelId,
        checks,
        data,
        projectId: project?.projectId,
      });
      setProject(res.project);
      hydrateFormFromProject(res.project);
      void loadMyProjects();
      showToast(
        `Level ${levelObj.levelId} (${levelObj.name}) submitted for review.`,
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Level submission failed.";
      setLevelErrors({ _submit: msg });
    } finally {
      setLevelSubmitting(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    const errs = validateBuilderProfile(profileForm);
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setProfileSaving(true);
    try {
      const skillsList = String(profileForm.skills || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await updateBuilderProfile({
        fullName: profileForm.fullName.trim(),
        phone: profileForm.phone.trim() || null,
        profilePictureUrl: profileForm.profilePictureUrl.trim() || null,
        bio: profileForm.bio.trim() || null,
        location: {
          city: profileForm.city.trim() || null,
          country: profileForm.country.trim() || null,
        },
        skills: skillsList,
        experience: profileForm.experience.trim() || null,
        linkedinUrl: profileForm.linkedinUrl.trim() || null,
        xUrl: profileForm.xUrl.trim() || null,
        githubUrl: profileForm.githubUrl.trim() || null,
        portfolioUrl: profileForm.portfolioUrl.trim() || null,
      });
      if (res.profile) {
        setProject((prev) =>
          prev
            ? {
                ...prev,
                founderName: res.profile.fullName || prev.founderName,
                profile: res.profile,
              }
            : prev,
        );
      }
      setProfileSaved(true);
      showToast(
        profileSaved ? "Builder profile updated." : "Builder profile saved.",
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not update profile.";
      setProfileErrors({ _submit: msg });
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSaveBankDetails = async (e) => {
    e.preventDefault();
    const errs = validateBankDetails(bankForm);
    setBankErrors(errs);
    if (Object.keys(errs).length > 0) {
      return;
    }

    setBankSaving(true);
    try {
      const res = await updateBuilderProfile({
        walletAddress: bankForm.walletAddress.trim() || null,
        bankDetails: {
          accountHolderName: bankForm.accountHolderName.trim() || null,
          accountNumber: bankForm.accountNumber.trim() || null,
          ifscCode: bankForm.ifscCode.trim().toUpperCase() || null,
          bankName: bankForm.bankName.trim() || null,
          branchName: bankForm.branchName.trim() || null,
        },
      });
      if (res.profile) {
        setProject((prev) =>
          prev
            ? {
                ...prev,
                profile: res.profile,
              }
            : prev,
        );
      }
      setBankSaved(true);
      showToast(
        bankSaved ? "Banking details updated." : "Banking details saved.",
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not save banking details.";
      setBankErrors({ _submit: msg });
    } finally {
      setBankSaving(false);
    }
  };

  const vm = project ? buildPortalViewModel(project, levelDefs) : null;
  const selectedLevel =
    vm?.mergedLevels.find((l) => l.levelId === selectedLevelId) ||
    vm?.activeLevel ||
    null;
  // Role comes from the backend: "owner" in startups you created, "member"
  // in projects you joined by code. Members get member access only.
  const isTeamMember = project?.role === "member";
  const displayProject = project;
  const activeProjectInfo =
    myProjects.find((p) => p.projectId === project?.projectId) || null;
  const needsTeam = Boolean(project && !project.teamName && !isTeamMember);
  const needsProject = Boolean(
    project && project.teamName && !project.projectName && !isTeamMember,
  );

  return (
    <div className="db-dark text-primary fixed inset-0 overflow-y-auto font-sans">
      {/* Slim Top Bar */}
      <header className="border-border db-header border-b">
        <div className="db-shell flex min-h-16 items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => router.push(ROUTES.home)}
            className="hero-brand focus-visible:outline-accent text-left focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            <LogoIcon className="text-primary" width={38} height={32} />
            <div className="hero-brand-text max-[420px]:hidden">
              <span className="hero-brand-title !text-primary">
                MST BLOCKCHAIN
              </span>
              <span className="hero-brand-sub !text-muted">
                STARTUP BUILDER
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={() => router.push(ROUTES.home)}
              className="db-btn"
            >
              Back to site
            </button>
            {authStatus === "authenticated" && project && (
              <>
                {isTeamMember && (
                  <span className="border-border bg-neutral text-primary inline-flex items-center rounded-full border px-3 py-1 font-mono text-[11px] font-semibold">
                    Team Member
                  </span>
                )}
                <span className="border-border bg-neutral text-primary hidden items-center gap-2 rounded-full border px-3.5 py-2 font-mono text-xs sm:inline-flex">
                  <span
                    className="bg-success h-2 w-2 rounded-full"
                    aria-hidden="true"
                  />
                  {project.builderId || project.founderEmail}
                </span>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="db-btn"
                >
                  Sign out
                </button>
                <button
                  type="button"
                  onClick={() => void handleLogout(true)}
                  className="db-btn hidden sm:inline-flex"
                  title="Revoke your session on every device"
                >
                  Sign out everywhere
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* UNAUTHENTICATED: SIGN IN / CREATE ACCOUNT GATE */}
      {authStatus === "unauthenticated" && (
        <main className="mx-auto max-w-md px-4 py-14 sm:px-6">
          <div className="border-border bg-surface rounded-[12px] border p-6 sm:p-8">
            <span className="db-eyebrow">Builder portal</span>
            <h1 className="db-title mt-2">
              {authMode === "login"
                ? "Sign in to your startup"
                : "Create your founder account"}
            </h1>
            <p className="text-muted mt-1.5 text-sm">
              Access your 7-level MST Startup Builder progress, submissions, and
              rewards.
            </p>

            <div className="border-border bg-neutral mt-5 grid grid-cols-2 gap-2 rounded-full border p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                }}
                className={cn(
                  "min-h-9 rounded-full text-xs font-semibold transition-colors",
                  authMode === "login"
                    ? "bg-primary text-void"
                    : "text-muted hover:text-primary",
                )}
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("signup");
                  setAuthError("");
                }}
                className={cn(
                  "min-h-9 rounded-full text-xs font-semibold transition-colors",
                  authMode === "signup"
                    ? "bg-primary text-void"
                    : "text-muted hover:text-primary",
                )}
              >
                Create account
              </button>
            </div>

            {authError && (
              <div
                role="alert"
                className="border-rose-soft/60 bg-rose-soft/15 text-error mt-4 rounded-md border p-3 text-xs"
              >
                {authError}
              </div>
            )}

            <form
              onSubmit={handleAuthSubmit}
              noValidate
              className="mt-5 space-y-4"
            >
              {authMode === "signup" && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="text-primary block text-xs font-semibold"
                  >
                    Founder full name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={authForm.founderName}
                    onChange={(e) =>
                      setAuthForm((p) => ({
                        ...p,
                        founderName: e.target.value,
                      }))
                    }
                    placeholder="Ada Lovelace"
                    className="db-input mt-1.5 w-full"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="text-primary block text-xs font-semibold"
                >
                  Email address
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={authForm.email}
                  onChange={(e) =>
                    setAuthForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="founder@startup.xyz"
                  className="db-input mt-1.5 w-full"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="text-primary block text-xs font-semibold"
                >
                  Password {authMode === "signup" && "(min 8 characters)"}
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  value={authForm.password}
                  onChange={(e) =>
                    setAuthForm((p) => ({ ...p, password: e.target.value }))
                  }
                  placeholder="••••••••"
                  className="db-input mt-1.5 w-full"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="db-btn db-btn-primary w-full"
              >
                {authSubmitting
                  ? "Please wait…"
                  : authMode === "login"
                    ? "Sign in to Dashboard →"
                    : "Create account & continue →"}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="bg-border h-px flex-1" />
              <span className="text-muted font-mono text-[10px] font-semibold tracking-wider uppercase">
                or
              </span>
              <div className="bg-border h-px flex-1" />
            </div>

            {googleClientId ? (
              <div
                ref={googleBtnRef}
                className="flex min-h-11 w-full items-center justify-center"
              />
            ) : (
              <button
                type="button"
                disabled={authSubmitting}
                onClick={() =>
                  setAuthError(
                    "Google sign-in isn’t available right now. Please use your email and password.",
                  )
                }
                className="db-btn w-full"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.15 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.03 14.02A7.18 7.18 0 0 1 4.65 12c0-.7.13-1.39.38-2.02V6.84H1.03A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.03 5.16l4-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.03 6.84l4 3.14C6.01 6.94 8.76 4.75 12 4.75Z"
                  />
                </svg>
                Continue with Google
              </button>
            )}
          </div>
        </main>
      )}

      {/* CHECKING SESSION */}
      {authStatus === "checking" && (
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <DashboardSkeleton />
        </main>
      )}

      {/* AUTHENTICATED PORTAL */}
      {authStatus === "authenticated" && (
        <>
          <div className={cn("db-shell db-layout", vm && "has-nav")}>
            {vm && (
              <aside className="db-side">
                <div className="db-side-head">
                  <p className="text-primary truncate text-sm font-semibold">
                    {project.projectName || "Setup required"}
                  </p>
                  <p className="text-muted mt-0.5 text-xs">
                    {project.certified
                      ? "Certified Pioneer"
                      : `Level 0${vm.activeLevel.levelId} · ${vm.activeLevel.ocean}`}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Builder Portal sections"
                  className="db-nav"
                >
                  {DASHBOARD_TABS.map((tab, idx) => {
                    const isSelected = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabRefs.current[tab.id] = el;
                        }}
                        id={`${tabBaseId}-tab-${tab.id}`}
                        role="tab"
                        type="button"
                        aria-selected={isSelected}
                        aria-controls={`${tabBaseId}-panel-${tab.id}`}
                        tabIndex={isSelected ? 0 : -1}
                        onClick={() => selectTab(tab.id)}
                        onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      >
                        <span className="hidden sm:inline">{tab.label}</span>
                        <span className="sm:hidden">{tab.short}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="db-side-foot">
                  <button
                    type="button"
                    onClick={() =>
                      router.push(ROUTES.globe(vm.activeLevel.index))
                    }
                    className="db-btn w-full"
                  >
                    View on 3D Globe →
                  </button>
                </div>
              </aside>
            )}

            <main className="db-main">
              {loadError && (
                <section className="border-border bg-surface rounded-[12px] border p-6 sm:p-8">
                  <span className="db-eyebrow !text-error">
                    Connection error
                  </span>
                  <h1 className="db-title mt-2">
                    Could not load your builder workspace
                  </h1>
                  <p className="text-muted mt-2 max-w-xl text-sm leading-relaxed">
                    {loadError}
                  </p>
                  <button
                    type="button"
                    onClick={() => void handleRetryLoad()}
                    className="db-btn db-btn-primary mt-5"
                  >
                    Retry
                  </button>
                </section>
              )}

              {!loadError && vm && (
                <div
                  id={`${tabBaseId}-panel-${activeTab}`}
                  role="tabpanel"
                  aria-labelledby={`${tabBaseId}-tab-${activeTab}`}
                  key={activeTab}
                  className="motion-safe:animate-[heroFadeUp_220ms_ease-out]"
                >
                  {/* HOW-IT-WORKS DEMO VIDEO (home) */}
                  {activeTab === "home" && (
                    <DemoVideo
                      url={DEMO_VIDEOS.home}
                      eyebrow="Getting started"
                      title="How MST Startup Builder works"
                      description="A walkthrough of registering your team, submitting each level, review, and rewards."
                    />
                  )}

                  {/* ONBOARDING BANNER IF TEAM OR PROJECT NOT SET */}
                  {(needsTeam || needsProject) &&
                    (activeTab === "home" || activeTab === "team") && (
                      <section className="border-primary bg-surface mb-6 rounded-[12px] border p-6">
                        <span className="db-eyebrow">Onboarding</span>
                        <h2 className="text-primary mt-1 text-lg font-semibold">
                          {needsTeam
                            ? "Step 1: Register your team"
                            : "Step 2: Register your project"}
                        </h2>
                        <p className="text-muted mt-1 text-sm">
                          Naming both your team and project unlocks Level 1
                          (Genesis).
                        </p>

                        {setupError && (
                          <p className="text-error mt-3 text-xs" role="alert">
                            {setupError}
                          </p>
                        )}

                        {needsTeam ? (
                          <form
                            onSubmit={handleSaveTeam}
                            className="mt-4 grid gap-4 sm:grid-cols-2"
                          >
                            <div>
                              <label
                                htmlFor="setup-team"
                                className="text-primary block text-xs font-semibold"
                              >
                                Team name
                              </label>
                              <input
                                id="setup-team"
                                type="text"
                                required
                                value={teamForm.teamName}
                                onChange={(e) =>
                                  setTeamForm((p) => ({
                                    ...p,
                                    teamName: e.target.value,
                                  }))
                                }
                                placeholder="Tidewater Labs"
                                className="db-input mt-1.5 w-full"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="setup-members"
                                className="text-primary block text-xs font-semibold"
                              >
                                Team members (comma-separated)
                              </label>
                              <input
                                id="setup-members"
                                type="text"
                                value={teamForm.teamMembers}
                                onChange={(e) =>
                                  setTeamForm((p) => ({
                                    ...p,
                                    teamMembers: e.target.value,
                                  }))
                                }
                                placeholder="Ada Lovelace, Charles Babbage"
                                className="db-input mt-1.5 w-full"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <button
                                type="submit"
                                disabled={setupSubmitting}
                                className="db-btn db-btn-primary"
                              >
                                {setupSubmitting
                                  ? "Saving team…"
                                  : "Save team & continue →"}
                              </button>
                            </div>
                          </form>
                        ) : (
                          <form
                            onSubmit={handleSaveProject}
                            className="mt-4 grid gap-4 sm:grid-cols-2"
                          >
                            <div>
                              <label
                                htmlFor="setup-project"
                                className="text-primary block text-xs font-semibold"
                              >
                                Project name
                              </label>
                              <input
                                id="setup-project"
                                type="text"
                                required
                                value={projectForm.projectName}
                                onChange={(e) =>
                                  setProjectForm((p) => ({
                                    ...p,
                                    projectName: e.target.value,
                                  }))
                                }
                                placeholder="ChainPay"
                                className="db-input mt-1.5 w-full"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="setup-category"
                                className="text-primary block text-xs font-semibold"
                              >
                                Category (optional)
                              </label>
                              <input
                                id="setup-category"
                                type="text"
                                value={projectForm.category}
                                onChange={(e) =>
                                  setProjectForm((p) => ({
                                    ...p,
                                    category: e.target.value,
                                  }))
                                }
                                placeholder="DeFi / Agentic Blockchain / RWA"
                                className="db-input mt-1.5 w-full"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <button
                                type="submit"
                                disabled={setupSubmitting}
                                className="db-btn db-btn-primary"
                              >
                                {setupSubmitting
                                  ? "Unlocking Level 1…"
                                  : "Register project & unlock Genesis →"}
                              </button>
                            </div>
                          </form>
                        )}
                      </section>
                    )}

                  {needsTeam && activeTab === "team" && (
                    <div className="mb-6">
                      <JoinTeamCard
                        initialCode={joinCodeParam}
                        onJoined={handleJoinedProject}
                        showToast={showToast}
                      />
                    </div>
                  )}

                  {/* TAB 1: DASHBOARD HOME */}
                  {activeTab === "home" && (
                    <div className="space-y-6">
                      <section>
                        <h1 className="db-title">
                          Welcome back, {project.founderName}
                        </h1>
                        <p className="text-muted mt-1.5 text-sm">
                          {displayProject.teamName
                            ? `Team ${displayProject.teamName} · ${displayProject.projectName || "Project pending"}`
                            : "Complete team and project setup to unlock Level 01 (Genesis)."}
                        </p>
                      </section>

                      <div className="grid gap-4 lg:grid-cols-12">
                        <section className="db-hero rounded-[12px] border p-6 text-white lg:col-span-7">
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <span className="db-eyebrow !text-white/70">
                                Current voyage
                              </span>
                              <h2 className="font-display mt-1.5 text-2xl font-bold text-white">
                                Level 0{vm.activeLevel.levelId} ·{" "}
                                {vm.activeLevel.ocean} ({vm.activeLevel.name})
                              </h2>
                            </div>
                            <span className="font-mono text-xs text-white/70 tabular-nums">
                              {vm.activeLevel.coords}
                            </span>
                          </div>

                          <div className="mt-6">
                            <SevenSegmentTrack
                              levels={vm.mergedLevels}
                              darkSurface
                            />
                            <div className="mt-2.5 flex items-center justify-between font-mono text-xs text-white/70 tabular-nums">
                              <span>
                                {vm.unlockedCount} of 7 levels unlocked ·{" "}
                                {vm.doneCount} approved
                              </span>
                              <span style={{ color: vm.activeLevel.hue }}>
                                {vm.activeLevel.badge}
                              </span>
                            </div>
                          </div>

                          <div className="mt-6 flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLevelId(vm.activeLevel.levelId);
                                selectTab("milestones");
                              }}
                              className="text-void inline-flex min-h-10 items-center rounded-full bg-white px-5 text-xs font-semibold transition-opacity hover:opacity-90"
                            >
                              Open Level 0{vm.activeLevel.levelId} submission →
                            </button>
                            <button
                              type="button"
                              onClick={() => selectTab("journey")}
                              className="inline-flex min-h-10 items-center rounded-full border border-white/20 px-4 text-xs font-semibold text-white transition-colors hover:border-white/50"
                            >
                              View 7 oceans
                            </button>
                          </div>
                        </section>

                        <div className="db-stats lg:col-span-5 lg:!grid-cols-1">
                          <StatTile
                            label="Levels approved"
                            value={`${vm.doneCount} / 7`}
                            sub={
                              vm.pendingCount > 0
                                ? `${vm.pendingCount} level awaiting admin review`
                                : `${vm.rewardedCount} reward(s) issued`
                            }
                          />
                          <StatTile
                            label="Badges earned"
                            value={String((project.badges || []).length)}
                            sub={
                              (project.badges || []).length > 0
                                ? project.badges.join(" · ")
                                : "Approve Level 1 to earn Genesis badge"
                            }
                          />
                        </div>
                      </div>

                      {/* All 7 Levels Progress List + Recent Activity */}
                      <div className="grid gap-6 lg:grid-cols-12">
                        <section
                          id="program-levels"
                          className="border-border bg-surface rounded-[12px] border p-5 sm:p-6 lg:col-span-7"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="db-eyebrow">Program levels</span>
                            <span className="text-muted font-mono text-xs">
                              {project.builderId || "Founder"}
                            </span>
                          </div>

                          <div className="divide-border mt-4 divide-y">
                            {vm.mergedLevels.map((lvl) => (
                              <div
                                key={lvl.levelId}
                                className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                              >
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-muted font-mono text-xs font-semibold">
                                      0{lvl.levelId}
                                    </span>
                                    <span className="text-primary text-sm font-semibold">
                                      {lvl.ocean} · {lvl.name}
                                    </span>
                                    <StatusChip status={lvl.status} />
                                    {lvl.rewarded && (
                                      <span className="border-mint-soft/60 bg-mint-soft/15 text-success rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold">
                                        Rewarded
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-muted mt-1 text-xs">
                                    {lvl.rejectionReason
                                      ? `Reviewer feedback: ${lvl.rejectionReason}`
                                      : lvl.objective}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedLevelId(lvl.levelId);
                                    setLevelErrors({});
                                    selectTab("milestones");
                                  }}
                                  className="db-btn shrink-0"
                                >
                                  {lvl.status === "current"
                                    ? "Submit"
                                    : "Inspect"}
                                </button>
                              </div>
                            ))}
                          </div>
                        </section>

                        <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6 lg:col-span-5">
                          <span className="db-eyebrow">Recent activity</span>
                          {vm.recentActivity.length === 0 ? (
                            <p className="text-muted mt-3 text-xs">
                              No submissions or review updates recorded yet.
                            </p>
                          ) : (
                            <ol className="border-border mt-4 space-y-3 border-l pl-4">
                              {vm.recentActivity.map((item) => (
                                <li key={item.id} className="relative">
                                  <span
                                    className="bg-primary absolute top-1.5 -left-[21px] h-2 w-2 rounded-full"
                                    aria-hidden="true"
                                  />
                                  <div className="flex items-baseline justify-between gap-2">
                                    <span className="text-primary text-xs font-semibold">
                                      {item.title}
                                    </span>
                                    <span className="text-muted shrink-0 font-mono text-[11px]">
                                      {item.date}
                                    </span>
                                  </div>
                                  <p className="text-muted mt-0.5 text-xs">
                                    {item.detail}
                                  </p>
                                </li>
                              ))}
                            </ol>
                          )}
                        </section>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: MILESTONES & SUBMISSIONS */}
                  {activeTab === "milestones" && selectedLevel && (
                    <div className="space-y-6">
                      <section>
                        <h1 className="db-title">
                          Level deliverables &amp; submissions
                        </h1>
                        <p className="text-muted mt-1.5 text-sm">
                          Complete every requirement checklist item and submit
                          the required proof fields for MST admin review.
                        </p>
                        <div className="mt-4">
                          <ProjectPicker
                            projects={myProjects}
                            activeProjectId={activeProjectId}
                            onSwitch={(id) => void switchProject(id)}
                            disabled={switchingProject || levelSubmitting}
                            label="Submitting for project"
                          />
                        </div>
                      </section>

                      <div className="grid gap-6 lg:grid-cols-12">
                        {/* Left: Level Switcher + Review & Reward Status */}
                        <div className="space-y-3 lg:col-span-4">
                          {vm.mergedLevels.map((lvl) => {
                            const isSelected =
                              lvl.levelId === selectedLevel.levelId;
                            return (
                              <button
                                key={lvl.levelId}
                                type="button"
                                onClick={() => {
                                  setSelectedLevelId(lvl.levelId);
                                  setLevelErrors({});
                                }}
                                className={cn(
                                  "w-full rounded-[12px] border p-4 text-left transition-colors",
                                  isSelected
                                    ? "border-primary bg-surface"
                                    : "border-border bg-surface hover:border-secondary",
                                )}
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-muted font-mono text-xs font-semibold">
                                    LEVEL 0{lvl.levelId} · {lvl.ocean}
                                  </span>
                                  <StatusChip status={lvl.status} />
                                </div>
                                <div className="text-primary mt-1.5 text-sm font-semibold">
                                  {lvl.name}
                                </div>
                                {lvl.submittedAt && (
                                  <div className="text-muted mt-1 font-mono text-[11px]">
                                    Submitted: {formatApiDate(lvl.submittedAt)}
                                  </div>
                                )}
                                {lvl.rewarded && (
                                  <div className="text-success mt-1 font-mono text-[11px] font-semibold">
                                    Rewarded{" "}
                                    {lvl.rewardedAt
                                      ? `(${formatApiDate(lvl.rewardedAt)})`
                                      : ""}
                                  </div>
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Right: Dynamic Milestones, Checklist & Form from GET /api/levels */}
                        <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6 lg:col-span-8">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <span className="db-eyebrow">
                                LEVEL 0{selectedLevel.levelId} ·{" "}
                                {selectedLevel.ocean}
                              </span>
                              <h2 className="text-primary mt-1 text-lg font-semibold">
                                {selectedLevel.title}
                              </h2>
                              <p className="text-muted mt-1 text-sm">
                                {selectedLevel.objective}
                              </p>
                            </div>
                            <StatusChip status={selectedLevel.status} />
                          </div>

                          {selectedLevel.rejectionReason && (
                            <div
                              role="alert"
                              className="border-rose-soft/60 bg-rose-soft/15 text-primary mt-4 rounded-md border p-3.5 text-xs"
                            >
                              <span className="text-error font-mono text-[10px] font-semibold tracking-wider uppercase">
                                Reviewer feedback:{" "}
                              </span>
                              {selectedLevel.rejectionReason}
                            </div>
                          )}

                          {selectedLevel.status === "locked" && (
                            <div className="border-border bg-neutral text-muted mt-4 rounded-md border p-4 text-xs">
                              This level is locked. Complete your team/project
                              setup and previous levels to unlock it.
                            </div>
                          )}

                          {selectedLevel.status === "pending_review" && (
                            <div className="border-amber-soft/60 bg-amber-soft/15 text-primary mt-4 rounded-md border p-4 text-xs">
                              Submitted on{" "}
                              {formatApiDate(selectedLevel.submittedAt)} —
                              awaiting MST admin review.
                            </div>
                          )}

                          {selectedLevel.status === "done" && (
                            <div className="border-mint-soft/60 bg-mint-soft/15 text-success mt-4 rounded-md border p-4 text-xs">
                              Approved{" "}
                              {selectedLevel.reviewedAt
                                ? `on ${formatApiDate(selectedLevel.reviewedAt)}`
                                : ""}
                              .{" "}
                              {selectedLevel.rewarded
                                ? "Reward distributed."
                                : "Reward pending distribution."}
                            </div>
                          )}

                          <form
                            onSubmit={(e) =>
                              handleLevelSubmit(e, selectedLevel)
                            }
                            noValidate
                            className="mt-6 space-y-6"
                          >
                            {levelErrors._submit && (
                              <p
                                className="border-rose-soft/60 bg-rose-soft/15 text-error rounded-md border p-3 text-xs"
                                role="alert"
                              >
                                {levelErrors._submit}
                              </p>
                            )}

                            {(() => {
                              const lvlId = selectedLevel.levelId;
                              const groups =
                                buildRequirementIndexMap(selectedLevel);
                              const checked = checksByLevel[lvlId] || [];
                              const renderField = (field) => {
                                const val =
                                  (dataByLevel[selectedLevel.levelId] || {})[
                                    field.key
                                  ] || "";
                                const disabled =
                                  selectedLevel.status !== "current";
                                const isMulti =
                                  field.type === "textarea" ||
                                  field.type === "urlList";
                                const inputId = `lvl-${selectedLevel.levelId}-${field.key}`;
                                return (
                                  <div key={field.key}>
                                    <div className="flex items-center justify-between gap-2">
                                      <label
                                        htmlFor={inputId}
                                        className="text-primary block text-xs font-semibold"
                                      >
                                        {field.label}{" "}
                                        {field.required && (
                                          <span className="text-error">*</span>
                                        )}
                                      </label>
                                      {field.milestone && (
                                        <span className="text-muted font-mono text-[10px]">
                                          {field.milestone}
                                          {field.type === "urlList"
                                            ? ` · URLs${field.minItems ? ` (min ${field.minItems})` : ""}`
                                            : ""}
                                        </span>
                                      )}
                                    </div>
                                    {isMulti ? (
                                      <textarea
                                        id={inputId}
                                        rows={field.type === "urlList" ? 3 : 3}
                                        disabled={disabled}
                                        value={val}
                                        onChange={(e) =>
                                          handleFieldChange(
                                            selectedLevel.levelId,
                                            field.key,
                                            e.target.value,
                                          )
                                        }
                                        placeholder={
                                          field.placeholder ||
                                          (field.type === "urlList"
                                            ? "https://... (one URL per line)"
                                            : "")
                                        }
                                        className="db-textarea mt-1.5"
                                      />
                                    ) : (
                                      <input
                                        id={inputId}
                                        type={
                                          field.type === "url" ? "url" : "text"
                                        }
                                        disabled={disabled}
                                        value={val}
                                        onChange={(e) =>
                                          handleFieldChange(
                                            selectedLevel.levelId,
                                            field.key,
                                            e.target.value,
                                          )
                                        }
                                        placeholder={field.placeholder || ""}
                                        className="db-input mt-1.5 w-full"
                                      />
                                    )}
                                    {levelErrors[field.key] && (
                                      <p
                                        className="text-error mt-1 text-xs"
                                        role="alert"
                                      >
                                        {levelErrors[field.key]}
                                      </p>
                                    )}
                                  </div>
                                );
                              };
                              // One step per milestone group (M1, M2, …) holding its
                              // checklist items and its proof fields; fields with no
                              // matching group go on a final "Submit" step.
                              const ids = new Set(groups.map((g) => g.id));
                              const steps = groups.map((g) => ({
                                id: g.id,
                                title: g.title,
                                items: g.items,
                                fields: selectedLevel.fields.filter(
                                  (f) => f.milestone === g.id,
                                ),
                              }));
                              const rest = selectedLevel.fields.filter(
                                (f) => !ids.has(f.milestone),
                              );
                              if (rest.length || steps.length === 0)
                                steps.push({
                                  id: "submit",
                                  title: "Submission details",
                                  items: [],
                                  fields: rest,
                                });
                              const cur = Math.min(
                                levelStepById[lvlId] || 0,
                                steps.length - 1,
                              );
                              const go = (i) => {
                                setLevelStepById((m) => ({ ...m, [lvlId]: i }));
                                document
                                  .getElementById("lvl-steps")
                                  ?.scrollIntoView({
                                    behavior: "smooth",
                                    block: "start",
                                  });
                              };
                              const stepHasError = (st) =>
                                st.fields.some((f) => levelErrors[f.key]) ||
                                (levelErrors._checks && st.items.length > 0);
                              const step = steps[cur];
                              const last = cur === steps.length - 1;
                              const doneCount = (st) =>
                                st.items.filter((r) =>
                                  checked.includes(r.index),
                                ).length;
                              return (
                                <div
                                  id="lvl-steps"
                                  className="scroll-mt-24 space-y-5"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="db-eyebrow">
                                      Step {cur + 1} of {steps.length} ·{" "}
                                      {checked.length} checklist item
                                      {checked.length === 1 ? "" : "s"} selected
                                    </span>
                                    {selectedLevel.status === "current" &&
                                      selectedLevel.requirements.length > 0 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleCheckAll(
                                              lvlId,
                                              selectedLevel.requirements.length,
                                            )
                                          }
                                          className="text-primary font-mono text-[11px] font-semibold underline"
                                        >
                                          Mark all checked
                                        </button>
                                      )}
                                  </div>
                                  <div
                                    className="flex gap-2 overflow-x-auto pb-1"
                                    role="tablist"
                                    aria-label="Milestones"
                                  >
                                    {steps.map((st, i) => {
                                      const complete =
                                        st.items.length > 0 &&
                                        doneCount(st) === st.items.length;
                                      return (
                                        <button
                                          key={st.id}
                                          type="button"
                                          role="tab"
                                          aria-selected={i === cur}
                                          onClick={() => go(i)}
                                          className={cn(
                                            "shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold transition-colors",
                                            i === cur
                                              ? "border-primary bg-primary text-void"
                                              : stepHasError(st)
                                                ? "border-error text-error"
                                                : "border-border text-primary hover:border-secondary",
                                          )}
                                        >
                                          {st.id === "all"
                                            ? "Checklist"
                                            : st.id === "submit"
                                              ? "Submit"
                                              : st.id}
                                          {st.items.length > 0 &&
                                            ` · ${doneCount(st)}/${st.items.length}`}
                                          {complete && " ✓"}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  {cur === 0 && (
                                    <div className="mt-4">
                                      <DemoVideo
                                        url={
                                          levelDefs.find(
                                            (d) =>
                                              d.id === selectedLevel.levelId,
                                          )?.demoVideoUrl ||
                                          DEMO_VIDEOS.levels[
                                            selectedLevel.levelId
                                          ]
                                        }
                                        eyebrow={`Level 0${selectedLevel.levelId} walkthrough`}
                                        title={`How to complete ${selectedLevel.name}`}
                                        description="What this level asks for and how to submit it for review."
                                      />
                                    </div>
                                  )}
                                  {levelErrors._checks && (
                                    <p
                                      className="text-error text-xs"
                                      role="alert"
                                    >
                                      {levelErrors._checks}
                                    </p>
                                  )}

                                  <div className="border-border bg-neutral rounded-[12px] border p-5 sm:p-6">
                                    <div className="border-border text-primary border-b pb-3 text-sm font-semibold">
                                      {st_label(step)}
                                    </div>
                                    {step.items.length > 0 && (
                                      <ul className="mt-3.5 space-y-3">
                                        {step.items.map((req) => (
                                          <li key={req.index}>
                                            <label className="text-primary flex cursor-pointer items-start gap-3 text-xs leading-5">
                                              <input
                                                type="checkbox"
                                                checked={checked.includes(
                                                  req.index,
                                                )}
                                                disabled={
                                                  selectedLevel.status !==
                                                  "current"
                                                }
                                                onChange={() =>
                                                  handleToggleCheck(
                                                    lvlId,
                                                    req.index,
                                                  )
                                                }
                                                className="border-border accent-primary mt-0.5 h-4 w-4 shrink-0 rounded"
                                              />
                                              <span className="min-w-0 flex-1 break-words">
                                                {req.text}
                                              </span>
                                            </label>
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                    {step.fields.length > 0 && (
                                      <div className="mt-5 space-y-4">
                                        <span className="db-eyebrow block">
                                          Proof for{" "}
                                          {step.id === "submit" ||
                                          step.id === "all"
                                            ? "this level"
                                            : step.id}
                                        </span>
                                        {step.fields.map(renderField)}
                                      </div>
                                    )}
                                    {selectedLevel.fields.length === 0 &&
                                      last && (
                                        <p className="text-muted mt-4 text-xs">
                                          Loading form fields…
                                        </p>
                                      )}
                                  </div>

                                  <div className="flex flex-wrap items-center justify-between gap-3">
                                    <button
                                      type="button"
                                      className="db-btn"
                                      disabled={cur === 0}
                                      onClick={() => go(cur - 1)}
                                    >
                                      ← Back
                                    </button>
                                    {!last ? (
                                      <button
                                        type="button"
                                        className="db-btn db-btn-primary"
                                        onClick={() => go(cur + 1)}
                                      >
                                        Next: {st_label(steps[cur + 1])} →
                                      </button>
                                    ) : (
                                      <>
                                        {selectedLevel.status === "current" &&
                                          (isTeamMember ? (
                                            <p className="border-border bg-neutral text-muted rounded-[12px] border px-4 py-3 text-xs">
                                              Viewing as{" "}
                                              <strong className="text-primary">
                                                Team Member
                                              </strong>{" "}
                                              — only the project founder can
                                              submit milestone gates.
                                            </p>
                                          ) : (
                                            <button
                                              type="submit"
                                              disabled={levelSubmitting}
                                              className="db-btn db-btn-primary"
                                            >
                                              {levelSubmitting
                                                ? "Submitting…"
                                                : `Submit Level 0${selectedLevel.levelId} for MST review →`}
                                            </button>
                                          ))}
                                      </>
                                    )}
                                  </div>
                                </div>
                              );
                            })()}
                          </form>
                        </section>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: PROFILE */}
                  {activeTab === "gtm" && (
                    <div className="space-y-6">
                      <section>
                        <h1 className="db-title">Founder profile</h1>
                        <p className="text-muted mt-1.5 text-sm">
                          Your linked builder profile, banking details, and
                          public product links.
                        </p>
                      </section>

                      <div className="grid items-start gap-6 lg:grid-cols-12">
                        <div className="space-y-6 lg:col-span-5">
                          <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6">
                            <span className="db-eyebrow">Builder profile</span>
                            <div className="mt-4 space-y-3 text-xs">
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Builder ID</span>
                                <span className="text-primary font-mono font-semibold">
                                  {project.builderId ||
                                    project.profile?.builderId ||
                                    "—"}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Founder</span>
                                <span className="text-primary font-semibold">
                                  {project.founderName}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Email</span>
                                <span className="text-primary font-mono">
                                  {project.founderEmail}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Category</span>
                                <span className="text-primary">
                                  {project.category || "Not specified"}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">GitHub Repo</span>
                                <span className="text-primary truncate font-mono">
                                  {project.githubRepoUrl || "Not linked"}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Live App</span>
                                <span className="text-primary truncate font-mono">
                                  {project.liveApplicationUrl || "Not linked"}
                                </span>
                              </div>
                              <div className="flex justify-between gap-2">
                                <span className="text-muted">
                                  Testnet Contract
                                </span>
                                <span className="text-primary font-mono">
                                  {maskWalletOrId(
                                    project.mstTestnetContractAddress,
                                  )}
                                </span>
                              </div>
                            </div>
                          </section>

                          {!isTeamMember && (
                            <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6">
                              <span className="db-eyebrow">Payout details</span>
                              <p className="text-muted mt-1 text-xs">
                                Stored securely in your builder profile for
                                grant payouts.
                              </p>

                              {bankErrors._submit && (
                                <p
                                  className="border-rose-soft/60 bg-rose-soft/15 text-error mt-3 rounded-md border p-3 text-xs"
                                  role="alert"
                                >
                                  {bankErrors._submit}
                                </p>
                              )}

                              <form
                                onSubmit={handleSaveBankDetails}
                                noValidate
                                className="mt-4 space-y-3.5"
                              >
                                <div>
                                  <label
                                    htmlFor="bank-holder"
                                    className="text-primary block text-xs font-semibold"
                                  >
                                    Account holder name
                                  </label>
                                  <input
                                    id="bank-holder"
                                    type="text"
                                    value={bankForm.accountHolderName}
                                    onChange={(e) =>
                                      setBankForm((p) => ({
                                        ...p,
                                        accountHolderName: e.target.value,
                                      }))
                                    }
                                    placeholder="Ada Lovelace"
                                    className="db-input mt-1.5 w-full"
                                  />
                                  {bankErrors.accountHolderName && (
                                    <p
                                      className="text-error mt-1 text-xs"
                                      role="alert"
                                    >
                                      {bankErrors.accountHolderName}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="bank-number"
                                    className="text-primary block text-xs font-semibold"
                                  >
                                    Account number
                                  </label>
                                  <input
                                    id="bank-number"
                                    type="text"
                                    inputMode="numeric"
                                    value={bankForm.accountNumber}
                                    onChange={(e) =>
                                      setBankForm((p) => ({
                                        ...p,
                                        accountNumber: e.target.value,
                                      }))
                                    }
                                    placeholder="123456789012"
                                    className="db-input mt-1.5 w-full font-mono"
                                  />
                                  {bankErrors.accountNumber && (
                                    <p
                                      className="text-error mt-1 text-xs"
                                      role="alert"
                                    >
                                      {bankErrors.accountNumber}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="bank-ifsc"
                                    className="text-primary block text-xs font-semibold"
                                  >
                                    IFSC code
                                  </label>
                                  <input
                                    id="bank-ifsc"
                                    type="text"
                                    value={bankForm.ifscCode}
                                    onChange={(e) =>
                                      setBankForm((p) => ({
                                        ...p,
                                        ifscCode: e.target.value.toUpperCase(),
                                      }))
                                    }
                                    placeholder="SBIN0001234"
                                    className="db-input mt-1.5 w-full font-mono uppercase"
                                  />
                                  {bankErrors.ifscCode && (
                                    <p
                                      className="text-error mt-1 text-xs"
                                      role="alert"
                                    >
                                      {bankErrors.ifscCode}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="bank-name"
                                    className="text-primary block text-xs font-semibold"
                                  >
                                    Bank name
                                  </label>
                                  <input
                                    id="bank-name"
                                    type="text"
                                    value={bankForm.bankName}
                                    onChange={(e) =>
                                      setBankForm((p) => ({
                                        ...p,
                                        bankName: e.target.value,
                                      }))
                                    }
                                    placeholder="State Bank of India"
                                    className="db-input mt-1.5 w-full"
                                  />
                                  {bankErrors.bankName && (
                                    <p
                                      className="text-error mt-1 text-xs"
                                      role="alert"
                                    >
                                      {bankErrors.bankName}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="bank-branch"
                                    className="text-primary block text-xs font-semibold"
                                  >
                                    Branch name
                                  </label>
                                  <input
                                    id="bank-branch"
                                    type="text"
                                    value={bankForm.branchName}
                                    onChange={(e) =>
                                      setBankForm((p) => ({
                                        ...p,
                                        branchName: e.target.value,
                                      }))
                                    }
                                    placeholder="Pune Main Branch"
                                    className="db-input mt-1.5 w-full"
                                  />
                                  {bankErrors.branchName && (
                                    <p
                                      className="text-error mt-1 text-xs"
                                      role="alert"
                                    >
                                      {bankErrors.branchName}
                                    </p>
                                  )}
                                </div>

                                <div>
                                  <label
                                    htmlFor="bank-wallet"
                                    className="text-primary block text-xs font-semibold"
                                  >
                                    Wallet address
                                  </label>
                                  <input
                                    id="bank-wallet"
                                    type="text"
                                    value={bankForm.walletAddress}
                                    onChange={(e) =>
                                      setBankForm((p) => ({
                                        ...p,
                                        walletAddress: e.target.value,
                                      }))
                                    }
                                    placeholder="0x775b29847a3d61E1d9102e8974013522a4EFBE2F"
                                    className="db-input mt-1.5 w-full font-mono"
                                  />
                                  {bankErrors.walletAddress && (
                                    <p
                                      className="text-error mt-1 text-xs"
                                      role="alert"
                                    >
                                      {bankErrors.walletAddress}
                                    </p>
                                  )}
                                </div>

                                <button
                                  type="submit"
                                  disabled={bankSaving}
                                  className="db-btn db-btn-primary"
                                >
                                  {bankSaving
                                    ? bankSaved
                                      ? "Updating banking details…"
                                      : "Saving banking details…"
                                    : bankSaved
                                      ? "Update banking details →"
                                      : "Save banking details →"}
                                </button>
                              </form>
                            </section>
                          )}
                        </div>

                        <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6 lg:col-span-7">
                          <h2 className="text-primary text-base font-semibold">
                            Edit founder profile
                          </h2>
                          <p className="text-muted mt-1 text-xs">
                            Shown on your builder profile.
                          </p>

                          {profileErrors._submit && (
                            <p
                              className="border-rose-soft/60 bg-rose-soft/15 text-error mt-3 rounded-md border p-3 text-xs"
                              role="alert"
                            >
                              {profileErrors._submit}
                            </p>
                          )}

                          <form
                            onSubmit={handleSaveProfile}
                            noValidate
                            className="mt-5 grid gap-4 sm:grid-cols-2"
                          >
                            <div>
                              <label
                                htmlFor="prof-fullname"
                                className="text-primary block text-xs font-semibold"
                              >
                                Full name <span className="text-error">*</span>
                              </label>
                              <input
                                id="prof-fullname"
                                type="text"
                                value={profileForm.fullName}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    fullName: e.target.value,
                                  }))
                                }
                                placeholder="Ada Lovelace"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.fullName && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.fullName}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="prof-phone"
                                className="text-primary block text-xs font-semibold"
                              >
                                Phone
                              </label>
                              <input
                                id="prof-phone"
                                type="tel"
                                value={profileForm.phone}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    phone: e.target.value,
                                  }))
                                }
                                placeholder="Enter phone number"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.phone && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.phone}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <label
                                htmlFor="prof-avatar"
                                className="text-primary block text-xs font-semibold"
                              >
                                Profile picture URL
                              </label>
                              <input
                                id="prof-avatar"
                                type="url"
                                value={profileForm.profilePictureUrl}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    profilePictureUrl: e.target.value,
                                  }))
                                }
                                placeholder="https://example.com/avatar.png"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.profilePictureUrl && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.profilePictureUrl}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="prof-city"
                                className="text-primary block text-xs font-semibold"
                              >
                                City
                              </label>
                              <input
                                id="prof-city"
                                type="text"
                                value={profileForm.city}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    city: e.target.value,
                                  }))
                                }
                                placeholder="Pune"
                                className="db-input mt-1.5 w-full"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="prof-country"
                                className="text-primary block text-xs font-semibold"
                              >
                                Country
                              </label>
                              <input
                                id="prof-country"
                                type="text"
                                value={profileForm.country}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    country: e.target.value,
                                  }))
                                }
                                placeholder="India"
                                className="db-input mt-1.5 w-full"
                              />
                            </div>

                            <div className="sm:col-span-2">
                              <label
                                htmlFor="prof-skills"
                                className="text-primary block text-xs font-semibold"
                              >
                                Skills (comma-separated)
                              </label>
                              <input
                                id="prof-skills"
                                type="text"
                                value={profileForm.skills}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    skills: e.target.value,
                                  }))
                                }
                                placeholder="Solidity, React, Product"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.skills && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.skills}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <div className="flex items-center justify-between">
                                <label
                                  htmlFor="prof-bio"
                                  className="text-primary block text-xs font-semibold"
                                >
                                  Bio
                                </label>
                                <span className="text-muted font-mono text-[11px] tabular-nums">
                                  {profileForm.bio.length}/500
                                </span>
                              </div>
                              <textarea
                                id="prof-bio"
                                rows={2}
                                value={profileForm.bio}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    bio: e.target.value,
                                  }))
                                }
                                placeholder="Full-stack developer building DeFi tools on MST Blockchain."
                                className="db-textarea mt-1.5"
                              />
                              {profileErrors.bio && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.bio}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <div className="flex items-center justify-between">
                                <label
                                  htmlFor="prof-experience"
                                  className="text-primary block text-xs font-semibold"
                                >
                                  Experience
                                </label>
                                <span className="text-muted font-mono text-[11px] tabular-nums">
                                  {profileForm.experience.length}/2000
                                </span>
                              </div>
                              <textarea
                                id="prof-experience"
                                rows={3}
                                value={profileForm.experience}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    experience: e.target.value,
                                  }))
                                }
                                placeholder="B.Tech CS; 3 years building fintech and Web3 infrastructure."
                                className="db-textarea mt-1.5"
                              />
                              {profileErrors.experience && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.experience}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="prof-linkedin"
                                className="text-primary block text-xs font-semibold"
                              >
                                LinkedIn URL
                              </label>
                              <input
                                id="prof-linkedin"
                                type="url"
                                value={profileForm.linkedinUrl}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    linkedinUrl: e.target.value,
                                  }))
                                }
                                placeholder="https://linkedin.com/in/ada"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.linkedinUrl && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.linkedinUrl}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="prof-x"
                                className="text-primary block text-xs font-semibold"
                              >
                                X (Twitter) URL
                              </label>
                              <input
                                id="prof-x"
                                type="url"
                                value={profileForm.xUrl}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    xUrl: e.target.value,
                                  }))
                                }
                                placeholder="https://x.com/ada"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.xUrl && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.xUrl}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="prof-github"
                                className="text-primary block text-xs font-semibold"
                              >
                                GitHub URL
                              </label>
                              <input
                                id="prof-github"
                                type="url"
                                value={profileForm.githubUrl}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    githubUrl: e.target.value,
                                  }))
                                }
                                placeholder="https://github.com/ada"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.githubUrl && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.githubUrl}
                                </p>
                              )}
                            </div>

                            <div>
                              <label
                                htmlFor="prof-portfolio"
                                className="text-primary block text-xs font-semibold"
                              >
                                Portfolio URL
                              </label>
                              <input
                                id="prof-portfolio"
                                type="url"
                                value={profileForm.portfolioUrl}
                                onChange={(e) =>
                                  setProfileForm((p) => ({
                                    ...p,
                                    portfolioUrl: e.target.value,
                                  }))
                                }
                                placeholder="https://ada.dev"
                                className="db-input mt-1.5 w-full"
                              />
                              {profileErrors.portfolioUrl && (
                                <p
                                  className="text-error mt-1 text-xs"
                                  role="alert"
                                >
                                  {profileErrors.portfolioUrl}
                                </p>
                              )}
                            </div>

                            <div className="sm:col-span-2">
                              <button
                                type="submit"
                                disabled={profileSaving}
                                className="db-btn db-btn-primary"
                              >
                                {profileSaving
                                  ? profileSaved
                                    ? "Updating profile…"
                                    : "Saving profile…"
                                  : profileSaved
                                    ? "Update profile →"
                                    : "Save founder profile →"}
                              </button>
                            </div>
                          </form>
                        </section>
                      </div>
                    </div>
                  )}

                  {/* TAB 4: VIEW TEAM & PROJECT */}
                  {activeTab === "team" && (
                    <div className="space-y-6">
                      <section>
                        <h1 className="db-title">Team &amp; Projects</h1>
                        <p className="text-muted mt-1.5 text-sm">
                          All your projects, plus the team and details of the
                          active one.
                        </p>
                      </section>

                      <ProjectsSection
                        projects={myProjects}
                        activeProjectId={activeProjectId}
                        loading={projectsLoading}
                        error={projectsError}
                        onSwitch={(id) => void switchProject(id)}
                        onCreate={handleCreateProject}
                        onJoined={handleJoinedProject}
                        showToast={showToast}
                      />

                      {teamRefreshError && (
                        <p
                          className="border-rose-soft/60 bg-rose-soft/15 text-error rounded-[12px] border px-4 py-3 text-xs"
                          role="alert"
                        >
                          {teamRefreshError}
                        </p>
                      )}

                      <div className="grid items-start gap-6 lg:grid-cols-12">
                        {/* Team Details */}
                        <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6 lg:col-span-5">
                          <div className="flex items-center justify-between gap-3">
                            <span className="db-eyebrow">Team</span>
                            {!isTeamMember &&
                              (!editingTeam ? (
                                <button
                                  type="button"
                                  onClick={openTeamEditor}
                                  className="border-border bg-neutral text-primary hover:border-primary inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors pointer-coarse:min-h-11"
                                >
                                  Edit team
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingTeam(false);
                                    setTeamEditError("");
                                  }}
                                  className="border-border bg-neutral text-muted hover:text-primary inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors"
                                >
                                  Cancel
                                </button>
                              ))}
                          </div>

                          {editingTeam ? (
                            <form
                              onSubmit={handleUpdateTeam}
                              className="mt-4 space-y-3.5 text-xs"
                            >
                              {teamEditError && (
                                <p
                                  className="border-rose-soft/60 bg-rose-soft/15 text-error rounded-md border p-2.5 text-xs"
                                  role="alert"
                                >
                                  {teamEditError}
                                </p>
                              )}

                              <div>
                                <label
                                  htmlFor="view-team-name"
                                  className="text-primary block font-semibold"
                                >
                                  Team name *
                                </label>
                                <input
                                  id="view-team-name"
                                  type="text"
                                  value={editTeamName}
                                  onChange={(e) =>
                                    setEditTeamName(e.target.value)
                                  }
                                  placeholder="Team Rocket"
                                  className="db-input mt-1 w-full"
                                />
                              </div>

                              <div>
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-primary font-semibold">
                                    Team members
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setEditTeamMembersList((prev) => [
                                        ...prev,
                                        "",
                                      ])
                                    }
                                    className="text-accent font-semibold hover:underline"
                                  >
                                    + Add member
                                  </button>
                                </div>
                                <div className="mt-2 space-y-2">
                                  {editTeamMembersList.map((member, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center gap-2"
                                    >
                                      <input
                                        type="text"
                                        value={member}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          setEditTeamMembersList((prev) =>
                                            prev.map((item, i) =>
                                              i === idx ? val : item,
                                            ),
                                          );
                                        }}
                                        placeholder={`Member ${idx + 1} name`}
                                        className="db-input flex-1"
                                      />
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setEditTeamMembersList((prev) =>
                                            prev.length > 1
                                              ? prev.filter((_, i) => i !== idx)
                                              : [""],
                                          )
                                        }
                                        className="border-border bg-neutral text-muted hover:border-primary hover:text-primary inline-flex h-10 items-center rounded-md border px-3 text-xs font-semibold"
                                        aria-label={`Remove member ${idx + 1}`}
                                      >
                                        Remove
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 pt-1">
                                <button
                                  type="submit"
                                  disabled={teamEditSaving}
                                  className="db-btn db-btn-primary"
                                >
                                  {teamEditSaving ? "Saving…" : "Save team →"}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <div className="mt-4 space-y-3 text-xs">
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Builder ID</span>
                                <span className="text-primary font-mono font-semibold">
                                  {project.builderId ||
                                    project.profile?.builderId ||
                                    "Founder"}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Team Name</span>
                                <span className="text-primary font-semibold">
                                  {displayProject.teamName || "Not set"}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Founder</span>
                                <span className="text-primary font-semibold">
                                  {displayProject.founderName}
                                </span>
                              </div>
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">
                                  Founder Email
                                </span>
                                <span className="text-primary truncate font-mono">
                                  {displayProject.founderEmail}
                                </span>
                              </div>
                              {displayProject.teamLeaderName && (
                                <div className="border-border flex justify-between gap-2 border-b pb-2">
                                  <span className="text-muted">
                                    Team Leader
                                  </span>
                                  <span className="text-primary font-semibold">
                                    {displayProject.teamLeaderName}
                                  </span>
                                </div>
                              )}
                              {displayProject.teamLeaderMobile && (
                                <div className="border-border flex justify-between gap-2 border-b pb-2">
                                  <span className="text-muted">
                                    Leader Mobile
                                  </span>
                                  <span className="text-primary font-mono">
                                    {displayProject.teamLeaderMobile}
                                  </span>
                                </div>
                              )}
                              <div>
                                <span className="text-muted">
                                  Team Members (
                                  {Array.isArray(displayProject.teamMembers)
                                    ? displayProject.teamMembers.length
                                    : 0}
                                  )
                                </span>
                                {Array.isArray(displayProject.teamMembers) &&
                                displayProject.teamMembers.length > 0 ? (
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {displayProject.teamMembers.map(
                                      (member, idx) => (
                                        <span
                                          key={`${member}-${idx}`}
                                          className="border-border bg-neutral text-primary inline-flex items-center rounded-full border px-3 py-1 font-medium"
                                        >
                                          {member}
                                        </span>
                                      ),
                                    )}
                                  </div>
                                ) : (
                                  <p className="text-muted mt-1.5">
                                    No team members added yet.
                                  </p>
                                )}
                              </div>
                            </div>
                          )}
                        </section>

                        {/* Project Details */}
                        <section className="border-border bg-surface rounded-[12px] border p-5 sm:p-6 lg:col-span-7">
                          <div className="flex items-center justify-between gap-3">
                            <span className="db-eyebrow">Project</span>
                            <span className="bg-neutral text-primary rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold">
                              {project.certified
                                ? "Certified"
                                : `${vm.doneCount}/${vm.mergedLevels.length} Levels`}
                            </span>
                          </div>

                          <div className="mt-4 space-y-3 text-xs">
                            <div className="border-border flex justify-between gap-2 border-b pb-2">
                              <span className="text-muted">Project Name</span>
                              <span className="text-primary font-semibold">
                                {project.projectName || "Not named"}
                              </span>
                            </div>
                            {project.category && (
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Category</span>
                                <span className="text-primary font-medium">
                                  {project.category}
                                </span>
                              </div>
                            )}
                            {project.projectDescription && (
                              <div className="border-border border-b pb-2">
                                <span className="text-muted">Description</span>
                                <p className="text-primary mt-1 leading-relaxed">
                                  {project.projectDescription}
                                </p>
                              </div>
                            )}
                            {project.mstUsage && (
                              <div className="border-border border-b pb-2">
                                <span className="text-muted">
                                  MST Blockchain Usage
                                </span>
                                <p className="text-primary mt-1 leading-relaxed">
                                  {project.mstUsage}
                                </p>
                              </div>
                            )}
                            <div className="border-border flex justify-between gap-2 border-b pb-2">
                              <span className="text-muted">MST Testnet</span>
                              <span className="text-primary font-semibold">
                                {project.deployedOnMstTestnet
                                  ? "Deployed"
                                  : "Pending"}
                              </span>
                            </div>
                            {project.mstTestnetContractAddress && (
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">
                                  Contract Address
                                </span>
                                <span className="text-primary truncate font-mono">
                                  {project.mstTestnetContractAddress}
                                </span>
                              </div>
                            )}
                            {project.liveApplicationUrl && (
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Live App</span>
                                <a
                                  href={project.liveApplicationUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-accent truncate font-mono underline"
                                >
                                  {project.liveApplicationUrl}
                                </a>
                              </div>
                            )}
                            {project.githubRepoUrl && (
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">GitHub Repo</span>
                                <a
                                  href={project.githubRepoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-accent truncate font-mono underline"
                                >
                                  {project.githubRepoUrl}
                                </a>
                              </div>
                            )}
                            {project.demoVideoUrl && (
                              <div className="border-border flex justify-between gap-2 border-b pb-2">
                                <span className="text-muted">Demo Video</span>
                                <a
                                  href={project.demoVideoUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-accent truncate font-mono underline"
                                >
                                  {project.demoVideoUrl}
                                </a>
                              </div>
                            )}
                            {Array.isArray(project.badges) &&
                              project.badges.length > 0 && (
                                <div>
                                  <span className="text-muted">
                                    Earned Badges
                                  </span>
                                  <div className="mt-2 flex flex-wrap gap-2">
                                    {project.badges.map((badge) => (
                                      <span
                                        key={badge}
                                        className="border-success/30 bg-success/10 text-success inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                                      >
                                        {badge}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              )}
                          </div>
                        </section>
                      </div>

                      {!needsTeam && (
                        <TeamInviteSection
                          project={displayProject}
                          projectInfo={activeProjectInfo}
                          onJoined={handleJoinedProject}
                          onLeft={handleLeftProject}
                          showToast={showToast}
                        />
                      )}
                    </div>
                  )}

                  {/* TAB 5: STARTUP JOURNEY (7 OCEANS) */}
                  {activeTab === "journey" && (
                    <div className="space-y-6">
                      <section>
                        <h1 className="db-title">Your startup progression</h1>
                        <p className="text-muted mt-1.5 text-sm">
                          Track unlocked oceans, verified badges, and upcoming
                          approval gates.
                        </p>
                      </section>

                      <section className="border-border bg-surface rounded-[12px] border p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="db-eyebrow">Seven oceans</span>
                          <span className="text-primary font-mono text-xs tabular-nums">
                            {vm.unlockedCount} of 7 unlocked
                          </span>
                        </div>
                        <div className="mt-3">
                          <SevenSegmentTrack
                            levels={vm.mergedLevels}
                            darkSurface={false}
                          />
                        </div>
                      </section>

                      <div className="space-y-4">
                        {vm.mergedLevels.map((lvl, idx) => {
                          const isDone = lvl.status === "done";
                          const isCurrent =
                            lvl.status === "current" ||
                            lvl.status === "pending_review";
                          const isLocked = lvl.status === "locked";
                          return (
                            <div
                              key={lvl.levelId}
                              className="grid gap-3 md:grid-cols-[56px_1fr]"
                            >
                              <div className="hidden flex-col items-center md:flex">
                                <div
                                  className={cn(
                                    "flex h-9 w-9 items-center justify-center rounded-full border font-mono text-xs font-semibold tabular-nums",
                                    isDone &&
                                      "border-primary bg-primary text-void",
                                    isCurrent &&
                                      "bg-surface text-primary border-2",
                                    isLocked &&
                                      "border-border bg-neutral text-muted",
                                  )}
                                  style={
                                    isCurrent
                                      ? { borderColor: lvl.hue }
                                      : undefined
                                  }
                                >
                                  {lvl.number}
                                </div>
                                {idx < vm.mergedLevels.length - 1 && (
                                  <div className="bg-border mt-2 w-px flex-1" />
                                )}
                              </div>

                              <article
                                className={cn(
                                  "rounded-[12px] border p-5 transition-colors",
                                  isCurrent
                                    ? "border-primary bg-surface"
                                    : isLocked
                                      ? "border-border bg-neutral opacity-80"
                                      : "border-border bg-surface",
                                )}
                                style={
                                  isCurrent
                                    ? {
                                        borderLeftWidth: "4px",
                                        borderLeftColor: lvl.hue,
                                      }
                                    : undefined
                                }
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2.5">
                                    <h2 className="text-primary text-base font-semibold">
                                      {lvl.ocean} · {lvl.name}
                                    </h2>
                                    <StatusChip status={lvl.status} />
                                    {lvl.rewarded && (
                                      <span className="border-mint-soft/60 bg-mint-soft/15 text-success rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium">
                                        Rewarded
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-muted font-mono text-xs tabular-nums">
                                    {lvl.coords}
                                  </span>
                                </div>
                                <p className="text-muted mt-1.5 text-sm">
                                  {lvl.objective}
                                </p>
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                                  <span className="border-border bg-neutral text-primary rounded-full border px-3 py-1 font-mono text-xs">
                                    Badge: {lvl.badge}
                                  </span>
                                  {isCurrent && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        router.push(ROUTES.globe(lvl.index))
                                      }
                                      className="db-btn db-btn-primary"
                                    >
                                      Open in 3D globe →
                                    </button>
                                  )}
                                </div>
                              </article>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* WEEKLY UPDATES */}
                  {activeTab === "updates" && (
                    <WeeklyUpdatesSection
                      project={project}
                      projects={myProjects}
                      activeProjectId={activeProjectId}
                      onSwitch={(id) => void switchProject(id)}
                      switching={switchingProject}
                    />
                  )}

                  {/* TAB 6: REWARDS */}
                  {activeTab === "traction" && (
                    <RewardsSection
                      vm={vm}
                      project={project}
                      projects={myProjects}
                      onRefresh={refreshTeamAndProject}
                      error={teamRefreshError}
                    />
                  )}
                </div>
              )}
            </main>
          </div>
        </>
      )}

      <Toaster toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}

function StatTile({ label, value, sub }) {
  return (
    <div>
      <span className="text-muted text-[13px]">{label}</span>
      <span className="text-primary mt-1 text-2xl font-semibold tabular-nums">
        {value}
      </span>
      <span className="text-muted mt-0.5 text-xs">{sub}</span>
    </div>
  );
}

function StatusChip({ status }) {
  const meta = LEVEL_STATUS_META[status] || LEVEL_STATUS_META.locked;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
        meta.classes,
      )}
    >
      {meta.label}
    </span>
  );
}

function SevenSegmentTrack({ levels, darkSurface }) {
  return (
    <div
      className="grid grid-cols-7 gap-1.5"
      aria-label="Seven oceans progression"
    >
      {levels.map((lvl) => {
        const isDone = lvl.status === "done";
        const isCurrent =
          lvl.status === "current" || lvl.status === "pending_review";
        return (
          <div
            key={lvl.levelId}
            title={`0${lvl.levelId} · ${lvl.ocean} (${lvl.name})`}
            className={cn(
              "h-2.5 rounded-full border transition-opacity",
              isDone &&
                (darkSurface
                  ? "border-white bg-white"
                  : "border-primary bg-primary"),
              isCurrent && "motion-safe:animate-pulse",
              !isDone &&
                !isCurrent &&
                (darkSurface
                  ? "border-white/25 bg-transparent"
                  : "border-border bg-neutral"),
            )}
            style={
              isCurrent
                ? { backgroundColor: lvl.hue, borderColor: lvl.hue }
                : undefined
            }
          />
        );
      })}
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading dashboard">
      <div className="space-y-2">
        <div className="bg-tertiary h-8 w-64 rounded-md" />
        <div className="bg-tertiary h-4 w-96 max-w-full rounded-md" />
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="bg-tertiary h-52 rounded-[12px] lg:col-span-7" />
        <div className="grid gap-4 lg:col-span-5">
          <div className="bg-tertiary h-24 rounded-[12px]" />
          <div className="bg-tertiary h-24 rounded-[12px]" />
        </div>
      </div>
    </div>
  );
}
