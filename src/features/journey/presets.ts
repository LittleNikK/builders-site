import { OCEANS } from "./oceans.data";
import { generateRandomTxHash } from "./service";
import type { PresetName, Progress, TaskDef, View } from "./types";

export interface PresetResult {
  prog: Progress;
  view: View;
  ocean: number;
  sel: number;
}

export function buildPreset(
  name: PresetName,
  now: number = Date.now(),
  txGen: () => string = generateRandomTxHash,
): PresetResult {
  const day = 86400000;
  const prog: Progress = { tasks: {}, log: [], charted: {} };
  let t0 = now - day * 18;

  const log = (text: string, o: number) => {
    prog.log.push({ t: t0, text, o });
    t0 += day * 0.45;
  };

  const doneTask = (oi: number, t: TaskDef) => {
    prog.tasks[t.id] = {
      s: "done",
      at: t0,
      tx: t.type === "chain" ? txGen() : null,
      proof: t.type !== "chain" ? `https://tidewater.xyz/${t.id}` : null,
    };
    const prefix =
      t.type === "chain"
        ? "Verified on-chain · "
        : t.type === "link"
          ? "Proof accepted · "
          : "Approved by guide · ";
    log(prefix + t.title, oi);
  };

  const chart = (oi: number) => {
    const ocean = OCEANS[oi];
    if (!ocean) return;
    prog.charted[oi] = t0;
    log(`Completed ${ocean.name} · Badge: ${ocean.badge}`, oi);
  };

  log("Program started. Phase 01 (Genesis) is open.", 0);

  let view: View = "world";
  let ocean = 0;
  let sel = 0;

  if (name === "Genesis — one to go") {
    const genesis = OCEANS[0];
    if (genesis) {
      genesis.tasks.forEach((t, k) => {
        if (k !== 3) doneTask(0, t);
      });
    }
    view = "sea";
  } else if (name === "Mid-voyage") {
    for (let i = 0; i < 3; i++) {
      const o = OCEANS[i];
      if (o) {
        o.tasks.forEach((t) => doneTask(i, t));
        chart(i);
      }
    }
    const p4 = OCEANS[3];
    if (p4) {
      const t0Task = p4.tasks[0];
      const t2Task = p4.tasks[2];
      if (t0Task) doneTask(3, t0Task);
      prog.tasks.p3 = {
        s: "pending",
        at: t0,
        proof: "https://tidewater.xyz/sessions",
      };
      if (t2Task) log(`Submitted for review · ${t2Task.title}`, 3);
    }
    sel = 3;
    ocean = 3;
  } else if (name === "All charted") {
    for (let i = 0; i < 7; i++) {
      const o = OCEANS[i];
      if (o) {
        o.tasks.forEach((t) => doneTask(i, t));
        chart(i);
      }
    }
    sel = 6;
    ocean = 6;
  }

  return { prog, view, ocean, sel };
}

