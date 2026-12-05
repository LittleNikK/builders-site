import type { CollegeEvent } from "@/features/events/events";
import { formatMoney } from "@/features/events/payment";
import { DateTab } from "./DateTab";
import { EventPhoto } from "./EventPhoto";
import { PinIcon, TagIcon } from "./icons";

/** Wide dark banner card (Featured / Upcoming), date tab hanging from the top. */
export function BannerEventCard({
  event: ev,
  onOpen,
  onRegister,
}: {
  event: CollegeEvent;
  onOpen: (slug: string) => void;
  onRegister: (slug: string) => void;
}) {
  const upcoming = ev.phase === "upcoming";
  return (
    <article className="evx-banner">
      <div className="evx-banner-media" aria-hidden="true">
        <EventPhoto src={ev.cover} alt="" sizes="(max-width: 960px) 90vw, 760px" eager />
      </div>
      <div className="evx-banner-body">
        <DateTab iso={ev.dateIso} />
        <h3 className="evx-banner-title">
          <button type="button" onClick={() => onOpen(ev.slug)}>
            {ev.title}
          </button>
        </h3>
        <div className="evx-banner-pills">
          {ev.venue && (
            <span className="evx-gpill is-strong">
              <PinIcon /> {ev.venue}
            </span>
          )}
          {ev.tag && (
            <span className="evx-gpill">
              <TagIcon /> {ev.tag}
            </span>
          )}
          {upcoming && (
            <span className="evx-gpill">
              {ev.fee ? formatMoney(ev.fee, ev.currency) : "Free"}
            </span>
          )}
        </div>
        {upcoming ? (
          <button type="button" className="evx-btn-yellow" onClick={() => onRegister(ev.slug)}>
            Register to Attend
          </button>
        ) : (
          <button type="button" className="evx-btn-yellow" onClick={() => onOpen(ev.slug)}>
            View Event
          </button>
        )}
      </div>
    </article>
  );
}
