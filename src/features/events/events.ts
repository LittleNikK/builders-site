export const CMS_IMAGE_PREFIX = "https://ik.imagekit.io/avboeabnm1/";

export interface CollegeEventTopic {
  heading: string;
  description: string;
}

export interface CollegeEvent {
  slug: string;
  series: string;
  title: string;
  tag: string;
  venue: string;
  dateIso: string;
  dateLabel: string;
  monthLabel: string;
  phase: string;
  cover: string | null;
  photos: string[];
  description: string;
  topics: CollegeEventTopic[];
  link: { href: string; label: string } | null;
  /** Registration fee; null = free. Read from the CMS fee/price fields. */
  fee: number | null;
  currency: string;
}

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : "");
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const record = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};
const image = (v: unknown): string | null =>
  str(v).startsWith(CMS_IMAGE_PREFIX) ? str(v) : null;

function formatDate(iso: string, options: Intl.DateTimeFormatOptions): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: "UTC",
  }).format(date);
}

const num = (v: unknown): number | null => {
  const n = typeof v === "number" ? v : Number.parseFloat(str(v));
  return Number.isFinite(n) && n > 0 ? n : null;
};

function toEvent(raw: unknown): CollegeEvent | null {
  const e = record(raw);
  const slug = str(e.slug);
  const series = str(e.heading);
  const title = str(e.subHeading) || series;
  if (!slug || !title) return null;

  const dateIso = str(e.eventDate);
  // The CMS stores month-only dates as the 1st with no time set.
  const monthOnly =
    e.eventTimeSet !== true && new Date(dateIso).getUTCDate() === 1;

  const media = list(e.media)
    .map(record)
    .filter((m) => m.type === "image")
    .map((m) => image(m.url))
    .filter((url): url is string => url !== null);
  const cover = image(e.cardImage) ?? media[0] ?? null;

  const href = str(e.ctaLink) || str(e.bookingLink);

  return {
    slug,
    series,
    title,
    tag: str(e.tag),
    venue: str(e.venue),
    dateIso,
    dateLabel: formatDate(dateIso, {
      ...(monthOnly ? {} : { day: "numeric" }),
      month: "short",
      year: "numeric",
    }),
    monthLabel: formatDate(dateIso, { month: "long", year: "numeric" }),
    phase: str(e.phase).toLowerCase(),
    cover,
    photos: [...new Set(cover ? [cover, ...media] : media)],
    description: str(e.description),
    topics: list(e.keyTopics)
      .map(record)
      .map((t) => ({
        heading: str(t.heading),
        description: str(t.description),
      }))
      .filter((t) => t.heading || t.description),
    link: href.startsWith("https://")
      ? { href, label: str(e.ctaLabel) || "Register" }
      : null,
    fee:
      e.isPaid === false
        ? null
        : num(e.registrationFee ?? e.fee ?? e.price ?? e.ticketPrice),
    currency: str(e.currency).toUpperCase() || "INR",
  };
}

/** Maps the CMS response (array or `{ data: [] }`) to events, newest first. */
export function toCollegeEvents(payload: unknown): CollegeEvent[] {
  const items = Array.isArray(payload) ? payload : list(record(payload).data);
  return items
    .map(toEvent)
    .filter((e): e is CollegeEvent => e !== null)
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));
}
