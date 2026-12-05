"use client";

import { useState } from "react";
import type { CollegeEvent } from "@/features/events/events";
import { formatMoney } from "@/features/events/payment";
import { EventPhoto } from "./EventPhoto";
import { CheckIcon } from "./icons";
import { Lightbox } from "./Lightbox";
import "./events.css";

export function EventDetail({
  event,
  onBack,
  onRegister,
}: {
  event: CollegeEvent;
  onBack: () => void;
  onRegister: () => void;
}) {
  const upcoming = event.phase === "upcoming";
  const [cover, ...photos] = event.photos.length ? event.photos : [event.cover];
  // Photo beside the About text: the first non-cover photo, else the cover.
  const featured = photos.find(Boolean) ?? cover ?? null;
  // Every photo, cover included, for the gallery and the viewer.
  const gallery = event.photos.length ? event.photos : event.cover ? [event.cover] : [];
  const [viewing, setViewing] = useState<number | null>(null);
  const open = (src: string | null) =>
    setViewing(src ? Math.max(0, gallery.indexOf(src)) : 0);
  const sections = [
    { id: "overview", label: "Overview" },
    event.topics.length ? { id: "agenda", label: "Agenda" } : null,
    { id: "info", label: "Info" },
    gallery.length ? { id: "gallery", label: "Gallery" } : null,
  ].filter((s): s is { id: string; label: string } => s !== null);
  const highlights = [
    event.tag,
    event.series,
    event.venue && `In person · ${event.venue}`,
    event.fee ? `Entry ${formatMoney(event.fee, event.currency)}` : "Free entry",
  ].filter(Boolean) as string[];

  return (
    <article className="evx-detail">
      <div className="evx-subhead">
        <div className="evx-subhead-inner">
          <button type="button" onClick={onBack} className="evx-back">
            ← All events
          </button>
          <div className="evx-subhead-title">
            <span className="evx-avatar is-lg">
              <EventPhoto src={event.cover} alt="" sizes="40px" />
            </span>
            <h1>{event.title}</h1>
          </div>
          <nav className="evx-subtabs" aria-label="Event sections">
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className={i === 0 ? "is-active" : undefined}>
                {s.label}
              </a>
            ))}
            {upcoming && (
              <button type="button" onClick={onRegister}>
                Register
              </button>
            )}
          </nav>
        </div>
      </div>

      <section id="overview" className="evx-cover">
        <EventPhoto src={cover ?? null} alt={`${event.title}, cover photo`} sizes="100vw" eager />
        <div className="evx-glass">
          <h2>{event.title}</h2>
          <p className="evx-glass-date">{event.dateLabel || "Date to be announced"}</p>
          {event.tag && <p className="evx-glass-type">{event.tag}</p>}
          {upcoming ? (
            <button type="button" className="evx-btn-accent" onClick={onRegister}>
              {event.fee ? `Register · ${formatMoney(event.fee, event.currency)}` : "Register for free"}
            </button>
          ) : (
            <span className="evx-btn-accent is-disabled">Registrations closed</span>
          )}
          {event.link && (
            <p className="evx-glass-foot">
              More details?{" "}
              <a href={event.link.href} target="_blank" rel="noopener noreferrer">
                {event.link.label} →
              </a>
            </p>
          )}
        </div>
      </section>

      <div className="evx-detail-body">
        <section className={featured ? "evx-about" : "evx-about is-solo"}>
          <div>
            <h2 className="evx-display">{event.series || event.title}</h2>
            <p className="evx-lead">{event.description}</p>
            <dl className="evx-stats-row">
              <div>
                <dd>{event.photos.length}</dd>
                <dt>Photos</dt>
              </div>
              <div>
                <dd>{event.topics.length}</dd>
                <dt>Sessions</dt>
              </div>
              <div>
                <dd>{event.fee ? formatMoney(event.fee, event.currency) : "Free"}</dd>
                <dt>Entry</dt>
              </div>
            </dl>
            <ul className="evx-checks">
              {highlights.map((h) => (
                <li key={h}>
                  <CheckIcon /> {h}
                </li>
              ))}
            </ul>
          </div>
          {featured && (
            <button
              type="button"
              className="evx-feature-photo"
              onClick={() => open(featured)}
              aria-label="Open photo"
            >
              <EventPhoto
                src={featured}
                alt={`${event.title}, featured photo`}
                sizes="(max-width: 1024px) 100vw, 60vw"
              />
            </button>
          )}
        </section>

        {event.topics.length > 0 && (
          <section id="agenda" className="evx-block">
            <h2 className="evx-display">Agenda</h2>
            <p className="evx-display-sub">{event.dateLabel}</p>
            <ol className="evx-agenda">
              {event.topics.map((t, i) => (
                <li key={t.heading + t.description}>
                  <span className="evx-agenda-num">Session {i + 1}</span>
                  <div>
                    <h3>{t.heading}</h3>
                    {t.description && <p>{t.description}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section id="info" className="evx-block">
          <h2 className="evx-display">Info</h2>
          <dl className="evx-info">
            {[
              ["Date", event.dateLabel],
              ["Location", event.venue],
              ["Programme", event.series],
              ["Type", event.tag],
              ["Entry", event.fee ? formatMoney(event.fee, event.currency) : "Free"],
            ]
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
          </dl>
        </section>

        {gallery.length > 0 && (
          <section id="gallery" className="evx-block">
            <h2 className="evx-display">Gallery</h2>
            <p className="evx-display-sub">
              {gallery.length} photo{gallery.length === 1 ? "" : "s"}
            </p>
            <div className="evx-gallery">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  className="evx-gallery-item"
                  onClick={() => setViewing(i)}
                  aria-label={`Open photo ${i + 1} of ${gallery.length}`}
                >
                  <EventPhoto src={src} alt={`${event.title}, photo ${i + 1}`} sizes="(max-width: 640px) 50vw, 400px" />
                  <span className="evx-gallery-zoom" aria-hidden="true">⤢</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {viewing !== null && gallery.length > 0 && (
          <Lightbox
            photos={gallery}
            index={viewing}
            title={event.title}
            onIndex={setViewing}
            onClose={() => setViewing(null)}
          />
        )}

        {upcoming && (
          <section className="evx-final-cta">
            <h2>Join {event.title}</h2>
            <p>{[event.dateLabel, event.venue].filter(Boolean).join(" · ")}</p>
            <button type="button" className="evx-btn-yellow" onClick={onRegister}>
              Register to Attend
            </button>
          </section>
        )}
      </div>
    </article>
  );
}
