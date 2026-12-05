const fmt = (iso: string, o: Intl.DateTimeFormatOptions) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-GB", { ...o, timeZone: "UTC" }).format(d);
};

/** Calendar-tile parts for an event date ("" when the date is unknown). */
export const dateTile = (iso: string) => ({
  day: fmt(iso, { day: "numeric" }),
  month: fmt(iso, { month: "long" }).toUpperCase(),
  weekday: fmt(iso, { weekday: "short" }),
  year: fmt(iso, { year: "numeric" }),
});

export const yearOf = (iso: string) => fmt(iso, { year: "numeric" });

/** "Sangli, Maharashtra" → { city: "Sangli", region: "Maharashtra" }. */
export const splitVenue = (venue: string) => {
  const parts = venue.split(",").map((p) => p.trim()).filter(Boolean);
  return {
    city: parts.slice(0, -1).join(", ") || parts[0] || "",
    region: parts.length > 1 ? parts[parts.length - 1] : "",
  };
};

/** Stable colour per event type, for pills. */
const TONES = ["pink", "green", "blue", "amber", "violet"] as const;
export const toneOf = (tag: string) => {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) | 0;
  return TONES[Math.abs(h) % TONES.length];
};
