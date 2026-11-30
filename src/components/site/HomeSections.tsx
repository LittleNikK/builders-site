"use client";

import Image from "next/image";
import type {
  MstSiteData,
  PublicPageView,
  SiteEvent,
  SiteProject,
} from "@/features/site/types";
import { cn } from "@/lib/cn";
import { cssVars } from "@/lib/cssVars";

export interface CaseStudyItem {
  id: string;
  name: string;
  location: string;
  tier: string;
  byline: string;
  stat1Val: string;
  stat1Lbl: string;
  stat2Val: string;
  stat2Lbl: string;
  stat3Val: string;
  stat3Lbl: string;
  tag: string;
  title: string;
  summary: string;
  metric: string;
  image: string;
}

export interface LearnCardItem {
  num: string;
  kind: string;
  artClass: string;
  chip1: string;
  chip2: string;
  shortArtTitle: string;
  title: string;
  badge: string;
  summary: string;
  action: () => void;
}

export interface HomeSectionsProps {
  site: MstSiteData;
  allProjects: SiteProject[];
  oceansWrapRef: React.RefObject<HTMLElement | null>;
  projOrbitRef: React.RefObject<HTMLElement | null>;
  learnWrapRef: React.RefObject<HTMLElement | null>;
  halftoneRef: React.RefObject<HTMLCanvasElement | null>;
  arcIdx: number;
  onSelectArc: (idx: number) => void;
  bentoModal: SiteEvent | null;
  onOpenBentoModal: (id: string) => void;
  onCloseBentoModal: () => void;
  onOpenEventFullPage: (id: string) => void;
  orbProjectIdx: number;
  orbScrolling: boolean;
  onTapOrbProject: (idx: number, id: string) => void;
  projModal: SiteProject | null;
  onOpenOrbModal: () => void;
  onCloseProjModal: () => void;
  onOpenProjFullPage: (id: string) => void;
  caseStudyIdx: number;
  onCasePrev: () => void;
  onCaseNext: () => void;
  onSelectCase: (idx: number) => void;
  onOpenProject: (id: string) => void;
  learnIdx: number;
  onSelectLearn: (idx: number) => void;
  onLearnPrev: () => void;
  onLearnNext: () => void;
  openFaqIdx: number;
  onToggleFaq: (idx: number) => void;
  newsletterEmail: string;
  onNewsletterInput: (val: string) => void;
  onSubscribeNewsletter: () => void;
  onOpenOceans: (oceanIndex?: number) => void;
  onNavigate: (page: PublicPageView) => void;
}

const ORB_IMAGES = [
  "/assets/editorial/event-buildathon.jpg",
  "/assets/editorial/event-campus.jpg",
  "/assets/editorial/event-summit.jpg",
  "/assets/editorial/split-ocean-aerial.jpg",
] as const;

const RAW_CASES: CaseStudyItem[] = [
  {
    id: "databank",
    name: "DataBank",
    location: "DePIN · HackIndia",
    tier: "Winner",
    byline: "Stage 04 · Prototyper",
    stat1Val: "18.4k",
    stat1Lbl: "Txns",
    stat2Val: "640",
    stat2Lbl: "Wallets",
    stat3Val: "3.0s",
    stat3Lbl: "Finality",
    tag: "DePIN · HackIndia Winner",
    title: "DataBank: Decentralized WiFi Bandwidth Sharing",
    summary:
      "Micro-metered router firmware settling MSTC payouts every 3 seconds with 0.001 MSTC fees across campus zones.",
    metric: "18.4k txns",
    image: "/assets/editorial/event-buildathon.jpg",
  },
  {
    id: "proofeasy",
    name: "ProofEasy",
    location: "Enterprise · MST",
    tier: "Mainnet",
    byline: "Stage 07 · Pioneer",
    stat1Val: "42.1k",
    stat1Lbl: "Docs",
    stat2Val: "3.0s",
    stat2Lbl: "Verify",
    stat3Val: "0.001",
    stat3Lbl: "Fee",
    tag: "Enterprise · Live on MST",
    title: "ProofEasy: Enterprise Document Verification",
    summary:
      "Instant cryptographic verification for hospitals and universities, cutting fraud audits from days to milliseconds.",
    metric: "Live · 3.0s",
    image: "/assets/editorial/event-summit.jpg",
  },
  {
    id: "realx",
    name: "RealX",
    location: "RWA · Institutional",
    tier: "Mainnet",
    byline: "Stage 06 · Sovereign",
    stat1Val: "4,000+",
    stat1Lbl: "TPS",
    stat2Val: "12.5k",
    stat2Lbl: "Assets",
    stat3Val: "100%",
    stat3Lbl: "On-Chain",
    tag: "RWA · Institutional",
    title: "RealX: Fractional Asset Settlement",
    summary:
      "Compliant real-world asset issuance with instant finality and programmable dividend distribution on MST Chain.",
    metric: "4,000+ TPS",
    image: "/assets/editorial/split-ocean-aerial.jpg",
  },
];

const LEARN_ARTS = [
  "is-lav",
  "is-blue",
  "is-amber",
  "is-mint",
  "is-sky",
  "is-rose",
] as const;

