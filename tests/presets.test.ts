import { describe, expect, it } from "vitest";
import { buildPreset } from "@/features/journey/presets";
import { isDone, oState } from "@/features/journey/selectors";

describe("presets", () => {
  const fixedTx = () => "0x" + "a".repeat(64);

  it("builds New explorer preset", () => {
    const res = buildPreset("New explorer", 1000000, fixedTx);
    expect(res.view).toBe("world");
    expect(res.ocean).toBe(0);
    expect(res.sel).toBe(0);
    expect(Object.keys(res.prog.tasks)).toHaveLength(0);
  });

  it("builds Genesis — one to go preset (all Genesis tasks done except g4)", () => {
    const res = buildPreset("Genesis — one to go", 1000000, fixedTx);
    expect(res.view).toBe("sea");
    expect(res.prog.tasks.g1?.s).toBe("done");
    expect(res.prog.tasks.g2?.s).toBe("done");
    expect(res.prog.tasks.g3?.s).toBe("done");
    expect(res.prog.tasks.g4).toBeUndefined();
    expect(res.prog.tasks.g5?.s).toBe("done");
    expect(isDone(0, res.prog)).toBe(false);
  });

  it("builds Mid-voyage preset", () => {
    const res = buildPreset("Mid-voyage", 1000000, fixedTx);
    expect(res.view).toBe("world");
    expect(res.ocean).toBe(3);
    expect(res.sel).toBe(3);
    expect(oState(0, res.prog)).toBe("done");
    expect(oState(1, res.prog)).toBe("done");
    expect(oState(2, res.prog)).toBe("done");
    expect(oState(3, res.prog)).toBe("active");
    expect(res.prog.tasks.p1?.s).toBe("done");
    expect(res.prog.tasks.p3?.s).toBe("pending");
    expect(res.prog.tasks.p3?.proof).toBe("https://tidewater.xyz/sessions");
  });

  it("builds All charted preset", () => {
    const res = buildPreset("All charted", 1000000, fixedTx);
    expect(res.view).toBe("world");
    expect(res.ocean).toBe(6);
    expect(res.sel).toBe(6);
    for (let i = 0; i < 7; i++) {
      expect(isDone(i, res.prog)).toBe(true);
      expect(res.prog.charted[i]).toBeDefined();
    }
  });
});

