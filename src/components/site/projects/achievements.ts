import type { RankedProject } from "@/features/dashboard/ranking";
import type { DirectoryProject } from "@/features/site/types";

export type AchievementTone = "gold" | "silver" | "bronze" | "green" | "blue";

export interface Achievement {
  id: string;
  label: string;
  short: string;
  tone: AchievementTone;
}

const PLACE: Record<number, [string, AchievementTone]> = {
  1: ["1st Place", "gold"],
  2: ["2nd Place", "silver"],
  3: ["3rd Place", "bronze"],
};

/** Achievements earned by a project, derived from its live directory data. */
export function achievementsOf(
  p: DirectoryProject & { rank?: number | undefined },
): Achievement[] {
  const list: Achievement[] = [];
  const place = p.rank && p.levelsCompleted > 0 ? PLACE[p.rank] : undefined;
  if (place)
    list.push({ id: "place", label: place[0], short: `#${p.rank}`, tone: place[1] });
  if (p.certified)
    list.push({ id: "certified", label: "Certified Pioneer", short: "★", tone: "gold" });
  if (p.deployedOnMstTestnet)
    list.push({ id: "testnet", label: "Live on MST Testnet", short: "TN", tone: "green" });
  if (p.levelsCompleted > 0 && !p.certified)
    list.push({
      id: "levels",
      label: `${p.levelsCompleted} level${p.levelsCompleted > 1 ? "s" : ""} completed`,
      short: `L${p.levelsCompleted}`,
      tone: "blue",
    });
  return list;
}

export type { RankedProject };

const PALETTES = [
  ["#0016CB", "#6C7BFF"],
  ["#111827", "#4B5563"],
  ["#047857", "#34D399"],
  ["#7C3AED", "#C4B5FD"],
  ["#B45309", "#FCD34D"],
  ["#BE123C", "#FDA4AF"],
  ["#0E7490", "#67E8F9"],
];

/** Stable generated banner colours (projects have no cover image in the DB). */
export function bannerOf(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0;
  const [a, b] = PALETTES[Math.abs(h) % PALETTES.length] ?? ["#111827", "#4B5563"];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

export const statusOf = (p: DirectoryProject) =>
  p.certified
    ? "Certified"
    : p.deployedOnMstTestnet
      ? "Live on testnet"
      : p.currentLevel
        ? `Level ${p.currentLevel.levelId} · ${p.currentLevel.name}`
        : "In progress";
