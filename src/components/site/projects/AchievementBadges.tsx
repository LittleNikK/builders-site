import { useId } from "react";
import type { Achievement, AchievementTone } from "./achievements";

const COLORS: Record<AchievementTone, { light: string; dark: string; ribbon: string; ink: string }> = {
  gold: { light: "#FDE68A", dark: "#D97706", ribbon: "#FFFFFF", ink: "#78350F" },
  silver: { light: "#F3F4F6", dark: "#9CA3AF", ribbon: "#6B7280", ink: "#1F2937" },
  bronze: { light: "#FDBA74", dark: "#9A3412", ribbon: "#DC2626", ink: "#FFFFFF" },
  green: { light: "#86EFAC", dark: "#15803D", ribbon: "#A3E635", ink: "#14532D" },
  blue: { light: "#7DD3FC", dark: "#1D4ED8", ribbon: "#2563EB", ink: "#FFFFFF" },
};

const star = (cx: number, cy: number, r: number) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
};

/** Body outline per tone: shield, medal, crest, rounded shield. */
function Body({ tone, fill, stroke }: { tone: AchievementTone; fill: string; stroke: string }) {
  const common = { fill, stroke, strokeWidth: 1.5 };
  switch (tone) {
    case "gold":
      return <path d="M10 6h44v26c0 16-10 24-22 28C20 56 10 48 10 32z" {...common} />;
    case "bronze":
      return <path d="M32 4l22 8v22l-6 16-16 10-16-10-6-16V12z" {...common} />;
    case "green":
      return <path d="M12 6h40v30c0 14-9 22-20 24-11-2-20-10-20-24z" {...common} />;
    default:
      return <circle cx="32" cy="32" r="25" {...common} />;
  }
}

function BadgeArt({ a }: { a: Achievement }) {
  const id = useId().replace(/:/g, "");
  const c = COLORS[a.tone];
  const stars = a.tone === "blue" || a.tone === "silver" ? 16 : a.tone === "green" ? 48 : null;
  return (
    <svg viewBox="0 0 64 64" className="pj-badge-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c.light} />
          <stop offset="1" stopColor={c.dark} />
        </linearGradient>
        <pattern id={`s${id}`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="1" height="4" fill="#FFFFFF" opacity="0.18" />
        </pattern>
      </defs>
      <Body tone={a.tone} fill={`url(#g${id})`} stroke={c.dark} />
      <Body tone={a.tone} fill={`url(#s${id})`} stroke="none" />
      {stars !== null &&
        [-9, 0, 9].map((dx) => (
          <polygon
            key={dx}
            points={star(32 + dx, stars + (dx === 0 ? -1.5 : 0), dx === 0 ? 4 : 3.2)}
            fill={c.ink}
            opacity="0.85"
          />
        ))}
      {/* Ribbon banner across the body, with folded tails. */}
      <path d="M1 27l6-3v14l-6-3 3-4z" fill={c.ribbon} opacity="0.75" />
      <path d="M63 27l-6-3v14l6-3-3-4z" fill={c.ribbon} opacity="0.75" />
      <path d="M6 24q26-6 52 0v14q-26-6-52 0z" fill={c.ribbon} stroke={c.dark} strokeWidth="0.75" />
      <text
        x="32"
        y="34.5"
        textAnchor="middle"
        fontSize={a.short.length > 2 ? 9 : 11}
        fontWeight="800"
        fill={a.tone === "silver" ? "#FFFFFF" : c.ink}
      >
        {a.short}
      </text>
    </svg>
  );
}

/** Badges. `compact` = hanging from the card's top edge on straps. */
export function AchievementBadges({
  items,
  compact = false,
}: {
  items: Achievement[];
  compact?: boolean;
}) {
  if (items.length === 0) return null;
  return (
    <ul className={compact ? "pj-badges is-hanging" : "pj-badges"}>
      {items.map((a, i) => (
        <li
          key={a.id}
          className={`pj-badge is-${a.tone}`}
          title={a.label}
          aria-label={a.label}
          style={compact ? { animationDelay: `${i * 120}ms` } : undefined}
        >
          {compact && <span className="pj-strap" aria-hidden="true" />}
          <BadgeArt a={a} />
          {!compact && <span className="pj-badge-label">{a.label}</span>}
        </li>
      ))}
    </ul>
  );
}
