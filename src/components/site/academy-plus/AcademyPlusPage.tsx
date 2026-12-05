"use client";

import { LogoIcon } from "@/components/ui/Icons";
import {
  ACADEMY_PLUS_PRICE,
  BUILD_ROWS,
  CITIES,
  DEALS,
  EVENT_CARDS,
  MENTOR_ROWS,
  MENTOR_TRACKS,
  ONCHAIN_ROWS,
  PERKS,
} from "@/features/academy-plus/academyPlus.data";
import { formatMoney } from "@/features/events/payment";
import { Check, Globe2, Mentor, People } from "./icons";
import "./academy-plus.css";

const LEVELS = [
  { n: "01", name: "Pacific", hue: "#5B91FF" },
  { n: "02", name: "Atlantic", hue: "#00D09C" },
  { n: "03", name: "Indian", hue: "#B088FF" },
  { n: "04", name: "Southern", hue: "#FFA654" },
  { n: "05", name: "Mediterranean", hue: "#5B91FF" },
  { n: "06", name: "Caribbean", hue: "#FF5C5C" },
  { n: "07", name: "Arctic", hue: "#FFD27D" },
];

function Cta({ onJoin }: { onJoin: () => void }) {
  const p = ACADEMY_PLUS_PRICE;
  return (
    <div className="ap-cta">
      <button type="button" className="ap-btn-lg" onClick={onJoin}>
        Become an Academy+ Member
      </button>
      <p className="ap-price">
        {formatMoney(p.monthly, p.currency)}/month charged annually
        {p.isDemo && <span className="ap-demo">demo price</span>}
      </p>
      <p className="ap-price-sub">Includes all access until {p.accessUntil}</p>
    </div>
  );
}

function Rows({ rows }: { rows: { title: string; body: string }[] }) {
  return (
    <div className="ap-rows">
      {rows.map((r) => (
        <div key={r.title} className="ap-row">
          <h3>{r.title}</h3>
          <p>{r.body}</p>
        </div>
      ))}
    </div>
  );
}

