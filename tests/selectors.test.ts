import { describe, expect, it } from "vitest";
import { OCEANS } from "@/features/journey/oceans.data";
import { blankProgress } from "@/features/journey/reducer";
import {
  course,
  doneCount,
  firstOpen,
  isDone,
  oState,
  pctOf,
  selectCaption,
  selectConsoleFooter,
} from "@/features/journey/selectors";
import type { Progress } from "@/features/journey/types";

function completeOcean(prog: Progress, oceanIndex: number): Progress {
  const next: Progress = {
    ...prog,
    tasks: { ...prog.tasks },
    charted: { ...prog.charted, [oceanIndex]: 1700000000000 },
  };
  const ocean = OCEANS[oceanIndex];
  if (ocean) {
    for (const t of ocean.tasks) {
      next.tasks[t.id] = { s: "done", at: 1700000000000 };
    }
  }
  return next;
}

describe("selectors", () => {
  it("computes oState, isDone, course, firstOpen, doneCount, pctOf on blank progress", () => {
    const prog = blankProgress(1000);
    expect(isDone(0, prog)).toBe(false);
    expect(oState(0, prog)).toBe("active");
    expect(oState(1, prog)).toBe("locked");
    expect(oState(6, prog)).toBe("locked");
    expect(course(prog)).toBe(0);
    expect(firstOpen(0, prog)).toBe("g1");
    expect(doneCount(0, prog)).toBe(0);
    expect(pctOf(0, prog)).toBe(0);
  });

  it("advances active ocean and course when an ocean completes", () => {
    let prog = blankProgress(1000);
    prog = completeOcean(prog, 0);
    expect(isDone(0, prog)).toBe(true);
    expect(oState(0, prog)).toBe("done");
    expect(oState(1, prog)).toBe("active");
    expect(oState(2, prog)).toBe("locked");
    expect(course(prog)).toBe(1);
    expect(firstOpen(0, prog)).toBeNull();
    expect(firstOpen(1, prog)).toBe("b1");
    expect(pctOf(0, prog)).toBe(100);
  });

  it("returns course = -1 when all 7 oceans are complete", () => {
    let prog = blankProgress(1000);
    for (let i = 0; i < 7; i++) {
      prog = completeOcean(prog, i);
    }
    expect(course(prog)).toBe(-1);
  });

  it("computes selectConsoleFooter for every branch", () => {
    const blank = blankProgress(1000);
    // Active ocean 0 -> Next phase (Builder)
    const activeFoot = selectConsoleFooter(0, blank);
    expect(activeFoot.kicker).toBe("Next phase");
    expect(activeFoot.n).toBe("02");
    expect(activeFoot.target).toEqual({ kind: "cross", oceanIndex: 1 });

    // Locked ocean 2 -> Next phase (Prototyper)
    const lockedFoot = selectConsoleFooter(2, blank);
    expect(lockedFoot.kicker).toBe("Next phase");
    expect(lockedFoot.n).toBe("04");

    // Completed ocean 0 when course is 1 -> Unlocked / Continue to Builder
    const after0 = completeOcean(blank, 0);
    const unlockedFoot = selectConsoleFooter(0, after0);
    expect(unlockedFoot.kicker).toBe("Unlocked");
    expect(unlockedFoot.title).toBe("Continue to Builder");
    expect(unlockedFoot.target).toEqual({ kind: "cross", oceanIndex: 1 });

    // Completed ocean 0 when course is 2 -> Completed / Return to Creator
    const after1 = completeOcean(after0, 1);
    const returnFoot = selectConsoleFooter(0, after1);
    expect(returnFoot.kicker).toBe("Completed");
    expect(returnFoot.title).toBe("Return to Creator");
    expect(returnFoot.target).toEqual({ kind: "cross", oceanIndex: 2 });

    // Last ocean active -> Final phase / Program completion -> world
    let upTo5 = blank;
    for (let i = 0; i < 6; i++) upTo5 = completeOcean(upTo5, i);
    const finalActiveFoot = selectConsoleFooter(6, upTo5);
    expect(finalActiveFoot.n).toBe("—");
    expect(finalActiveFoot.kicker).toBe("Final phase");
    expect(finalActiveFoot.title).toBe("Program completion");
    expect(finalActiveFoot.target).toEqual({ kind: "world", oceanIndex: 6 });

    // All done -> All phases complete -> Open activity log
    const allDone = completeOcean(upTo5, 6);
    const allDoneFoot = selectConsoleFooter(6, allDone);
    expect(allDoneFoot.n).toBe("07");
    expect(allDoneFoot.kicker).toBe("All phases complete");
    expect(allDoneFoot.target).toEqual({ kind: "log" });
  });

  it("computes selectCaption text rules for dive, surface, and cross", () => {
    expect(selectCaption(null, false).lineOp).toBe(0);

    const diveOut = selectCaption({ k: "dive", to: 0, ph: "out" }, false);
    expect(diveOut.line).toBe("Loading Genesis · 32°N 040°W");
    expect(diveOut.lineOp).toBe(1);
    expect(diveOut.bigOp).toBe(0);

    const diveArrive = selectCaption({ k: "dive", to: 0, ph: "arrive" }, true);
    expect(diveArrive.line).toBe("");
    expect(diveArrive.bigOp).toBe(1);
    expect(diveArrive.bigY).toBe("0px");
    expect(diveArrive.size).toBe("46px");

    const surface = selectCaption({ k: "surface", to: 0 }, false);
    expect(surface.line).toBe("Returning to world map");
    expect(surface.lineOp).toBe(1);

    const crossLeave = selectCaption(
      { k: "cross", from: 0, to: 1, ph: "leave" },
      false,
    );
    expect(crossLeave.line).toBe("Leaving Genesis");

    const crossMid = selectCaption(
      { k: "cross", from: 0, to: 1, ph: "cross" },
      false,
    );
    expect(crossMid.line).toBe("Transitioning to Builder");

    const crossArrive = selectCaption(
      { k: "cross", from: 0, to: 1, ph: "arrive" },
      false,
    );
    expect(crossArrive.line).toBe("");
    expect(crossArrive.bigOp).toBe(1);
    expect(crossArrive.title).toBe("Builder");
  });
});

