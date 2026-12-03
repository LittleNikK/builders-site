import type { DirectoryProject } from "@/features/site/types";

export type RankedProject = DirectoryProject & { rank: number };

type WithServerRank = DirectoryProject & { rank?: unknown };

const serverRank = (p: WithServerRank) =>
  typeof p.rank === "number" && p.rank > 0 ? p.rank : null;

// Compared in order; a higher value ranks first.
const score = (p: DirectoryProject) => [
  p.certified ? 1 : 0,
  p.levelsCompleted || 0,
  p.badges?.length ?? 0,
  p.deployedOnMstTestnet ? 1 : 0,
];

const compareScore = (a: DirectoryProject, b: DirectoryProject) => {
  const other = score(b);
  return score(a).reduce((diff, v, i) => diff || (other[i] ?? 0) - v, 0);
};

/**
 * Orders projects for the leaderboard. Uses the backend's `rank` when every
 * project has one; otherwise ranks by progress, with ties sharing a place.
 */
export function rankProjects(projects: DirectoryProject[]): RankedProject[] {
  if (projects.every((p) => serverRank(p) !== null)) {
    return projects
      .map((p) => ({ ...p, rank: serverRank(p) as number }))
      .sort((a, b) => a.rank - b.rank);
  }
  const sorted = [...projects].sort(
    (a, b) => compareScore(a, b) || a.projectName.localeCompare(b.projectName),
  );
  const ranked: RankedProject[] = [];
  sorted.forEach((p, i) => {
    const previous = ranked[i - 1];
    const tied = previous && compareScore(previous, p) === 0;
    ranked.push({ ...p, rank: tied ? previous.rank : i + 1 });
  });
  return ranked;
}
