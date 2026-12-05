import { dateTile } from "./dates";

/** White calendar tab that hangs from the top edge of a banner card. */
export function DateTab({ iso }: { iso: string }) {
  const t = dateTile(iso);
  return (
    <span className="evx-datetab">
      {t.day ? (
        <>
          <span className="evx-datetab-month">{t.month}</span>
          <strong>{t.day}</strong>
          <span className="evx-datetab-week">{t.weekday}</span>
        </>
      ) : (
        <strong className="is-tba">TBA</strong>
      )}
    </span>
  );
}
