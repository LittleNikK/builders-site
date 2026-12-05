"use client";

import type { CollegeEvent } from "@/features/events/events";
import { cn } from "@/lib/cn";
import { BannerEventCard } from "./EventCard";
import { PastEventsTable } from "./PastEventsTable";
import { LogoIcon } from "@/components/ui/Icons";
import "./events.css";

function SectionTitle({ title, count }: { title: string; count: number }) {
  return (
    <h2 className="evx-section-title">
      {title} <span className="evx-count">{count}</span>
    </h2>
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
  onRegister,
}: {
  events: CollegeEvent[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  filter: string;
  onFilter: (f: string) => void;
  onOpen: (slug: string) => void;
  onRegister: (slug: string) => void;
}) {
  const tags = [...new Set(events.map((e) => e.tag).filter(Boolean))];
  const active = tags.includes(filter) ? filter : "All";
  const inTab = events.filter((e) => active === "All" || e.tag === active);
  const upcoming = inTab
    .filter((e) => e.phase === "upcoming")
    .sort((a, b) => a.dateIso.localeCompare(b.dateIso));
  const past = inTab
    .filter((e) => e.phase !== "upcoming")
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  // Featured: the next upcoming event, or the latest one when none are scheduled.
  const featured = upcoming[0] ?? past[0];
  const rest = upcoming.filter((e) => e !== featured);

  return (
    <section className="evx-page">
      <header className="evx-head">
        <div>
          <h1>Events</h1>
          <nav className="evx-tabs" aria-label="Event types">
            {["All", ...tags].map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={active === t}
                className={cn(active === t && "is-active")}
                onClick={() => onFilter(t)}
              >
                {t}
              </button>
            ))}
          </nav>
        </div>
        <LogoIcon className="evx-illustration" width={96} height={88} />
      </header>

      {loading && events.length === 0 && (
        <div role="status" aria-label="Loading events">
          <div className="evx-skeleton" />
          <div className="evx-skeleton" />
        </div>
      )}

      {error && !loading && (
        <div className="evx-notice" role="alert">
          <h2>Could not load events</h2>
          <p>{error}</p>
          <button type="button" className="btn-uc-dark" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <p className="evx-empty">No events have been published yet.</p>
      )}

      {featured && (
        <section className="evx-section">
          <SectionTitle title={upcoming.length ? "Featured" : "Latest"} count={1} />
          <BannerEventCard event={featured} onOpen={onOpen} onRegister={onRegister} />
        </section>
      )}

      {rest.length > 0 && (
        <section className="evx-section">
          <SectionTitle title="Upcoming" count={rest.length} />
          <div className="evx-banner-list">
            {rest.map((ev) => (
              <BannerEventCard key={ev.slug} event={ev} onOpen={onOpen} onRegister={onRegister} />
            ))}
          </div>
        </section>
      )}

      {past.length > 0 && (
        <section className="evx-section">
          <SectionTitle title="Past" count={past.length} />
          <PastEventsTable events={past} onOpen={onOpen} />
        </section>
      )}
    </section>
  );
}
