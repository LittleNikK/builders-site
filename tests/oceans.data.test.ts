import { describe, expect, it } from "vitest";
import { OCEANS } from "@/features/journey/oceans.data";

describe("oceans.data.ts integrity", () => {
  it("contains all 7 oceans with expected numbers, names, and task IDs", () => {
    expect(OCEANS).toHaveLength(7);
    expect(OCEANS.map((o) => [o.n, o.name])).toEqual([
      ["01", "Genesis"],
      ["02", "Builder"],
      ["03", "Creator"],
      ["04", "Prototyper"],
      ["05", "Launcher"],
      ["06", "Mainnet"],
      ["07", "Pioneer"],
    ]);

    expect(OCEANS.map((o) => o.tasks.map((t) => t.id))).toEqual([
      ["g1", "g2", "g3", "g4", "g5"],
      ["b1", "b2", "b3", "b4"],
      ["c1", "c2", "c3"],
      ["p1", "p2", "p3"],
      ["l1", "l2", "l3", "l4"],
      ["m1", "m2", "m3"],
      ["x1", "x2", "x3"],
    ]);
  });
});
