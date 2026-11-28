import { describe, expect, it } from "vitest";
import { blankProgress, progressReducer } from "@/features/journey/reducer";

describe("progressReducer", () => {
  it("creates blank progress with initial log entry", () => {
    const p = blankProgress(12345);
    expect(p.tasks).toEqual({});
    expect(p.charted).toEqual({});
    expect(p.log).toEqual([
      { t: 12345, text: "Program started. Phase 01 (Genesis) is open.", o: 0 },
    ]);
  });

  it("handles chain, link, and review task transitions and logs", () => {
    let p = blankProgress(1000);

    // Chain: todo -> checking -> done
    p = progressReducer(p, {
      type: "SET_TASK",
      id: "g1",
      patch: { s: "checking" },
    });
    expect(p.tasks.g1?.s).toBe("checking");
    expect(p.log).toHaveLength(1);

    p = progressReducer(p, {
      type: "SET_TASK",
      id: "g1",
      patch: { s: "done", at: 2000, tx: "0xabc" },
      logText: "Verified on-chain · Create your MST wallet",
      oceanIndex: 0,
      now: 2000,
    });
    expect(p.tasks.g1).toEqual({ s: "done", at: 2000, tx: "0xabc" });
    expect(p.log).toHaveLength(2);

    // Link: todo -> done
    p = progressReducer(p, {
      type: "SET_TASK",
      id: "g2",
      patch: { s: "done", at: 3000, proof: "https://example.com" },
      logText: "Proof accepted · Complete blockchain fundamentals",
      oceanIndex: 0,
      now: 3000,
    });
    expect(p.tasks.g2?.proof).toBe("https://example.com");

    // Review: todo -> pending -> done (preserving proof)
    p = progressReducer(p, {
      type: "SET_TASK",
      id: "g5",
      patch: { s: "pending", at: 4000, proof: "https://forum.mst/1" },
      logText: "Submitted for review · Post your founder intro",
      oceanIndex: 0,
      now: 4000,
    });
    p = progressReducer(p, {
      type: "SET_TASK",
      id: "g5",
      patch: { s: "done", at: 5000 },
      logText: "Approved by guide · Post your founder intro",
      oceanIndex: 0,
      now: 5000,
    });
    expect(p.tasks.g5).toEqual({
      s: "done",
      at: 5000,
      proof: "https://forum.mst/1",
    });
  });

  it("marks ocean charted once and supports reset", () => {
    let p = blankProgress(1000);
    p = progressReducer(p, {
      type: "MARK_CHARTED",
      oceanIndex: 0,
      now: 6000,
    });
    expect(p.charted[0]).toBe(6000);
    expect(p.log).toHaveLength(2);

    // Idempotent if already charted
    p = progressReducer(p, {
      type: "MARK_CHARTED",
      oceanIndex: 0,
      now: 7000,
    });
    expect(p.charted[0]).toBe(6000);
    expect(p.log).toHaveLength(2);

    p = progressReducer(p, { type: "RESET_PROGRESS", now: 8000 });
    expect(p.tasks).toEqual({});
    expect(p.charted).toEqual({});
    expect(p.log[0]?.t).toBe(8000);
  });
});

