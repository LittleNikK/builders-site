import { describe, expect, it } from "vitest";
import { rankProjects } from "@/features/dashboard/ranking";
import type { DirectoryProject } from "@/features/site/types";

const project = (over: Partial<DirectoryProject> & { rank?: number }) =>
  ({
    id: over.projectName,
    projectName: "P",
    badges: [],
    certified: false,
    levelsCompleted: 0,
    deployedOnMstTestnet: false,
    ...over,
  }) as DirectoryProject;

describe("rankProjects", () => {
  it("ranks by certification then levels, with ties sharing a place", () => {
    const ranked = rankProjects([
      project({ projectName: "B", levelsCompleted: 2 }),
      project({ projectName: "C", levelsCompleted: 1 }),
      project({ projectName: "A", levelsCompleted: 2 }),
      project({ projectName: "D", certified: true }),
    ]);
    expect(ranked.map((p) => [p.projectName, p.rank])).toEqual([
      ["D", 1],
      ["A", 2],
      ["B", 2],
      ["C", 4],
    ]);
  });

  it("prefers the backend's rank when every project has one", () => {
    const ranked = rankProjects([
      project({ projectName: "A", certified: true, rank: 2 }),
      project({ projectName: "B", rank: 1 }),
    ]);
    expect(ranked.map((p) => p.projectName)).toEqual(["B", "A"]);
  });
});
