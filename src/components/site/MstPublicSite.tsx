"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { useEngine } from "@/features/journey/useEngine";
import { MST_SITE } from "@/features/site/site.data";
import type { PublicPageView, SiteProject } from "@/features/site/types";
import { cn } from "@/lib/cn";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";
import { useViewport } from "@/lib/hooks/useViewport";
import { HomeSections } from "./HomeSections";
import { Preloader } from "./Preloader";
import { SiteNavbar } from "./SiteNavbar";
import { Subpages } from "./Subpages";

export function MstPublicSite() {
  const router = useRouter();
  const { mobile } = useViewport();

  const stageRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLDivElement | null>(null);
  const scrollShellRef = useRef<HTMLDivElement | null>(null);
  const halftoneRef = useRef<HTMLCanvasElement | null>(null);
  const oceansWrapRef = useRef<HTMLElement | null>(null);
  const projOrbitRef = useRef<HTMLElement | null>(null);
  const learnWrapRef = useRef<HTMLElement | null>(null);
  const orbTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [page, setPage] = useState<PublicPageView>("home");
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
  const [eventId, setEventId] = useState("mst-buildathon");
  const [projectId, setProjectId] = useState("databank");
  const [courseId, setCourseId] = useState("fundamentals");
  const [submitProjectOpen, setSubmitProjectOpen] = useState(false);
  const [customProjects, setCustomProjects] = useState<SiteProject[]>([]);

  const [toastMsg, setToastMsg] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [projNameInput, setProjNameInput] = useState("");
  const [projRepoInput, setProjRepoInput] = useState("");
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
          ? { off: 0.88, tilt: 0.65, dist: 2.35 }
          : { off: 0.92, tilt: 0.72, dist: 1.98 },
      );
      void eng.showWorld(-1, 1000);
    },
  });

  useEffect(() => {
    router.prefetch("/oceans");
  }, [router]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3200);
  }, []);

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

  const drawHalftone = useCallback(() => {
    const cv = halftoneRef.current;
    if (!cv) return;
    const w = cv.clientWidth || 1100;
    const h = cv.clientHeight || 150;
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const octx = off.getContext("2d");
    if (!octx) return;
    octx.fillStyle = "#000";
    octx.font = `700 ${Math.round(Math.min(w * 0.145, 130))}px Syne, Archivo, sans-serif`;
    octx.textAlign = "center";
    octx.textBaseline = "middle";
    octx.fillText("MST BUILD", w / 2, h / 2 + 6);
    const data = octx.getImageData(0, 0, w, h).data;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#111111";
    const step = 6;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const a = data[(y * w + x) * 4 + 3] ?? 0;
        if (a > 60) {
          const r = (a / 255) * 2.3;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }, []);

  useEffect(() => {
    if (page !== "home") return;
    const t = setTimeout(drawHalftone, 180);
    return () => clearTimeout(t);
  }, [page, drawHalftone]);

  useEscapeKey(
    useCallback(() => {
      setBentoModalId(null);
      setProjModalId(null);
    }, []),
  );

  const navigate = useCallback((nextPage: PublicPageView) => {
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

  const openOceans = useCallback(
    (oceanIndex?: number) => {
      setPage("home");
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
      if (oceansWrapRef.current) {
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
      if (projOrbitRef.current) {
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
      if (learnWrapRef.current) {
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
  const allProjects = [...customProjects, ...MST_SITE.projects];
  const filteredProjects = allProjects.filter((p) => {
    if (projectFilter === "All") return true;
    if (projectFilter === "Winners") return p.winner;
    return p.status === projectFilter;
  });

  const activeEvent =
    MST_SITE.events.find((ev) => ev.id === eventId) ?? MST_SITE.events[0];
  const activeProject =
    allProjects.find((p) => p.id === projectId) ?? allProjects[0];
  const activeCourse =
    MST_SITE.academyCourses.find((c) => c.id === courseId) ??
    MST_SITE.academyCourses[0];

  const bentoModal =
    MST_SITE.events.find((ev) => ev.id === bentoModalId) ?? null;
  const projModal = allProjects.find((p) => p.id === projModalId) ?? null;

  const isLightScroll = isHome && publicScrollY > 560 && scrollRatio < 0.82;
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
        style={{ opacity: isHome ? 0 : 0.88 }}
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
        className={cn("public-scroll-shell", !isHome && "is-subpage")}
        ref={scrollShellRef}
        onScroll={onPublicScroll}
      >
        <SiteNavbar
          activePage={page}
          isLightNav={isLightScroll || !isHome}
          onGoHome={() => navigate("home")}
          onOpenOceans={() => openOceans()}
          onNavigate={navigate}
        />

        {isHome ? (
          <HomeSections
            site={MST_SITE}
            allProjects={allProjects}
            oceansWrapRef={oceansWrapRef}
            projOrbitRef={projOrbitRef}
            learnWrapRef={learnWrapRef}
            halftoneRef={halftoneRef}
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
              setEventId(id);
              navigate("event-detail");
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
              navigate("project-detail");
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
            newsletterEmail={newsletterEmail}
            onNewsletterInput={setNewsletterEmail}
            onSubscribeNewsletter={() => {
              if (!newsletterEmail.trim()) {
                showToast("Enter an email address first.");
                return;
              }
              setNewsletterEmail("");
              showToast("Subscribed to MST Build alerts.");
            }}
            onOpenOceans={openOceans}
            onNavigate={navigate}
          />
        ) : (
          activeEvent &&
          activeProject &&
          activeCourse && (
            <Subpages
              page={page}
              site={MST_SITE}
              eventFilter={eventFilter}
              onEventFilter={setEventFilter}
              activeEvent={activeEvent}
              onOpenEvent={(id) => {
                setEventId(id);
                navigate("event-detail");
              }}
              regName={regName}
              onRegName={setRegName}
              regEmail={regEmail}
              onRegEmail={setRegEmail}
              onSubmitEventReg={() => {
                if (!regName.trim() || !regEmail.trim()) {
                  showToast("Enter your name and contact.");
                  return;
                }
                setRegName("");
                setRegEmail("");
                showToast(`Registered for ${activeEvent.title}.`);
              }}
              projectFilter={projectFilter}
              onProjectFilter={setProjectFilter}
              filteredProjects={filteredProjects}
              activeProject={activeProject}
              onOpenProject={(id) => {
                setProjectId(id);
                navigate("project-detail");
              }}
              submitProjectOpen={submitProjectOpen}
              onToggleSubmitProject={() => setSubmitProjectOpen((v) => !v)}
              projNameInput={projNameInput}
              onProjNameInput={setProjNameInput}
              projRepoInput={projRepoInput}
              onProjRepoInput={setProjRepoInput}
              projDescInput={projDescInput}
              onProjDescInput={setProjDescInput}
              onSubmitNewProject={() => {
                if (!projNameInput.trim()) {
                  showToast("Enter a project name.");
                  return;
                }
                const np: SiteProject = {
                  id: `custom-${Date.now()}`,
                  name: projNameInput.trim(),
                  tagline:
                    projDescInput.trim() || "Building on MST Chain",
                  category: "Ecosystem · Testnet",
                  badge: "Submitted",
                  status: "Testnet",
                  winner: false,
                  oceanLevel: 1,
                  oceanLabel: "01 · Genesis",
                  grantApproved: "$5,000",
                  grantReleased: "$0",
                  txCount: "12",
                  wallets: "1",
                  gtmFollowers: "140",
                  lastUpdate: "Just now",
                  stack: ["MST Chain", "Solidity"],
                  problem:
                    projDescInput.trim() || "Submitted via Showcase.",
                  solution:
                    projRepoInput.trim() ||
                    "In active development on MST Testnet.",
                  whyMst: "Fast 3.0s finality & 0.001 MSTC fees.",
                  grants: [],
                  buildLog: [
                    { week: "Week 01", text: "Submitted to MST Showcase." },
                  ],
                };
                setCustomProjects((prev) => [np, ...prev]);
                setSubmitProjectOpen(false);
                setProjNameInput("");
                setProjRepoInput("");
                setProjDescInput("");
                showToast(`${np.name} added to Showcase.`);
              }}
              grantStartup={grantStartup}
              onGrantStartup={setGrantStartup}
              grantContact={grantContact}
              onGrantContact={setGrantContact}
              grantPitch={grantPitch}
              onGrantPitch={setGrantPitch}
              onSubmitGrantApp={() => {
                if (!grantStartup.trim()) {
                  showToast("Enter your startup name.");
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
              Showcase
            </button>
            <button type="button" onClick={() => navigate("grants")}>
              Grants
            </button>
            <button type="button" onClick={() => navigate("academy")}>
              Academy+
            </button>
            <button type="button" onClick={() => navigate("about")}>
              About
            </button>
          </div>
        </footer>
      </div>

      {toastMsg && <div className="site-toast">{toastMsg}</div>}
    </div>
  );
}

