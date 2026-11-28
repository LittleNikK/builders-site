import type { Progress } from "./types";
import { OCEANS } from "./oceans.data";

export type ProgressAction =
  | {
      type: "SET_TASK";
      id: string;
      patch: {
        s: "todo" | "checking" | "pending" | "done";
        at?: number;
        tx?: string | null;
        proof?: string | null;
      };
      logText?: string;
      oceanIndex?: number;
      now?: number;
    }
  | {
      type: "MARK_CHARTED";
      oceanIndex: number;
      now?: number;
    }
  | {
      type: "HYDRATE_PROGRESS";
      prog: Progress;
    }
  | {
      type: "RESET_PROGRESS";
      now?: number;
    };

export function blankProgress(now: number = Date.now()): Progress {
  return {
    tasks: {},
    log: [
      {
        t: now,
        text: "Program started. Phase 01 (Genesis) is open.",
        o: 0,
      },
    ],
    charted: {},
  };
}

export function progressReducer(
  state: Progress,
  action: ProgressAction,
): Progress {
  switch (action.type) {
    case "SET_TASK": {
      const ts = action.now ?? Date.now();
      const prev = state.tasks[action.id];
      const nextRec = {
        ...prev,
        ...action.patch,
      };
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.id]: nextRec,
        },
        log: action.logText
          ? [
              ...state.log,
              {
                t: ts,
                text: action.logText,
                o: action.oceanIndex ?? 0,
              },
            ]
          : state.log,
      };
    }

    case "MARK_CHARTED": {
      if (state.charted[action.oceanIndex] !== undefined) {
        return state;
      }
      const ocean = OCEANS[action.oceanIndex];
      if (!ocean) return state;
      const ts = action.now ?? Date.now();
      return {
        ...state,
        charted: {
          ...state.charted,
          [action.oceanIndex]: ts,
        },
        log: [
          ...state.log,
          {
            t: ts,
            text: `Completed ${ocean.name} · Badge: ${ocean.badge}`,
            o: action.oceanIndex,
          },
        ],
      };
    }

    case "HYDRATE_PROGRESS":
      return action.prog;

    case "RESET_PROGRESS":
      return blankProgress(action.now);
  }
}

