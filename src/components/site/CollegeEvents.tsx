"use client";

import Image from "next/image";
import { useState } from "react";
import type { CollegeEvent } from "@/features/events/events";
import { cn } from "@/lib/cn";

function Photo({
  src,
  alt,
  sizes,
  eager,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <span className="ev-photo-missing">Photo unavailable</span>;
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}

export function EventList({
  events,
  loading,
  error,
  onRetry,
  filter,
  onFilter,
  onOpen,
}: {
  events: CollegeEvent[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  filter: string;
  onFilter: (f: string) => void;
  onOpen: (slug: string) => void;
}) {
  const tags = [...new Set(events.map((e) => e.tag).filter(Boolean))];
  const cities = new Set(events.map((e) => e.venue).filter(Boolean));
  const shown = events.filter(
    (e) =>
      filter === "All" ||
      (filter === "Upcoming" ? e.phase === "upcoming" : e.tag === filter),
  );
  const months = [...new Set(shown.map((e) => e.monthLabel))];

  const hasUpcoming = events.some((e) => e.phase === "upcoming");
  const filters = ["All", ...tags, ...(hasUpcoming ? ["Upcoming"] : [])];
  const counters = [
    { value: events.length, label: "College events" },
    { value: cities.size, label: "Cities" },
    ...tags.map((tag) => ({
      value: events.filter((e) => e.tag === tag).length,
      label: tag,
    })),
  ];

  return (
    <section className="site-section ev-page">
      <header className="ev-head">
        <div>
          <span className="section-kicker">Events &amp; Buildathons</span>
          <h1 className="ev-title">
            <span>MST Blockchain</span>
            on campus.
          </h1>
        </div>
        {events.length > 0 && (
          <dl className="ev-counters">
            {counters.map((c) => (
              <div key={c.label}>
                <dt>{c.label}</dt>
                <dd>{c.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </header>

      {tags.length > 1 && (
        <div className="ev-filters" role="group" aria-label="Filter events">
          {filters.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onFilter(tag)}
              aria-pressed={filter === tag}
              className={cn("ev-filter", filter === tag && "is-active")}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {loading && events.length === 0 && (
        <div className="ev-grid ev-month" role="status" aria-label="Loading events">
          {[0, 1, 2].map((i) => (
            <div key={i} className="ev-skeleton" />
          ))}
        </div>
      )}

      {error && !loading && (
        <div className="pr-notice" role="alert">
          <h2>Could not load events</h2>
          <p>{error}</p>
          <button type="button" className="btn-uc-dark" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="ev-empty">No college events have been published yet.</p>
      )}

      {months.map((month) => {
        const inMonth = shown.filter((e) => e.monthLabel === month);
        return (
          <div key={month || "undated"} className="ev-month">
            <div className="ev-month-label">
              <span>{month || "Date to be announced"}</span>
              <span>
                {inMonth.length} {inMonth.length === 1 ? "event" : "events"}
              </span>
            </div>
            <div className={cn("ev-grid", inMonth.length <= 2 && "is-wide")}>
              {inMonth.map((ev) => (
                <article key={ev.slug} className="ev-card">
                  <div className="ev-frame">
                    <Photo
                      src={ev.cover}
                      alt=""
                      sizes="(max-width: 640px) 90vw, (max-width: 960px) 45vw, 560px"
                    />
                  </div>
                  <div className="ev-meta">
                    <span>{ev.venue}</span>
                    <span>
                      {ev.phase === "upcoming" ? "Upcoming" : ev.tag}
                    </span>
                  </div>
                  <h2 className="ev-card-title">
                    <button type="button" onClick={() => onOpen(ev.slug)}>
                      {ev.title}
                    </button>
                  </h2>
                </article>
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}

export function EventDetail({
  event,
  onBack,
}: {
  event: CollegeEvent;
  onBack: () => void;
}) {
  const [lead, ...rest] = event.photos;
  const facts = [
    { label: "Where", value: event.venue },
    { label: "When", value: event.dateLabel },
    { label: "Programme", value: event.series },
    { label: "Type", value: event.tag },
  ].filter((f) => f.value);

  return (
    <article className="site-section ev-page">
      <button type="button" onClick={onBack} className="uc-intro-pill-btn">
        ← All Events
      </button>

      <h1 className="ev-detail-title">{event.title}</h1>

      <dl className="ev-facts">
        {facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>

      <div className="ev-frame ev-lead">
        <Photo
          src={lead ?? null}
          alt={`${event.title}, photo 1`}
          sizes="(max-width: 960px) 90vw, 1100px"
          eager
        />
      </div>

      <div className="ev-story">
        <div>
          <p className="ev-description">{event.description}</p>
          {event.link && (
            <a
              className="uc-intro-pill-btn"
              href={event.link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {event.link.label} →
            </a>
          )}
        </div>
        {event.topics.length > 0 && (
          <ul className="ev-topics">
            {event.topics.map((t) => (
              <li key={t.heading + t.description}>
                <h2>{t.heading}</h2>
                <p>{t.description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {rest.length > 0 && (
        <div className={cn("ev-gallery", rest.length === 1 && "is-single")}>
          {rest.map((src, i) => (
            <div key={src} className="ev-frame">
              <Photo
                src={src}
                alt={`${event.title}, photo ${i + 2}`}
                sizes="(max-width: 640px) 90vw, 560px"
              />
            </div>
          ))}
        </div>
      )}
    </article>
  );
}
