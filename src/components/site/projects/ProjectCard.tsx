import type { RankedProject } from "@/features/dashboard/ranking";
import { AchievementBadges } from "./AchievementBadges";
import { achievementsOf, bannerOf } from "./achievements";

export function ProjectCard({
  project: p,
  onOpen,
}: {
  project: RankedProject;
  onOpen: (id: string) => void;
}) {
  return (
    <li className="pj-card">
      <div className="pj-card-banner" style={{ background: bannerOf(p.id) }}>
        <span className="pj-card-initial" aria-hidden="true">
          {p.projectName.slice(0, 1).toUpperCase()}
        </span>
        <div className="pj-card-corner">
          <AchievementBadges items={achievementsOf(p)} compact />
        </div>
      </div>
      <div className="pj-card-body">
        <h2>
          <button type="button" onClick={() => onOpen(p.id)}>
            {p.projectName}
          </button>
        </h2>
        <p>{p.projectDescription || "No description added yet."}</p>
      </div>
      <div className="pj-card-foot">
        <span className="pj-chip">{p.category || "MST Builder"}</span>
        <span className="pj-card-levels">
          {p.levelsCompleted}/{p.totalLevels || 7} levels
        </span>
      </div>
    </li>
  );
}
