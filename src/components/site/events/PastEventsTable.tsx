"use client";

import { useState } from "react";
import type { CollegeEvent } from "@/features/events/events";
import { EventPhoto } from "./EventPhoto";
import { splitVenue, toneOf, yearOf } from "./dates";
import { Chevron } from "./icons";

const uniq = (xs: string[]) => [...new Set(xs.filter(Boolean))].sort();

export function PastEventsTable({
  events,
  onOpen,
}: {
  events: CollegeEvent[];
  onOpen: (slug: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const [year, setYear] = useState("");
  const [type, setType] = useState("");

  const regions = uniq(events.map((e) => splitVenue(e.venue).region || splitVenue(e.venue).city));
  const years = uniq(events.map((e) => yearOf(e.dateIso))).reverse();
  const types = uniq(events.map((e) => e.tag));
  const q = query.trim().toLowerCase();
  const rows = events.filter((e) => {
    const v = splitVenue(e.venue);
    return (
      (!q || [e.title, e.series, e.venue, e.description].join(" ").toLowerCase().includes(q)) &&
      (!region || (v.region || v.city) === region) &&
      (!year || yearOf(e.dateIso) === year) &&
      (!type || e.tag === type)
    );
  });
  const filtered = Boolean(q || region || year || type);

  return (
    <>
      <div className="evx-past-filters">
        <label className="evx-searchbox">
          <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true">
            <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <input
            type="search"
            placeholder="Enter event name or keyword"
            aria-label="Search past events"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select aria-label="Location" value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">Location</option>
          {regions.map((r) => <option key={r}>{r}</option>)}
        </select>
        <select aria-label="Year" value={year} onChange={(e) => setYear(e.target.value)}>
          <option value="">Year</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
        <select aria-label="Event type" value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">Event Type</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
        <button
          type="button"
          className="evx-clear"
          disabled={!filtered}
          onClick={() => { setQuery(""); setRegion(""); setYear(""); setType(""); }}
        >
          Clear All
        </button>
      </div>

      {rows.length === 0 ? (
        <p className="evx-empty">No past events match these filters.</p>
      ) : (
        <table className="evx-table">
          <thead>
            <tr>
              <th>Event Name</th>
              <th>Date</th>
              <th>Location</th>
              <th>Event Type</th>
              <th aria-label="Open" />
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => {
              const v = splitVenue(e.venue);
              return (
                <tr key={e.slug} onClick={() => onOpen(e.slug)}>
                  <td>
                    <span className="evx-row-name">
                      <span className="evx-avatar">
                        <EventPhoto src={e.cover} alt="" sizes="48px" />
                      </span>
                      <button
                        type="button"
                        onClick={(ev) => {
                          ev.stopPropagation();
                          onOpen(e.slug);
                        }}
                      >
                        {e.title}
                      </button>
                    </span>
                  </td>
                  <td className="evx-nowrap">{e.dateLabel || "TBA"}</td>
                  <td>
                    {v.city}
                    {v.region && <span className="evx-muted-block">{v.region}</span>}
                  </td>
                  <td>
                    {e.tag && <span className={`evx-type is-${toneOf(e.tag)}`}>{e.tag}</span>}
                  </td>
                  <td className="evx-chev"><Chevron /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </>
  );
}