export function AcademyPlusPage({ onJoin }: { onJoin: () => void }) {
  return (
    <div className="ap-page is-landing">
      {/* Hero */}
      <header className="ap-hero">
        <h1>Academy+</h1>
      </header>

      <div className="ap-body">

      {/* Membership + perks */}
      <section id="ap-about" className="ap-section">
        <h2 className="ap-h2">
          Your all access membership
          <br />
          to MST Startup Builder
        </h2>
        <p className="ap-sub">
          Mentorship, priority at every event and exclusive perks to help you
          build and ship on MST Blockchain faster.
        </p>
        <h3 className="ap-h3">Benefits &amp; Perks</h3>
        <ul className="ap-perks">
          {PERKS.map((p) => (
            <li key={p}>
              <Check /> {p}
            </li>
          ))}
        </ul>
        <Cta onJoin={onJoin} />
      </section>

      {/* Mentorship */}
      <section id="ap-mentorship" className="ap-section">
        <span className="ap-pill">MENTORSHIP</span>
        <h2 className="ap-h2">1:1 mentorship from builders</h2>
        <p className="ap-sub">
          Work directly with founders and engineers who have shipped on MST.
          Every track is included with your membership.
        </p>
        <div className="ap-tracks">
          {MENTOR_TRACKS.map((t, i) => (
            <div key={t.title} className="ap-track-wrap">
              <div className="ap-track">
                <div className="ap-track-art" style={{ "--ap-h": `${(i * 47) % 360}` } as React.CSSProperties}>
                  <LogoIcon width={44} height={40} />
                </div>
                <strong>{t.title}</strong>
                <span>{t.cadence}</span>
              </div>
              <span className="ap-included">
                <Check /> Included
              </span>
            </div>
          ))}
        </div>
        <Rows rows={MENTOR_ROWS} />
      </section>

      {/* Events */}
      <section id="ap-events" className="ap-section">
        <span className="ap-pill">EVENTS</span>
        <h2 className="ap-h2">
          Priority at every MST event
          <br />
          across India
        </h2>
        <p className="ap-sub">
          Meet founders, builders and mentors at buildathons, workshops and
          meetups wherever you are.
        </p>
        <div className="ap-cards">
          {EVENT_CARDS.map((c, i) => (
            <div key={c.title} className={`ap-card is-${i}`}>
              <h3>{c.title}</h3>
              <p>{c.body}</p>
              <span className="ap-included is-left">
                <Check /> Guaranteed entry
              </span>
            </div>
          ))}
        </div>
        <ul className="ap-cities">
          {CITIES.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <div className="ap-iconstats">
          <div>
            <People />
            <span>Curated founder network</span>
          </div>
          <div>
            <Mentor />
            <span>Mentors at every event</span>
          </div>
        </div>
      </section>

      {/* Buildathon / levels */}
      <section className="ap-section">
        <h2 className="ap-h2">Elevate your builder journey</h2>
        <p className="ap-sub">
          Move through all 7 program levels with faster reviews and focus on
          shipping a product people use.
        </p>
        <div className="ap-levels">
          {LEVELS.map((l) => (
            <div key={l.n} className="ap-level" style={{ "--ap-c": l.hue } as React.CSSProperties}>
              <svg viewBox="0 0 64 64" aria-hidden="true">
                <path d="M32 4L56 32 32 60 8 32z" fill="none" stroke="var(--ap-c)" strokeWidth="3" />
                <path d="M32 16L46 32 32 48 18 32z" fill="var(--ap-c)" opacity="0.85" />
              </svg>
              <strong>{l.n}</strong>
              <span>{l.name}</span>
            </div>
          ))}
          <div className="ap-level is-plus">
            <LogoIcon width={40} height={36} />
            <strong>+</strong>
            <span>Members</span>
          </div>
        </div>
        <div className="ap-iconstats">
          <div>
            <Mentor />
            <span>7 levels, one journey</span>
          </div>
          <div>
            <People />
            <span>Reviewed by the MST team</span>
          </div>
        </div>
        <Rows rows={BUILD_ROWS} />
      </section>

      {/* Perks / deals */}
      <section id="ap-perks" className="ap-section">
        <h2 className="ap-h2">
          Get the best deals and credits
          <br />
          for your startup
        </h2>
        <p className="ap-sub">
          Take your project to the next level with curated benefits for
          Academy+ members.
        </p>
        <div className="ap-deals">
          {DEALS.map((d) => (
            <div key={d.name} className="ap-deal">
              <div className="ap-deal-head">
                <span className="ap-deal-icon" aria-hidden="true">
                  {d.name.slice(0, 1)}
                </span>
                <span>
                  <strong>{d.name}</strong>
                  <small>{d.category}</small>
                </span>
                <span className="ap-deal-globe">
                  <Globe2 />
                </span>
              </div>
              <p>{d.offer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stat rows */}
      <section className="ap-section">
        <div className="ap-statrows">
          {ONCHAIN_ROWS.map((r) => (
            <div key={r.label} className="ap-statrow">
              <div className="ap-stat">
                <strong>{r.stat}</strong>
                <span>{r.label}</span>
              </div>
              <div>
                <p>{r.title}</p>
                <small>{r.note}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="ap-section ap-final">
        <span className="ap-pill">ACADEMY+</span>
        <h2 className="ap-h2">Become a member</h2>
        <p className="ap-sub">
          Academy+ is our commitment to the founders building on MST
          Blockchain: the people, guidance and access you need to go from idea
          to launch.
        </p>
        <p className="ap-sub">
          Join a network of builders who share your ambition and push each
          other to ship.
        </p>
        <Cta onJoin={onJoin} />
      </section>
      </div>
    </div>
  );
}
