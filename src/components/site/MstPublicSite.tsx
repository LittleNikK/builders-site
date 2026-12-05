"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState,
  useSyncExternalStore, } from "react";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { Toaster, useToasts } from "@/components/ui/Toaster";
import {
  getAuthToken,
  logoutFounder,
  getProjectsDirectory,
  ROUTES,
  saveProjectSetup,
} from "@/config/app";
import { useEngine } from "@/features/journey/useEngine";
import { MST_SITE } from "@/features/site/site.data";
import type {
  CmsEvent,
  DirectoryProject,
  PublicPageView,
  SiteProject,
} from "@/features/site/types";
import { cn } from "@/lib/cn";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";
import { useViewport } from "@/lib/hooks/useViewport";
import { HomeSections } from "./HomeSections";
import { Preloader } from "./Preloader";
import { SiteNavbar } from "./SiteNavbar";
import { Subpages } from "./Subpages";

// Re-reads the token when another tab signs in or out, or this one does.
function subscribeToAuth(onChange: () => void) {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function MstPublicSite() {
  const router = useRouter();
  const { mobile } = useViewport();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLDivElement | null>(null);
  const scrollShellRef = useRef<HTMLDivElement | null>(null);
  const oceansWrapRef = useRef<HTMLElement | null>(null);
  const projOrbitRef = useRef<HTMLElement | null>(null);
  const learnWrapRef = useRef<HTMLElement | null>(null);
  const orbTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [page, setPage] = useState<PublicPageView>("home");
  const [projectReturnPage, setProjectReturnPage] =
    useState<PublicPageView>("showcase");
  const [loaderPct, setLoaderPct] = useState(0);
  const [loaderWiping, setLoaderWiping] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [publicScrollY, setPublicScrollY] = useState(0);

  const [arcIdx, setArcIdx] = useState(0);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);
  const [bentoModalId, setBentoModalId] = useState<string | null>(null);
  const [orbProjectIdx, setOrbProjectIdx] = useState(0);
  const [orbScrolling, setOrbScrolling] = useState(false);
  const [projModalId, setProjModalId] = useState<string | null>(null);
  const [caseStudyIdx, setCaseStudyIdx] = useState(0);
  const [learnIdx, setLearnIdx] = useState(0);

  const [eventFilter, setEventFilter] = useState("All");
  const [projectFilter, setProjectFilter] = useState("All");
  const [academyTab, setAcademyTab] = useState("Courses");
  const [eventSlug, setEventSlug] = useState("");
  const [projectId, setProjectId] = useState("databank");
  const [courseId, setCourseId] = useState("fundamentals");
  const [submitProjectOpen, setSubmitProjectOpen] = useState(false);
  const [directoryProjects, setDirectoryProjects] = useState<
    DirectoryProject[]
  >([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);
  const [projectsAuthRequired, setProjectsAuthRequired] = useState(false);
  const [cmsEvents, setCmsEvents] = useState<CmsEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState<string | null>(null);

  const { toasts, showToast, dismiss } = useToasts();
  const signedIn = useSyncExternalStore(
    subscribeToAuth,
    () => Boolean(getAuthToken()),
    () => false,
  );
  const [projNameInput, setProjNameInput] = useState("");
  const [projDescInput, setProjDescInput] = useState("");
  const [grantStartup, setGrantStartup] = useState("");
  const [grantContact, setGrantContact] = useState("");
  const [grantPitch, setGrantPitch] = useState("");

  const { engineRef, glReady, glFail } = useEngine({
    stageRef,
    markerRef,
    onRegionClick: () => {},
    onHover: () => {},
    onReady: (eng) => {
      eng.setStates([1, 0, 0, 0, 0, 0, 0]);
      eng.setSelected(-1);
      eng.setLayout(
        mobile
          ? { off: 1.12, tilt: 0.65, dist: 2.5 }
          : { off: 0.92, tilt: 0.72, dist: 1.98 },
      );
      void eng.showWorld(-1, 1000);
    },
  });

  useEffect(() => {
    router.prefetch("/oceans");
    router.prefetch("/dashboard");
  }, [router]);

  const loadProjectsDirectory = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setDirectoryProjects([]);
      setProjectsAuthRequired(true);
      setProjectsError(null);
      setProjectsLoading(false);
      return;
    }

    setProjectsLoading(true);
    setProjectsError(null);
    setProjectsAuthRequired(false);

    try {
      const res = (await getProjectsDirectory()) as {
        projects?: DirectoryProject[];
      };
      const items = Array.isArray(res?.projects) ? res.projects : [];
      setDirectoryProjects(items);
    } catch (err) {
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? (err as { status?: number }).status
          : undefined;
      if (status === 401) {
        setProjectsAuthRequired(true);
        setDirectoryProjects([]);
      } else {
        setProjectsError(
          err instanceof Error && err.message
            ? err.message
            : "Failed to load projects from the database.",
        );
      }
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (page !== "home" && page !== "showcase" && page !== "project-detail") {
      return;
    }
    const timer = setTimeout(() => {
      void loadProjectsDirectory();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProjectsDirectory, page]);

  const loadCmsEvents = useCallback(async () => {
    setEventsLoading(true);
    setEventsError(null);
    try {
      const res = await fetch("/api/events", { cache: "no-store" });
      const data = (await res.json()) as {
        events?: CmsEvent[];
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data?.error || `Failed to load events (${res.status})`);
      }
      setCmsEvents(Array.isArray(data?.events) ? data.events : []);
    } catch (err) {
      setEventsError(
        err instanceof Error && err.message
          ? err.message
          : "Failed to load events from CMS API.",
      );
    } finally {
      setEventsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (page !== "events" && page !== "event-detail" && page !== "event-register") {
      return;
    }
    const timer = setTimeout(() => {
      void loadCmsEvents();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadCmsEvents, page]);

  // Preloader progression
  useEffect(() => {
    let p = 0;
    const timer = setInterval(() => {
      p = Math.min(100, p + (p < 70 ? 11 : 6));
      setLoaderPct(p);
      if (p >= 100) {
        clearInterval(timer);
        setTimeout(() => {
          setLoaderWiping(true);
          setTimeout(() => setLoaderDone(true), 1050);
        }, 160);
      }
    }, 65);
    return () => clearInterval(timer);
  }, []);

  useEscapeKey(
    useCallback(() => {
      setBentoModalId(null);
      setProjModalId(null);
    }, []),
  );

  const applyPageTransition = useCallback((nextPage: PublicPageView) => {
    setPage(nextPage);
    setPublicScrollY(0);
    setScrollRatio(0);
    if (scrollShellRef.current) {
      scrollShellRef.current.scrollTop = 0;
      scrollShellRef.current.style.setProperty("--hero-t", "0");
      scrollShellRef.current.style.setProperty("--curtain-t", "0");
      scrollShellRef.current.style.setProperty("--wm-x", "140px");
    }
  }, []);

  const navigate = useCallback(
    (nextPage: PublicPageView, nextProjectId?: string, nextEvent?: string) => {
      const resolvedReturn =
        nextPage === "project-detail"
          ? page === "project-detail"
            ? projectReturnPage
            : page
          : projectReturnPage;

      if (nextPage === "project-detail" && page !== "project-detail") {
        setProjectReturnPage(page);
      }

      if (typeof window !== "undefined") {
        const targetProjId = nextProjectId ?? projectId;
        const nextUrl =
          nextPage === "home"
            ? "/"
            : nextPage === "project-detail" && targetProjId
              ? `/?view=project-detail&project=${encodeURIComponent(targetProjId)}`
              : (nextPage === "event-detail" || nextPage === "event-register") &&
                  nextEvent
                ? `/?view=${nextPage}&event=${encodeURIComponent(nextEvent)}`
                : `/?view=${encodeURIComponent(nextPage)}`;
        window.history.pushState(
          {
            page: nextPage,
            projectId: targetProjId,
            returnPage: resolvedReturn,
          },
          "",
          nextUrl,
        );
      }

      applyPageTransition(nextPage);
    },
    [applyPageTransition, page, projectId, projectReturnPage],
  );

  useEffect(() => {
    const validPages = new Set<PublicPageView>([
      "home",
      "events",
      "event-detail",
      "event-register",
      "academy-plus",
      "academy-plus-join",
      "showcase",
      "project-detail",
      "leaderboard",
      "grants",
    ]);

    const syncFromLocation = (state?: {
      page?: PublicPageView;
      projectId?: string;
      returnPage?: PublicPageView;
    }) => {
      const params = new URLSearchParams(window.location.search);
      const paramView = params.get("view") as PublicPageView | null;
      const targetPage =
        state?.page && validPages.has(state.page)
          ? state.page
          : paramView && validPages.has(paramView)
            ? paramView
            : "home";
      const paramEvent = params.get("event");
      if (paramEvent) setEventSlug(paramEvent);
      const paramProj = params.get("project");
      const targetProj = state?.projectId || paramProj;
      if (targetProj) {
        setProjectId(targetProj);
      }
      if (state?.returnPage && validPages.has(state.returnPage)) {
        setProjectReturnPage(state.returnPage);
      }
      applyPageTransition(targetPage);
    };

    const timer = setTimeout(() => {
      syncFromLocation();
      window.history.replaceState(
        {
          page:
            (new URLSearchParams(window.location.search).get(
              "view",
            ) as PublicPageView | null) || "home",
          projectId:
            new URLSearchParams(window.location.search).get("project") ||
            undefined,
        },
        "",
        window.location.href,
      );
    }, 0);

    const onPopState = (event: PopStateEvent) => {
      syncFromLocation(
        (event.state as {
          page?: PublicPageView;
          projectId?: string;
          returnPage?: PublicPageView;
        } | null) ?? undefined,
      );
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", onPopState);
    };
  }, [applyPageTransition]);

  const openOceans = useCallback(
    (oceanIndex?: number) => {
      if (typeof oceanIndex === "number") {
        router.push(`/oceans?ocean=${oceanIndex}`);
      } else {
        router.push("/oceans");
      }
    },
    [router],
  );

  const onPublicScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      const y = el.scrollTop || 0;
      const vh = el.clientHeight || window.innerHeight || 800;
      const max = Math.max(1, el.scrollHeight - vh);
      const ratio = Math.min(1, Math.max(0, y / max));
      const heroT = Math.min(1, Math.max(0, y / (vh * 0.75)));
      const curtainT = Math.min(
        1,
        Math.max(0, (y - vh * 0.12) / (vh * 0.92)),
      );
      const wmX = Math.round(140 - y * 0.16);
      el.style.setProperty("--hero-t", heroT.toFixed(4));
      el.style.setProperty("--curtain-t", curtainT.toFixed(4));
      el.style.setProperty("--wm-x", `${wmX}px`);

      let nextArc = arcIdx;
      // Below these widths the sections are not pinned, so taps and swipes drive them.
      const arcScrollDriven = window.matchMedia("(min-width: 961px)").matches;
      if (oceansWrapRef.current && arcScrollDriven) {
        const rect = oceansWrapRef.current.getBoundingClientRect();
        const span = Math.max(1, rect.height - vh);
        const p = Math.min(1, Math.max(0, -rect.top / span));
        const stepIdx = Math.min(6, Math.floor(p * 6.999));
        oceansWrapRef.current.style.setProperty("--arc-pos", String(stepIdx));
        if (rect.top <= 0 && rect.bottom >= vh * 0.35) {
          nextArc = stepIdx;
        }
      }

      let nextOrb = orbProjectIdx;
      if (projOrbitRef.current && arcScrollDriven) {
        const prect = projOrbitRef.current.getBoundingClientRect();
        const pspan = Math.max(1, prect.height - vh);
        const pp = Math.min(1, Math.max(0, -prect.top / pspan));
        projOrbitRef.current.style.setProperty("--orb-p", pp.toFixed(4));
        if (prect.top <= 0 && prect.bottom >= vh * 0.35) {
          nextOrb = Math.min(3, Math.floor(pp * 3.999));
          if (!orbScrolling) setOrbScrolling(true);
          if (orbTimerRef.current) clearTimeout(orbTimerRef.current);
          orbTimerRef.current = setTimeout(() => setOrbScrolling(false), 220);
        } else if (orbScrolling) {
          if (orbTimerRef.current) clearTimeout(orbTimerRef.current);
          setOrbScrolling(false);
        }
      }

      let nextLearn = learnIdx;
      if (learnWrapRef.current && window.matchMedia("(min-width: 1025px)").matches) {
        const lrect = learnWrapRef.current.getBoundingClientRect();
        const lspan = Math.max(1, lrect.height - vh);
        const lp = Math.min(1, Math.max(0, -lrect.top / lspan));
        const stepL = Math.min(5, Math.floor(lp * 5.999));
        learnWrapRef.current.style.setProperty(
          "--learn-step",
          String(stepL),
        );
        if (lrect.top <= 0 && lrect.bottom >= vh * 0.35) {
          nextLearn = stepL;
        }
      }

      if (engineRef.current && page === "home" && !mobile) {
        engineRef.current.setLayout({
          off: 0.92 - heroT * 0.65,
          tilt: 0.72 - heroT * 0.38,
          dist: 1.98 - heroT * 0.56,
        });
      }

      if (
        Math.abs(y - publicScrollY) > 16 ||
        nextArc !== arcIdx ||
        nextOrb !== orbProjectIdx ||
        nextLearn !== learnIdx
      ) {
        setPublicScrollY(y);
        setScrollRatio(ratio);
        setArcIdx(nextArc);
        setOrbProjectIdx(nextOrb);
        setLearnIdx(nextLearn);
      }
    },
    [arcIdx, engineRef, learnIdx, mobile, orbProjectIdx, orbScrolling, page, publicScrollY],
  );

  const isHome = page === "home";
  const allProjects: SiteProject[] =
    directoryProjects.length > 0
      ? directoryProjects.map((dp) => ({
          id: dp.id,
          name: dp.projectName,
          tagline:
            dp.projectDescription ||
            (dp.teamName
              ? `Team ${dp.teamName} · ${dp.founderName}`
              : `Founded by ${dp.founderName}`),
          category: dp.category || "General",
          badge: dp.certified
            ? "Certified"
            : dp.badges[dp.badges.length - 1] || "Builder",
          status: dp.deployedOnMstTestnet ? "Testnet" : "In Progress",
          winner: dp.certified,
          oceanLevel: dp.currentLevel?.levelId ?? dp.levelsCompleted,
          oceanLabel: dp.currentLevel
            ? `0${dp.currentLevel.levelId} · ${dp.currentLevel.name}`
            : `${dp.levelsCompleted}/${dp.totalLevels} Levels`,
          grantApproved: "—",
          grantReleased: "—",
          txCount: "—",
          wallets: "—",
          gtmFollowers: "—",
          lastUpdate: dp.currentLevel?.status || "Active",
          stack: dp.category ? [dp.category] : ["MST Chain"],
          problem: dp.projectDescription || "Building on MST Chain.",
          solution: dp.liveApplicationUrl || dp.githubRepoUrl || "In progress.",
          whyMst: dp.mstUsage || "Built on MST Blockchain.",
          grants: [],
          buildLog: [],
        }))
      : MST_SITE.projects;

  const filteredDirectoryProjects = directoryProjects.filter((p) => {
    if (projectFilter === "All") return true;
    if (projectFilter === "Testnet") return Boolean(p.deployedOnMstTestnet);
    if (projectFilter === "Certified") return Boolean(p.certified);
    if (projectFilter === "In Progress") return !p.certified;
    return true;
  });

  const activeDirectoryProject =
    directoryProjects.find((p) => p.id === projectId) ?? null;
  const activeCourse =
    MST_SITE.academyCourses.find((c) => c.id === courseId) ??
    MST_SITE.academyCourses[0];

  const bentoModal =
    MST_SITE.events.find((ev) => ev.id === bentoModalId) ?? null;
  const projModal = allProjects.find((p) => p.id === projModalId) ?? null;

  const isLightScroll = isHome && publicScrollY > 560 && scrollRatio < 0.82;
  const isDarkPage = (
    [
      "academy-plus",
      "academy-plus-join",
      "showcase",
      "project-detail",
      "events",
      "event-detail",
      "event-register",
    ] as PublicPageView[]
  ).includes(page);
  const showScrollRing = isHome && publicScrollY > 180;
  const scrollRingOffset = Math.round(88 * (1 - scrollRatio));

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#03060a]">
      <GrainOverlay />

      {glFail && <div className="stage-fallback" />}
      <div ref={stageRef} className="stage-canvas-host" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(3,6,10,.35) 0px, rgba(3,6,10,0) 180px)",
          opacity: 0.15,
          transition: "opacity .8s ease",
        }}
        aria-hidden="true"
      />
      <div
        className={cn("stage-skeleton", glReady && "is-loaded")}
        aria-hidden="true"
      >
        <div className="skeleton-orb" />
      </div>
      <div
        ref={markerRef}
        className="marker-layer"
        style={{ zIndex: 24, opacity: 0, transition: "opacity .25s ease" }}
      />

      <Preloader
        show={!loaderDone && isHome}
        wiping={loaderWiping}
        pct={String(loaderPct).padStart(2, "0")}
      />

      <div
        className="public-backdrop-veil"
        style={{ opacity: isHome || page === "academy-plus" ? 0 : 0.88 }}
      />

      {showScrollRing && (
        <div
          className={cn(
            "uc-scroll-ring",
            isLightScroll ? "is-light-bg" : "is-dark-bg",
          )}
          aria-hidden="true"
        >
          <svg width="34" height="34" viewBox="0 0 34 34">
            <circle
              cx="17"
              cy="17"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.2"
              strokeWidth="1.5"
            />
            <circle
              cx="17"
              cy="17"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeDasharray="88"
              strokeDashoffset={scrollRingOffset}
            />
            <circle cx="17" cy="17" r="2.2" fill="currentColor" />
          </svg>
        </div>
      )}

      {showScrollRing && (
        <button
          type="button"
          onClick={() => {
            scrollShellRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className={cn(
            "uc-scroll-top-btn",
            isLightScroll ? "is-light-bg" : "is-dark-bg",
          )}
          aria-label="Scroll to top"
          title="Back to top"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M8 13V3M8 3L3.5 7.5M8 3L12.5 7.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}

      <div
        className={cn(
          "public-scroll-shell",
          !isHome && "is-subpage",
          isDarkPage && "is-dark-page",
          page === "academy-plus" && "is-globe-page",
        )}
        ref={scrollShellRef}
        onScroll={onPublicScroll}
      >
        <SiteNavbar
          activePage={page}
          isLightNav={isLightScroll || (!isHome && !isDarkPage)}
          signedIn={signedIn}
          onSignOut={() => {
            logoutFounder();
            window.dispatchEvent(new Event("storage"));
            void loadProjectsDirectory();
            showToast("Signed out.");
          }}
          onNavigate={navigate}
        />

        {isHome ? (
          <HomeSections
            site={MST_SITE}
            allProjects={allProjects}
            oceansWrapRef={oceansWrapRef}
            projOrbitRef={projOrbitRef}
            learnWrapRef={learnWrapRef}
            arcIdx={arcIdx}
            onSelectArc={(idx) => {
              setArcIdx(idx);
              oceansWrapRef.current?.style.setProperty(
                "--arc-pos",
                String(idx),
              );
            }}
            bentoModal={bentoModal}
            onOpenBentoModal={(id) => setBentoModalId(id)}
            onCloseBentoModal={() => setBentoModalId(null)}
            onOpenEventFullPage={(id) => {
              setBentoModalId(null);
              // Home highlights are not CMS records, so open the events list.
              setEventSlug(id);
              navigate("events");
            }}
            orbProjectIdx={orbProjectIdx}
            orbScrolling={orbScrolling}
            onTapOrbProject={(idx, id) => {
              setOrbProjectIdx(idx);
              setProjModalId(id);
            }}
            projModal={projModal}
            onOpenOrbModal={() => {
              const p = allProjects[orbProjectIdx] ?? allProjects[0];
              if (p) setProjModalId(p.id);
            }}
            onCloseProjModal={() => setProjModalId(null)}
            onOpenProjFullPage={(id) => {
              setProjModalId(null);
              setProjectId(id);
              navigate("project-detail", id);
            }}
            caseStudyIdx={caseStudyIdx}
            onCasePrev={() => setCaseStudyIdx((i) => (i - 1 + 3) % 3)}
            onCaseNext={() => setCaseStudyIdx((i) => (i + 1) % 3)}
            onSelectCase={(idx) => setCaseStudyIdx(idx)}
            onOpenProject={(id) => {
              setProjectId(id);
              navigate("project-detail");
            }}
            learnIdx={learnIdx}
            onSelectLearn={(idx) => {
              setLearnIdx(idx);
              learnWrapRef.current?.style.setProperty(
                "--learn-step",
                String(idx),
              );
            }}
            onLearnPrev={() => {
              const next = (learnIdx - 1 + 6) % 6;
              setLearnIdx(next);
              learnWrapRef.current?.style.setProperty(
                "--learn-step",
                String(next),
              );
            }}
            onLearnNext={() => {
              const next = (learnIdx + 1) % 6;
              setLearnIdx(next);
              learnWrapRef.current?.style.setProperty(
                "--learn-step",
                String(next),
              );
            }}
            openFaqIdx={openFaqIdx}
            onToggleFaq={(idx) => setOpenFaqIdx(idx)}
            onOpenOceans={openOceans}
            onNavigate={navigate}
          />
        ) : (
          activeCourse && (
            <Subpages
              page={page}
              site={MST_SITE}
              eventFilter={eventFilter}
              onEventFilter={setEventFilter}
              cmsEvents={cmsEvents}
              eventSlug={eventSlug}
              eventsLoading={eventsLoading}
              eventsError={eventsError}
              onRetryEvents={() => void loadCmsEvents()}
              onOpenEvent={(slug) => {
                setEventSlug(slug);
                navigate("event-detail", undefined, slug);
              }}
              onRegisterEvent={(slug) => {
                setEventSlug(slug);
                navigate("event-register", undefined, slug);
              }}
              projectFilter={projectFilter}
              onProjectFilter={setProjectFilter}
              filteredProjects={filteredDirectoryProjects}
              allProjects={directoryProjects}
              activeProject={activeDirectoryProject}
              projectsLoading={projectsLoading}
              projectsError={projectsError}
              projectsAuthRequired={projectsAuthRequired}
              onRetryProjects={() => void loadProjectsDirectory()}
              onGoToDashboard={() => router.push(ROUTES.dashboard)}
              projectReturnPage={projectReturnPage}
              onBackFromProject={() => navigate(projectReturnPage)}
              onOpenProject={(id) => {
                setProjectId(id);
                navigate("project-detail", id);
              }}
              submitProjectOpen={submitProjectOpen}
              onToggleSubmitProject={() => setSubmitProjectOpen((v) => !v)}
              projNameInput={projNameInput}
              onProjNameInput={setProjNameInput}
              projDescInput={projDescInput}
              onProjDescInput={setProjDescInput}
              onSubmitNewProject={async () => {
                if (!getAuthToken()) {
                  showToast(
                    "Sign in on the Builder Dashboard to register your project.",
                    "info",
                  );
                  router.push(ROUTES.dashboard);
                  return;
                }
                if (!projNameInput.trim()) {
                  showToast("Enter a project name.", "error");
                  return;
                }
                try {
                  await saveProjectSetup({
                    projectName: projNameInput.trim(),
                    projectDescription: projDescInput.trim(),
                  });
                  await loadProjectsDirectory();
                  setSubmitProjectOpen(false);
                  setProjNameInput("");
                  setProjDescInput("");
                  showToast("Project saved to MST database.");
                } catch (err) {
                  showToast(
                    err instanceof Error && err.message
                      ? err.message
                      : "Failed to save project.",
                    "error",
                  );
                }
              }}
              grantStartup={grantStartup}
              onGrantStartup={setGrantStartup}
              grantContact={grantContact}
              onGrantContact={setGrantContact}
              grantPitch={grantPitch}
              onGrantPitch={setGrantPitch}
              onSubmitGrantApp={() => {
                if (!grantStartup.trim()) {
                  showToast("Enter your startup name.", "error");
                  return;
                }
                setGrantStartup("");
                setGrantContact("");
                setGrantPitch("");
                showToast("Grant application received for Genesis review.");
              }}
              academyTab={academyTab}
              onAcademyTab={setAcademyTab}
              activeCourse={activeCourse}
              onOpenCourse={(id) => {
                setCourseId(id);
                navigate("course-detail");
              }}
              onNavigate={navigate}
              onToast={showToast}
            />
          )
        )}

        <footer className="site-footer">
          <div>© MST Startup Builder · Powered by MST Blockchain</div>
          <div className="footer-links">
            <button type="button" onClick={() => openOceans()}>
              7 Oceans
            </button>
            <button type="button" onClick={() => navigate("events")}>
              Events
            </button>
            <button type="button" onClick={() => navigate("showcase")}>
              Projects
            </button>
            <button type="button" onClick={() => navigate("academy-plus")}>
              Academy+
            </button>
            <button type="button" onClick={() => router.push(ROUTES.dashboard)}>
              Dashboard
            </button>
            <button type="button" onClick={() => navigate("grants")}>
              Grants
            </button>
          </div>
        </footer>
      </div>

      <Toaster toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}

