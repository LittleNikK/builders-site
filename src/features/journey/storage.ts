import type { Progress, View } from "./types";

export const STORAGE_KEY = "mst7.v1";

export interface StoredJourneyState {
  prog: Progress;
  view: View;
  ocean: number;
  sel: number;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function loadStoredState(): StoredJourneyState | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || !isRecord(parsed.prog)) return null;

    const rawProg = parsed.prog;
    const rawTasks = isRecord(rawProg.tasks) ? rawProg.tasks : {};
    const sanitizedTasks: Progress["tasks"] = {};

    for (const [id, rec] of Object.entries(rawTasks)) {
      if (!isRecord(rec) || typeof rec.s !== "string") continue;
      const status =
        rec.s === "checking"
          ? "todo"
          : rec.s === "todo" ||
              rec.s === "pending" ||
              rec.s === "done"
            ? rec.s
            : "todo";
      sanitizedTasks[id] = {
        s: status,
        ...(typeof rec.at === "number" ? { at: rec.at } : {}),
        ...(rec.tx !== undefined
          ? { tx: typeof rec.tx === "string" ? rec.tx : null }
          : {}),
        ...(rec.proof !== undefined
          ? { proof: typeof rec.proof === "string" ? rec.proof : null }
          : {}),
      };
    }

    const rawLog = Array.isArray(rawProg.log) ? rawProg.log : [];
    const sanitizedLog: Progress["log"] = [];
    for (const item of rawLog) {
      if (
        isRecord(item) &&
        typeof item.t === "number" &&
        typeof item.text === "string" &&
        typeof item.o === "number"
      ) {
        sanitizedLog.push({ t: item.t, text: item.text, o: item.o });
      }
    }

    const rawCharted = isRecord(rawProg.charted) ? rawProg.charted : {};
    const sanitizedCharted: Progress["charted"] = {};
    for (const [k, v] of Object.entries(rawCharted)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && typeof v === "number") {
        sanitizedCharted[idx] = v;
      }
    }

    const ocean =
      typeof parsed.ocean === "number" &&
      parsed.ocean >= 0 &&
      parsed.ocean < 7
        ? parsed.ocean
        : 0;
    const sel =
      typeof parsed.sel === "number" && parsed.sel >= 0 && parsed.sel < 7
        ? parsed.sel
        : 0;

    return {
      prog: {
        tasks: sanitizedTasks,
        log: sanitizedLog,
        charted: sanitizedCharted,
      },
      // Legacy load() always returns view: 'hero' regardless of saved view
      view: "hero",
      ocean,
      sel,
    };
  } catch {
    return null;
  }
}

export function saveStoredState(state: StoredJourneyState): void {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

