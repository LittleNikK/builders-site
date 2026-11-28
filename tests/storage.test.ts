import { beforeEach, describe, expect, it } from "vitest";
import {
  loadStoredState,
  saveStoredState,
  STORAGE_KEY,
} from "@/features/journey/storage";
import { blankProgress } from "@/features/journey/reducer";

describe("storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns null when storage is empty or corrupted", () => {
    expect(loadStoredState()).toBeNull();
    window.localStorage.setItem(STORAGE_KEY, "{not-valid-json");
    expect(loadStoredState()).toBeNull();
  });

  it("resets checking tasks to todo and always returns view: hero", () => {
    const prog = blankProgress(1000);
    prog.tasks.g1 = { s: "checking" };
    prog.tasks.g2 = { s: "done", at: 2000, proof: "https://a.b" };

    saveStoredState({
      prog,
      view: "sea",
      ocean: 3,
      sel: 4,
    });

    const loaded = loadStoredState();
    expect(loaded).not.toBeNull();
    expect(loaded?.view).toBe("hero");
    expect(loaded?.ocean).toBe(3);
    expect(loaded?.sel).toBe(4);
    expect(loaded?.prog.tasks.g1?.s).toBe("todo");
    expect(loaded?.prog.tasks.g2?.s).toBe("done");
  });
});