export function HomeSections({
  site,
  allProjects,
  oceansWrapRef,
  projOrbitRef,
  learnWrapRef,
  halftoneRef,
  arcIdx,
  onSelectArc,
  bentoModal,
  onOpenBentoModal,
  onCloseBentoModal,
  onOpenEventFullPage,
  orbProjectIdx,
  orbScrolling,
  onTapOrbProject,
  projModal,
  onOpenOrbModal,
  onCloseProjModal,
  onOpenProjFullPage,
  caseStudyIdx,
  onCasePrev,
  onCaseNext,
  onSelectCase,
  onOpenProject,
  learnIdx,
  onSelectLearn,
  onLearnPrev,
  onLearnNext,
  openFaqIdx,
  onToggleFaq,
  newsletterEmail,
  onNewsletterInput,
  onSubscribeNewsletter,
  onOpenOceans,
  onNavigate,
}: HomeSectionsProps) {
  const activeArc = site.funnelStages[arcIdx] ?? site.funnelStages[0];
  const bentoEv0 = site.events[0];
  const bentoEv1 = site.events[1] ?? bentoEv0;
  const bentoEv2 = site.events[2] ?? bentoEv0;
  const bentoEv3 = site.events[3] ?? bentoEv0;
  const bentoEv4 = site.events[4] ?? bentoEv0;

  const orbProjects = allProjects.slice(0, 4);
  const safeOrbIdx = Math.min(3, Math.max(0, orbProjectIdx));
  const activeOrbProj = orbProjects[safeOrbIdx] ?? orbProjects[0];

  const csIdx =
    ((caseStudyIdx % RAW_CASES.length) + RAW_CASES.length) % RAW_CASES.length;
  const activeCase = RAW_CASES[csIdx] ?? RAW_CASES[0];
  const caseProgressPct = `${Math.round(((csIdx + 1) / RAW_CASES.length) * 100)}%`;

  const learnCards: LearnCardItem[] = [
    ...site.academyCourses.slice(0, 3).map((c, idx) => ({
      num: `0${idx + 1}`,
      kind: "Academy+",
      artClass: LEARN_ARTS[idx] ?? "is-lav",
      chip1: "Academy+",
      chip2: `Track 0${idx + 1}`,
      shortArtTitle: c.title,
      title: c.title,
      badge: c.level,
      summary: c.summary,
      action: () => onNavigate("academy"),
    })),
    ...site.grantTracks.slice(0, 3).map((gt, idx) => ({
      num: `0${idx + 4}`,
      kind: "Grant Track",
      artClass: LEARN_ARTS[idx + 3] ?? "is-mint",
      chip1: "Grant Pool",
      chip2: gt.levels,
      shortArtTitle: gt.name,
      title: gt.name,
      badge: gt.range,
      summary: gt.summary,
      action: () => onNavigate("grants"),
    })),
  ];

  return (
    <>
      {/* 1 & 2. Sticky 60fps Video Stage: Hero + Globe Zoom + Blue-to-White Curtain */}
      <div className="uc-video-stage">
        <div className="uc-video-sticky">
          <section
            className="site-hero uc-hero-scrub"
            style={{ paddingTop: "clamp(108px, 16vh, 160px)" }}
          >
            <span
              className="section-kicker"
              style={{
                color: "rgba(255,255,255,0.72)",
                marginBottom: "10px",
                display: "inline-block",
              }}
            >
              MST BLOCKCHAIN · STARTUP BUILDER
            </span>
            <h1 className="hero-headline">
              BUILD ON MST. BUILD YOUR STARTUP.
              <br />
              EARN AS YOU GROW.
            </h1>
            <p className="site-hero-sub">
              A seven-level journey to turn your idea into a real startup.
              Build. Ship. Grow. Earn.
            </p>
            <div className="site-hero-ctas">
              <button
                type="button"
                onClick={() => onOpenOceans()}
                className="btn-site-primary"
                style={{ height: "44px", padding: "0 28px", fontSize: "14px" }}
              >
                Start Your Journey
              </button>
              <button
                type="button"
                onClick={() => onNavigate("showcase")}
                className="btn-site-ghost"
                style={{ height: "44px", padding: "0 26px", fontSize: "14px" }}
              >
                Explore Projects
              </button>
            </div>
          </section>
          <div className="uc-video-curtain" aria-hidden="true" />
        </div>
      </div>

      {/* Pinned Intro */}
      <section className="uc-intro-white">
        <div className="uc-intro-grid">
          <div className="uc-intro-stick">
            <Image
              src="/assets/editorial/intro-ocean.jpg"
              alt="Deep ocean aerial"
              width={640}
              height={420}
              unoptimized
              className="uc-intro-thumb"
            />
            <h2 className="uc-two-tone">
              <span className="is-muted">
                DON&apos;T JUST PARTICIPATE.
                <br />
                BUILD SOMETHING REAL.
              </span>
              <span>
                HACKATHONS, BUILDATHONS
                <br />
                &amp; STARTUP BUILDER.
              </span>
            </h2>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              paddingTop: "4px",
            }}
          >
            <p className="uc-intro-body">
              <strong>Hackathons &amp; Buildathons:</strong> Build innovative
              solutions, compete, collaborate and win prizes across MST
              Blockchain sprints.
            </p>
            <p className="uc-intro-body">
              <strong>Startup Builder:</strong> Take your idea through seven
              stages, earn milestone rewards and build a real startup from
              Pacific to Pioneer.
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "10px",
                marginTop: "8px",
              }}
            >
              <button
                type="button"
                onClick={() => onNavigate("events")}
                className="uc-intro-pill-btn"
              >
                EXPLORE EVENTS →
              </button>
              <button
                type="button"
                onClick={() => onOpenOceans()}
                className="uc-intro-pill-btn"
              >
                START YOUR STARTUP →
              </button>
            </div>

            <div className="uc-intro-divider-label">
              Ecosystem stats · Live program &amp; chain metrics
            </div>

            <div className="uc-counter-stack">
              <div className="uc-counter-item">
                <div className="uc-counter-val">7 Levels</div>
                <div className="uc-counter-lbl">
                  Builders onboarded · Startups building · Startups launched
                </div>
              </div>
              <div className="uc-counter-item">
                <div className="uc-counter-val">7 Badges</div>
                <div className="uc-counter-lbl">
                  Milestones completed · Grants distributed · Mainnet projects
                </div>
              </div>
              <div className="uc-counter-item">
                <div className="uc-counter-val">3.0 s</div>
                <div className="uc-counter-lbl">
                  Ecosystem transactions · Verified community reach
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Seven Oceans Orbital Arc Section */}
      <section className="uc-arc-section" id="journey" ref={oceansWrapRef}>
        <div className="uc-arc-sticky">
          <div className="uc-arc-top-cta">
            <button
              type="button"
              onClick={() => onOpenOceans()}
              className="btn-site-primary"
              style={{ height: "40px", padding: "0 22px" }}
            >
              Explore the Journey →
            </button>
          </div>

          <div className="uc-arc-header">
            <h2 className="uc-arc-title">
              Seven oceans. One journey.
              <span>Your startup.</span>
            </h2>
          </div>

          <div className="uc-arc-bottom-dome">
            <svg
              className="uc-arc-svg"
              viewBox="0 0 1440 420"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 0,420 Q 720,-200 1440,420"
                fill="none"
                stroke="rgba(255,255,255,0.22)"
                strokeWidth="1.5"
              />
              <path
                d="M 120,420 Q 720,-100 1320,420"
                fill="none"
                stroke="rgba(255,255,255,0.10)"
                strokeWidth="1"
                strokeDasharray="6 8"
              />
            </svg>

            <div className="uc-arc-crosshair" aria-hidden="true">
              <div className="uc-arc-dash" />
              <div className="uc-arc-square" />
            </div>

            {activeArc && (
              <div className="uc-arc-apex-phase">
                {activeArc.n} · {activeArc.ocean} — {activeArc.stage}
              </div>
            )}

            <div className="uc-arc-carousel">
              {site.funnelStages.map((an) => {
                const isCurrent = arcIdx === an.idx;
                return (
                  <div
                    key={an.n}
                    className={cn("uc-arc-slide", isCurrent && "is-current")}
                    style={cssVars({ "--idx": String(an.idx) })}
                  >
                    <div className="uc-arc-phase-tag">
                      Level {an.n} · {an.ocean} · {an.grantPct}
                    </div>
                    <p className="uc-arc-desc">{an.objective}</p>
                    <div className="uc-arc-ctas">
                      <button
                        type="button"
                        onClick={() => onOpenOceans(an.idx)}
                        className="btn-site-ghost"
                        style={{
                          height: "36px",
                          padding: "0 18px",
                          fontSize: "12px",
                        }}
                      >
                        Explore {an.stage} →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="uc-arc-dots uc-arc-dots-fixed">
            {site.funnelStages.map((an) => (
              <button
                key={an.n}
                type="button"
                onClick={() => onSelectArc(an.idx)}
                className={cn(
                  "uc-arc-dot-btn",
                  arcIdx === an.idx && "is-active",
                )}
              >
                {an.n}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Full-Screen Bento Section */}
      <section className="uc-bento-section">
        <div className="uc-bento-water-flow" aria-hidden="true" />
        <div className="uc-bento-shell">
          <div className="uc-bento-top-row">
            <div className="uc-bento-intro">
              <div>
                <h2 className="uc-bento-h2">
                  UPCOMING EVENTS,
                  <br />
                  BUILDATHONS &amp; SUMMITS
                </h2>
              </div>
              <p className="uc-bento-lead">
                Compete in MST Buildathons, workshops, developer meetups,
                startup showcases, and demo days—{" "}
                <span>
                  with live tracks, prize pools, sponsors, and direct entry into
                  the Startup Builder.
                </span>
              </p>
              <button
                type="button"
                onClick={() => onNavigate("events")}
                className="uc-bento-cta"
              >
                <span>Register Now</span>
                <span className="uc-bento-cta-circle">»</span>
              </button>
            </div>

            <div className="uc-bento-top-right">
              <div className="uc-bento-avatars-row">
                <div className="uc-bento-avatars">
                  <span
                    className="uc-bento-av"
                    style={{
                      backgroundImage:
                        "url('/assets/editorial/event-buildathon.jpg')",
                    }}
                  />
                  <span
                    className="uc-bento-av"
                    style={{
                      backgroundImage:
                        "url('/assets/editorial/event-campus.jpg')",
                    }}
                  />
                  <span
                    className="uc-bento-av"
                    style={{
                      backgroundImage:
                        "url('/assets/editorial/event-summit.jpg')",
                    }}
                  />
                  <span
                    className="uc-bento-av"
                    style={{
                      backgroundImage:
                        "url('/assets/editorial/intro-ocean.jpg')",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => onNavigate("showcase")}
                    className="uc-bento-av-plus"
                    aria-label="View all builders"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="uc-bento-top-cards">
                {bentoEv0 && (
                  <div
                    className="uc-bento-photo-card"
                    onClick={() => onOpenBentoModal(bentoEv0.id)}
                    style={{
                      backgroundImage:
                        "url('/assets/editorial/event-buildathon.jpg')",
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onOpenBentoModal(bentoEv0.id);
                    }}
                  >
                    <div className="uc-bento-photo-scrim" />
                    <span className="uc-bento-card-arrow uc-bento-card-arrow-light">
                      ↗
                    </span>
                    <div className="uc-bento-photo-inner">
                      <span className="uc-bento-photo-pill">
                        {bentoEv0.date}
                      </span>
                      <h3 className="uc-bento-photo-title">{bentoEv0.title}</h3>
                    </div>
                  </div>
                )}

                {bentoEv1 && (
                  <div
                    className="uc-bento-grid-card"
                    onClick={() => onOpenBentoModal(bentoEv1.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") onOpenBentoModal(bentoEv1.id);
                    }}
                  >
                    <div className="uc-bento-hairlines" aria-hidden="true" />
                    <span className="uc-bento-card-arrow">↗</span>
                    <div
                      style={{
                        position: "relative",
                        zIndex: 2,
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                        marginTop: "auto",
                      }}
                    >
                      <span className="uc-bento-date">{bentoEv1.date}</span>
                      <h3 className="uc-bento-grid-title">{bentoEv1.title}</h3>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="uc-bento-bottom-row">
            {bentoEv2 && (
              <div
                className="uc-bento-split-card"
                onClick={() => onOpenBentoModal(bentoEv2.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onOpenBentoModal(bentoEv2.id);
                }}
              >
                <span className="uc-bento-card-arrow">↗</span>
                <div className="uc-bento-split-left">
                  <span className="uc-bento-date">{bentoEv2.date}</span>
                  <h3 className="uc-bento-split-title">{bentoEv2.title}</h3>
                </div>
                <div
                  className="uc-bento-split-photo"
                  style={{
                    backgroundImage:
                      "url('/assets/editorial/event-campus.jpg')",
                  }}
                />
              </div>
            )}

            {bentoEv3 && (
              <div
                className="uc-bento-stat-card"
                onClick={() => onOpenBentoModal(bentoEv3.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onOpenBentoModal(bentoEv3.id);
                }}
              >
                <span className="uc-bento-card-arrow">↗</span>
                <div className="uc-bento-stat-left">
                  <div className="uc-bento-stat-num">85%</div>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                    }}
                  >
                    <span className="uc-bento-date">{bentoEv3.date}</span>
                    <h3 className="uc-bento-split-title">{bentoEv3.title}</h3>
                  </div>
                </div>
                <div className="uc-bento-taper-bars" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {bentoEv4 && (
              <div
                className="uc-bento-split-card"
                onClick={() => onOpenBentoModal(bentoEv4.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onOpenBentoModal(bentoEv4.id);
                }}
              >
                <span className="uc-bento-card-arrow">↗</span>
                <div className="uc-bento-split-left">
                  <span className="uc-bento-date">{bentoEv4.date}</span>
                  <h3 className="uc-bento-split-title">{bentoEv4.title}</h3>
                </div>
                <div
                  className="uc-bento-split-photo"
                  style={{
                    backgroundImage:
                      "url('/assets/editorial/event-summit.jpg')",
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {bentoModal && (
          <div className="uc-bento-modal-backdrop" onClick={onCloseBentoModal}>
            <div className="uc-bento-modal" onClick={(e) => e.stopPropagation()}>
              <div className="uc-bento-modal-head">
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="uc-pill-light uc-pill-blue">
                    {bentoModal.type}
                  </span>
                  <span className="uc-pill-light">{bentoModal.badge}</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "12px",
                      color: "#6B7280",
                    }}
                  >
                    {bentoModal.date} · {bentoModal.location}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseBentoModal}
                  className="uc-bento-modal-close"
                  aria-label="Close event details"
                >
                  ✕
                </button>
              </div>

              <div className="uc-bento-modal-scroll">
                <h2
                  style={{
                    fontSize: "clamp(26px, 3vw, 36px)",
                    fontWeight: 700,
                    color: "#111111",
                    lineHeight: 1.15,
                    marginBottom: "10px",
                  }}
                >
                  {bentoModal.title}
                </h2>
                <p
                  style={{
                    fontSize: "15px",
                    lineHeight: 1.6,
                    color: "#374151",
                    marginBottom: "20px",
                  }}
                >
                  {bentoModal.summary}
                </p>

                <div className="uc-bento-modal-meta-grid">
                  <div className="uc-bento-modal-box">
                    <span className="uc-bento-modal-lbl">
                      Format &amp; Status
                    </span>
                    <strong>
                      {bentoModal.format} · {bentoModal.status}
                    </strong>
                  </div>
                  <div className="uc-bento-modal-box">
                    <span className="uc-bento-modal-lbl">Prize / Outcome</span>
                    <strong>{bentoModal.prizePool}</strong>
                  </div>
                </div>

                <h4 className="uc-bento-modal-sub">Program Tracks</h4>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: "20px",
                  }}
                >
                  {bentoModal.tracks.map((tr) => (
                    <span key={tr} className="uc-pill-light">
                      {tr}
                    </span>
                  ))}
                </div>

                <h4 className="uc-bento-modal-sub">Schedule</h4>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginBottom: "20px",
                  }}
                >
                  {bentoModal.schedule.map((sc) => (
                    <div
                      key={`${sc.time}-${sc.item}`}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "12px",
                        fontSize: "13.5px",
                      }}
                    >
                      <strong
                        style={{
                          color: "#0016CB",
                          fontFamily: "var(--font-mono)",
                        }}
                      >
                        {sc.time}
                      </strong>
                      <span style={{ color: "#111111", flex: 1 }}>
                        {sc.item}
                      </span>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "12px",
                    paddingTop: "14px",
                    borderTop: "1px solid #E5E7EB",
                    fontSize: "13px",
                    color: "#6B7280",
                  }}
                >
                  <span>
                    Sponsors:{" "}
                    <strong style={{ color: "#111111" }}>
                      {bentoModal.sponsors.join(" · ")}
                    </strong>
                  </span>
                  <span>
                    Judges:{" "}
                    <strong style={{ color: "#111111" }}>
                      {bentoModal.judges.join(" · ")}
                    </strong>
                  </span>
                </div>
              </div>

              <div className="uc-bento-modal-foot">
                <button
                  type="button"
                  onClick={onCloseBentoModal}
                  className="btn-uc-outline"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => onOpenEventFullPage(bentoModal.id)}
                  className="btn-uc-dark"
                >
                  Open Full Event Page →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4A. Concentric Orbital Project Showcase */}
      <section className="uc-proj-orbit-section" ref={projOrbitRef}>
        <div className="uc-proj-orbit-sticky">
          <div className="uc-proj-orbit-head">
            <span className="section-kicker" style={{ color: "#0016cb" }}>
              Featured Startups
            </span>
            <h2 className="uc-proj-orbit-title">
              Projects building across the Seven Oceans
            </h2>
          </div>

          <div className="uc-proj-orbit-stage">
            <div className="uc-proj-ring uc-proj-ring-1" aria-hidden="true" />
            <div className="uc-proj-ring uc-proj-ring-2" aria-hidden="true" />
            <div className="uc-proj-ring uc-proj-ring-3" aria-hidden="true" />

            <svg
              className="uc-proj-travel-svg"
              viewBox="0 0 820 440"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M 90,145 Q 110,330 185,375 Q 430,420 695,75 Q 765,190 735,315"
                stroke="rgba(0, 22, 203, 0.14)"
                strokeWidth="2"
                strokeDasharray="5 7"
              />
              <path
                className="uc-proj-travel-line"
                pathLength="1000"
                d="M 90,145 Q 110,330 185,375 Q 430,420 695,75 Q 765,190 735,315"
                stroke="#0016CB"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>

            {orbProjects.map((op, idx) => (
              <button
                key={op.id}
                type="button"
                onClick={() => onTapOrbProject(idx, op.id)}
                className={cn(
                  "uc-proj-circle-node",
                  `uc-proj-pos-${idx}`,
                  safeOrbIdx === idx && "is-active",
                )}
                style={{
                  backgroundImage: `url('${ORB_IMAGES[idx % ORB_IMAGES.length]}')`,
                }}
                aria-label={op.name}
                title={op.name}
              >
                <span className="uc-proj-circle-tag">{op.name}</span>
              </button>
            ))}

            {activeOrbProj && (
              <div
                className={cn(
                  "uc-proj-chatbox",
                  `is-pos-${safeOrbIdx}`,
                  orbScrolling && "is-scrolling",
                )}
                onClick={onOpenOrbModal}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onOpenOrbModal();
                }}
              >
                <div className="uc-proj-chat-badge">
                  {activeOrbProj.badge} · {activeOrbProj.oceanLabel}
                </div>
                <h3 className="uc-proj-chat-name">{activeOrbProj.name}</h3>
                <p className="uc-proj-chat-desc">
                  {activeOrbProj.tagline}. {activeOrbProj.problem}
                </p>
                <span className="uc-proj-chat-tail" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="uc-proj-orbit-foot">
            <button
              type="button"
              onClick={onOpenOrbModal}
              className="uc-proj-explore-btn"
            >
              <span>Explore This Project</span>
              <span className="uc-proj-explore-icon">›</span>
            </button>
            <div className="uc-proj-sub-links">
              <button
                type="button"
                onClick={() => onNavigate("showcase")}
                className="uc-proj-sub-link"
              >
                Explore All Projects
              </button>
              <button
                type="button"
                onClick={() => onNavigate("leaderboard")}
                className="uc-proj-sub-link"
              >
                Builder Leaderboard
              </button>
            </div>
          </div>
        </div>

        {projModal && (
          <div className="uc-bento-modal-backdrop" onClick={onCloseProjModal}>
            <div className="uc-bento-modal" onClick={(e) => e.stopPropagation()}>
              <div className="uc-bento-modal-head">
                <div
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <span className="uc-pill-light uc-pill-blue">
                    {projModal.badge}
                  </span>
                  <span className="uc-pill-light">{projModal.oceanLabel}</span>
                  <span
                    style={{
                      fontFamily: "var(--font-mono)",
                      fontSize: "12px",
                      color: "#6B7280",
                    }}
                  >
                    {projModal.status}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onCloseProjModal}
                  className="uc-bento-modal-close"
                  aria-label="Close project details"
                >
                  ✕
                </button>
              </div>

              <div className="uc-bento-modal-scroll">
                <h2
                  style={{
                    fontSize: "clamp(26px, 3vw, 36px)",
                    fontWeight: 700,
                    color: "#111111",
                    lineHeight: 1.15,
                    marginBottom: "8px",
                  }}
                >
                  {projModal.name}
                </h2>
                <p
                  style={{
                    fontSize: "15px",
                    fontWeight: 500,
                    color: "#0016CB",
                    marginBottom: "16px",
                  }}
                >
                  {projModal.tagline}
                </p>

                <div className="uc-bento-modal-meta-grid">
                  <div className="uc-bento-modal-box">
                    <span className="uc-bento-modal-lbl">
                      Grant Approved / Released
                    </span>
                    <strong>
                      {projModal.grantApproved} / {projModal.grantReleased}
                    </strong>
                  </div>
                  <div className="uc-bento-modal-box">
                    <span className="uc-bento-modal-lbl">On-Chain Traction</span>
                    <strong>
                      {projModal.txCount} txns · {projModal.wallets} wallets
                    </strong>
                  </div>
                </div>

                <h4 className="uc-bento-modal-sub">Problem</h4>
                <p
                  style={{
                    fontSize: "14.5px",
                    lineHeight: 1.6,
                    color: "#374151",
                    marginBottom: "16px",
                  }}
                >
                  {projModal.problem}
                </p>

                <h4 className="uc-bento-modal-sub">Solution on MST Chain</h4>
                <p
                  style={{
                    fontSize: "14.5px",
                    lineHeight: 1.6,
                    color: "#374151",
                    marginBottom: "16px",
                  }}
                >
                  {projModal.solution}
                </p>

                <h4 className="uc-bento-modal-sub">Tech Stack</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {projModal.stack.map((st) => (
                    <span key={st} className="uc-pill-light">
                      {st}
                    </span>
                  ))}
                </div>
              </div>

              <div className="uc-bento-modal-foot">
                <button
                  type="button"
                  onClick={onCloseProjModal}
                  className="btn-uc-outline"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => onOpenProjFullPage(projModal.id)}
                  className="btn-uc-dark"
                >
                  Open Full Project Page →
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 4B. Builder Stories & Case Studies */}
      <section className="uc-cs-section">
        <div className="uc-cs-shell">
          <div className="uc-cs-top-bar">
            <button
              type="button"
              onClick={() => onNavigate("grants")}
              className="uc-cs-access-pill"
            >
              <span className="uc-cs-access-dot" />
              <span>Builder Stories · Cohort 2026</span>
            </button>
            <h2 className="uc-cs-heading">
              Built in public. Powered by builders.
            </h2>
          </div>

          <div className="uc-cs-grid">
            <div className="uc-cs-left-col">
              {activeCase && (
                <div
                  className="uc-cs-featured-card"
                  onClick={() => onOpenProject(activeCase.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onOpenProject(activeCase.id);
                  }}
                >
                  <div className="uc-cs-featured-left">
                    <span className="uc-cs-case-index">{activeCase.tag}</span>
                    <h3 className="uc-cs-featured-title">{activeCase.title}</h3>
                    <p className="uc-cs-featured-desc">{activeCase.summary}</p>
                    <div className="uc-cs-featured-meta">
                      <span>{activeCase.metric}</span>
                      <span>·</span>
                      <span>{activeCase.byline}</span>
                    </div>
                  </div>
                  <div
                    className="uc-cs-featured-photo"
                    style={{ backgroundImage: `url('${activeCase.image}')` }}
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProject(activeCase.id);
                    }}
                    className="uc-cs-circle-btn uc-cs-featured-arrow"
                    aria-label="Open case study"
                  >
                    ↗
                  </button>
                </div>
              )}

              <div className="uc-cs-controls">
                <div className="uc-cs-arrows">
                  <button
                    type="button"
                    onClick={onCasePrev}
                    className="uc-cs-ctrl-btn"
                    aria-label="Previous case study"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={onCaseNext}
                    className="uc-cs-ctrl-btn"
                    aria-label="Next case study"
                  >
                    →
                  </button>
                </div>
                <div className="uc-cs-progress-track">
                  <div
                    className="uc-cs-progress-fill"
                    style={{ width: caseProgressPct }}
                  />
                </div>
              </div>
            </div>

            <div className="uc-cs-right-col">
              <div className="uc-cs-cards-row">
                {RAW_CASES.map((cs, idx) => (
                  <div
                    key={cs.id}
                    className="uc-cs-card uc-trail-card"
                    onClick={() => {
                      if (idx === csIdx) onOpenProject(cs.id);
                      else onSelectCase(idx);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        if (idx === csIdx) onOpenProject(cs.id);
                        else onSelectCase(idx);
                      }
                    }}
                  >
                    <div className="uc-trail-photo">
                      <div
                        className="uc-trail-photo-img"
                        style={{ backgroundImage: `url('${cs.image}')` }}
                      />
                      <div className="uc-trail-scrim" />
                      <div className="uc-trail-photo-foot">
                        <div>
                          <h4 className="uc-trail-name">{cs.name}</h4>
                          <span className="uc-trail-sub">{cs.location}</span>
                        </div>
                        <span className="uc-trail-pill">Explore</span>
                      </div>
                    </div>

                    <div className="uc-trail-meta">
                      <div className="uc-trail-meta-left">
                        <div className="uc-trail-tier">{cs.tier}</div>
                        <div className="uc-trail-by">{cs.byline}</div>
                        <div className="uc-trail-rule" />
                        <div className="uc-trail-stats">
                          <div>
                            <strong>{cs.stat1Val}</strong>
                            <span>{cs.stat1Lbl}</span>
                          </div>
                          <div>
                            <strong>{cs.stat2Val}</strong>
                            <span>{cs.stat2Lbl}</span>
                          </div>
                          <div>
                            <strong>{cs.stat3Val}</strong>
                            <span>{cs.stat3Lbl}</span>
                          </div>
                        </div>
                      </div>
                      <div className="uc-trail-map-box" aria-hidden="true">
                        <svg viewBox="0 0 64 42" fill="none">
                          <path
                            d="M10,24 C8,10 24,6 32,18 C39,28 54,18 54,28 C54,36 38,36 28,34 C18,32 11,32 10,24 Z"
                            stroke="#111111"
                            strokeWidth="1.4"
                          />
                          <circle cx="34" cy="21" r="2.4" fill="#111111" />
                        </svg>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="uc-cs-editorial">
                <p className="uc-cs-editorial-copy">
                  Built in public. Powered by builders. Founder stories, weekly
                  development updates, product launches, milestone completions,
                  grant unlocks, and video demos across MST Blockchain.
                </p>
                <div className="uc-cs-editorial-foot">
                  <button
                    type="button"
                    onClick={() => onNavigate("showcase")}
                    className="uc-cs-detail-link"
                  >
                    Explore In Details →
                  </button>
                  <div className="uc-cs-partners-line">
                    SARAL · WASMIFY · FORTUNX · BRIDGEKEY · PROOFEASY · CHAINPAY
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Learn & ChainBuilders Grants */}
      <section className="uc-learn-section uc-labs-section" ref={learnWrapRef}>
        <div className="uc-learn-sticky uc-labs-sticky">
          <svg
            className="uc-labs-illust-bg"
            viewBox="0 0 1440 820"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M 60,640 Q 420,160 720,420 T 1380,180"
              stroke="rgba(0,22,203,0.14)"
              strokeWidth="1.6"
              strokeDasharray="6 8"
            />
            <path
              d="M 110,220 Q 520,660 920,340 T 1360,620"
              stroke="rgba(17,17,17,0.08)"
              strokeWidth="1.4"
              strokeDasharray="4 7"
            />
            <g
              transform="translate(86, 150) rotate(-10)"
              stroke="rgba(17,17,17,0.16)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M0,18 C28,6 58,8 78,22 L78,108 C58,94 28,92 0,104 Z" />
              <path d="M156,18 C128,6 98,8 78,22 L78,108 C98,94 128,92 156,104 Z" />
              <line x1="18" y1="38" x2="60" y2="38" />
              <line x1="18" y1="54" x2="58" y2="54" />
              <line x1="96" y1="38" x2="138" y2="38" />
              <line x1="98" y1="54" x2="136" y2="54" />
            </g>
            <g
              transform="translate(1160, 120) rotate(9)"
              stroke="rgba(0,22,203,0.20)"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="85,0 170,38 85,76 0,38" />
              <path d="M32,54 L32,96 C32,110 138,110 138,96 L138,54" />
              <line x1="158" y1="44" x2="158" y2="92" />
              <circle cx="158" cy="96" r="5" />
            </g>
            <g
              transform="translate(120, 560)"
              stroke="rgba(17,17,17,0.13)"
              strokeWidth="1.6"
            >
              <rect x="0" y="0" width="64" height="64" rx="14" />
              <rect x="92" y="28" width="54" height="54" rx="12" />
              <line x1="64" y1="32" x2="92" y2="50" strokeDasharray="4 4" />
              <circle cx="32" cy="32" r="9" />
            </g>
            <g
              transform="translate(1210, 540) rotate(-8)"
              stroke="rgba(0,22,203,0.16)"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M44,12 C24,12 10,27 10,46 C10,59 18,68 26,76 L26,90 L62,90 L62,76 C70,68 78,59 78,46 C78,27 64,12 44,12 Z" />
              <line x1="30" y1="102" x2="58" y2="102" />
              <line x1="35" y1="112" x2="53" y2="112" />
              <line x1="44" y1="-6" x2="44" y2="2" />
              <line x1="88" y1="18" x2="96" y2="12" />
              <line x1="0" y1="18" x2="-8" y2="12" />
            </g>
          </svg>

          <div className="uc-labs-header">
            <span className="section-kicker" style={{ color: "#0016cb" }}>
              ChainBuilders Grants &amp; Academy+
            </span>
            <h2 className="uc-labs-title">
              Learn, ship, and unlock milestone funding
            </h2>
            <div className="uc-labs-cta-row">
              <button
                type="button"
                onClick={() => onNavigate("grants")}
                className="uc-labs-cta-primary"
              >
                Explore Grants →
              </button>
              <button
                type="button"
                onClick={() => onNavigate("academy")}
                className="uc-labs-cta-secondary"
              >
                Open Academy+ →
              </button>
            </div>
          </div>

          <div className="uc-labs-deck-wrap">
            <div className="uc-labs-deck">
              {learnCards.map((lc, idx) => (
                <div
                  key={lc.num}
                  className={cn(
                    "uc-labs-card",
                    idx === learnIdx && "is-active",
                  )}
                  style={cssVars({ "--idx": String(idx) })}
                  onClick={() => {
                    if (idx === learnIdx) lc.action();
                    else onSelectLearn(idx);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      if (idx === learnIdx) lc.action();
                      else onSelectLearn(idx);
                    }
                  }}
                >
                  <div className={cn("uc-labs-art", lc.artClass)}>
                    <div className="uc-labs-art-chips">
                      <span className="uc-labs-chip">{lc.chip1}</span>
                      <span className="uc-labs-chip">{lc.chip2}</span>
                    </div>
                    <div className="uc-labs-art-title">{lc.shortArtTitle}</div>
                  </div>
                  <div className="uc-labs-body">
                    <h3 className="uc-labs-card-title">{lc.title}</h3>
                    <p className="uc-labs-card-desc">{lc.summary}</p>
                    <span className="uc-labs-learn-more">Learn More →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="uc-labs-controls">
            <div className="uc-labs-arrows">
              <button
                type="button"
                onClick={onLearnPrev}
                className="uc-labs-arrow-btn"
                aria-label="Previous card"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={onLearnNext}
                className="uc-labs-arrow-btn"
                aria-label="Next card"
              >
                ›
              </button>
            </div>
            <div className="uc-labs-filters">
              <button
                type="button"
                onClick={() => onSelectLearn(2)}
                className={cn(
                  "uc-labs-filter-pill",
                  learnIdx === 2 && "is-active",
                )}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => onSelectLearn(1)}
                className={cn(
                  "uc-labs-filter-pill",
                  learnIdx < 3 && learnIdx !== 2 && "is-active",
                )}
              >
                Academy+
              </button>
              <button
                type="button"
                onClick={() => onSelectLearn(4)}
                className={cn(
                  "uc-labs-filter-pill",
                  learnIdx >= 3 && "is-active",
                )}
              >
                Grants
              </button>
              <button
                type="button"
                onClick={() => onNavigate("academy")}
                className="uc-labs-filter-pill"
              >
                Explore
              </button>
              <button
                type="button"
                onClick={() => onNavigate("grants")}
                className="uc-labs-filter-pill"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. F.A.Q. Accordion */}
      <section className="uc-faq-wrap uc-faq-modern">
        <div className="uc-faq-frame" aria-hidden="true" />
        <div className="uc-faq-inner">
          <div className="uc-faq-head">
            <span className="uc-faq-kicker">PROGRAM ANSWERS</span>
            <h2 className="uc-faq-title">
              Frequently
              <br />
              Asked Questions
            </h2>
          </div>

          <div className="uc-faq-list">
            {site.faqs.map((fq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={fq.q}
                  className={cn("uc-faq-card", isOpen && "is-open")}
                >
                  <button
                    type="button"
                    onClick={() => onToggleFaq(isOpen ? -1 : idx)}
                    className="uc-faq-card-btn"
                  >
                    <span className="uc-faq-q">{fq.q}</span>
                    <span className="uc-faq-circle">{isOpen ? "×" : "+"}</span>
                  </button>
                  {isOpen && <p className="uc-faq-a">{fq.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. Pulsing Concentric Rings CTA */}
      <section className="uc-cta-rings">
        <div
          className="cta-circ-ring"
          style={{ width: "220px", height: "220px", animationDelay: "0s" }}
        />
        <div
          className="cta-circ-ring"
          style={{ width: "360px", height: "360px", animationDelay: "0.8s" }}
        />
        <div
          className="cta-circ-ring"
          style={{ width: "500px", height: "500px", animationDelay: "1.6s" }}
        />
        <div
          className="cta-circ-ring"
          style={{ width: "640px", height: "640px", animationDelay: "2.4s" }}
        />
        <div
          className="cta-circ-ring"
          style={{ width: "780px", height: "780px", animationDelay: "3.2s" }}
        />
        <div
          className="cta-circ-ring"
          style={{ width: "920px", height: "920px", animationDelay: "4.0s" }}
        />

        <span
          className="section-kicker"
          style={{ position: "relative", zIndex: 2 }}
        >
          Start at Pacific · Earn your way to Pioneer
        </span>
        <h2
          className="section-title"
          style={{
            fontSize: "clamp(30px, 4vw, 52px)",
            position: "relative",
            zIndex: 2,
          }}
        >
          Your idea deserves to be built.
        </h2>
        <button
          type="button"
          onClick={() => onOpenOceans()}
          className="btn-site-primary"
          style={{
            position: "relative",
            zIndex: 2,
            height: "46px",
            padding: "0 30px",
            fontSize: "14px",
          }}
        >
          Start Building on MST →
        </button>
      </section>

      {/* 8. White Footer + Halftone */}
      <section className="uc-footer-white">
        <div
          style={{
            maxWidth: "1240px",
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1.2fr 1fr 1fr",
            gap: "36px",
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <span
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "20px",
                fontWeight: 700,
                color: "#111111",
              }}
            >
              MST BLOCKCHAIN · STARTUP BUILDER
            </span>
            <p
              style={{
                fontSize: "13.5px",
                color: "#52525B",
                maxWidth: "340px",
              }}
            >
              A seven-level journey to turn your idea into a real startup.
              Build. Ship. Grow. Earn.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {site.partners.map((pt) => (
                <span key={pt} className="uc-pill-light">
                  {pt}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <span
              style={{
                fontFamily: "var(--font-mono)",
                fontSize: "11px",
                color: "#6E6E6E",
                textTransform: "uppercase",
              }}
            >
              Stay in the loop
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <input
                value={newsletterEmail}
                onChange={(e) => onNewsletterInput(e.target.value)}
                placeholder="founder@startup.xyz"
                style={{
                  flex: 1,
                  height: "38px",
                  padding: "0 14px",
                  borderRadius: "9999px",
                  border: "1px solid #D1D5DB",
                  fontSize: "13px",
                  color: "#111111",
                  outline: "none",
                }}
              />
              <button
                type="button"
                onClick={onSubscribeNewsletter}
                className="btn-uc-dark"
                style={{ height: "38px", padding: "0 18px" }}
              >
                Subscribe
              </button>
            </div>
            <span style={{ fontSize: "12px", color: "#6E6E6E" }}>
              Discord · Telegram · X · WhatsApp
            </span>
          </div>

          <Image
            src="/assets/editorial/footer-arch.jpg"
            alt="Architectural perspective"
            width={480}
            height={240}
            unoptimized
            className="uc-editorial-img"
            style={{ height: "120px" }}
          />
        </div>

        <div className="uc-halftone-wrap">
          <canvas
            ref={halftoneRef}
            style={{ width: "100%", height: "100%", display: "block" }}
          />
        </div>
      </section>
    </>
  );
}
