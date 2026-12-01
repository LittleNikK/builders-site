"use client";

import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
} from "react";
import { OCEANS } from "./oceans.data";
import { buildPreset } from "./presets";
import { blankProgress, progressReducer } from "./reducer";
import {
  firstOpen,
  isDone,
  selectEngineStates,
  st,
} from "./selectors";
import {
  defaultVerificationService,
  type VerificationService,
} from "./service";
import { loadStoredState, saveStoredState } from "./storage";
import type { Progress, TransitionState, View } from "./types";
import { useEngine } from "./useEngine";
import { readDevConfig } from "@/lib/devConfig";
import { useArrowKeys } from "@/lib/hooks/useArrowKeys";
import { useEscapeKey } from "@/lib/hooks/useEscapeKey";
import { useViewport } from "@/lib/hooks/useViewport";

export interface UiState {
  view: View;
  ocean: number;
  sel: number;
  openTask: string | null;
  inputs: Record<string, string>;
  errors: Record<string, string | null>;
  tr: TransitionState | null;
  veil: number;
  veilColor: string;
  veilMs: number;
  flash: number;
  logOpen: boolean;
  unlock: number | null;
  sheet: boolean;
  hover: number;
  uiFadeOut: boolean;
}

const INITIAL_UI: UiState = {
  view: "world",
  ocean: 0,
  sel: 0,
  openTask: null,
  inputs: {},
  errors: {},
  tr: null,
  veil: 1,
  veilColor: "#03060a",
  veilMs: 420,
  flash: 0,
  logOpen: false,
  unlock: null,
  sheet: false,
  hover: -1,
  uiFadeOut: false,
};

type UiPatch =
  | Partial<UiState>
  | ((prev: UiState) => Partial<UiState> | null);

function uiReducer(state: UiState, patch: UiPatch): UiState {
  const next = typeof patch === "function" ? patch(state) : patch;
  if (!next) return state;
  return { ...state, ...next };
}

export function useJourneyController(
  verificationService: VerificationService = defaultVerificationService,
) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const markerRef = useRef<HTMLDivElement | null>(null);
  const { vw, vh, mobile } = useViewport();

  const [prog, dispatchProg] = useReducer(
    progressReducer,
    0,
    () => blankProgress(0),
  );
  const [ui, dispatchUi] = useReducer(uiReducer, INITIAL_UI);
  const hydratedRef = useRef(false);

  const busyRef = useRef(false);
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const abortControllerRef = useRef<AbortController | null>(null);
  const devConfigRef = useRef(readDevConfig(""));

  const stateRef = useRef({ prog, ui, mobile, vw, vh });
  useEffect(() => {
    stateRef.current = { prog, ui, mobile, vw, vh };
  });

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const wait = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        scheduleTimer(resolve, ms);
      }),
    [scheduleTimer],
  );

  // Cleanup all timers and in-flight verification requests on unmount
  useEffect(() => {
    const timers = timersRef.current;
    const ac = new AbortController();
    abortControllerRef.current = ac;
    return () => {
      timers.forEach((id) => clearTimeout(id));
      timers.clear();
      ac.abort();
    };
  }, []);

  // Hydrate from localStorage or dev preset after mount (SSR-safe)
  useEffect(() => {
    const cfg = readDevConfig();
    devConfigRef.current = cfg;

    if (cfg.demoMode && cfg.preset && cfg.preset !== "Saved progress") {
      const p = buildPreset(cfg.preset);
      dispatchProg({ type: "HYDRATE_PROGRESS", prog: p.prog });
      dispatchUi({
        view: p.view,
        ocean: p.ocean,
        sel: p.sel,
        openTask: p.view === "sea" ? firstOpen(p.ocean, p.prog) : null,
      });
    } else {
      const stored = loadStoredState();
      const params =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search)
          : null;
      const oceanParamRaw = params?.get("ocean");
      const oceanParam =
        oceanParamRaw !== null &&
        oceanParamRaw !== "" &&
        !Number.isNaN(Number(oceanParamRaw))
          ? Math.max(0, Math.min(OCEANS.length - 1, Number(oceanParamRaw)))
          : null;
      const viewParam = params?.get("view");

      if (stored) {
        dispatchProg({ type: "HYDRATE_PROGRESS", prog: stored.prog });
        const initialView: View = viewParam === "sea" ? "sea" : "world";
        const initialOcean = oceanParam ?? stored.ocean;
        const initialSel = oceanParam ?? stored.sel;
        dispatchUi({
          view: initialView,
          ocean: initialOcean,
          sel: initialSel,
          openTask:
            initialView === "sea"
              ? firstOpen(initialOcean, stored.prog)
              : null,
        });
      } else {
        dispatchProg({ type: "RESET_PROGRESS", now: Date.now() });
        if (oceanParam !== null || viewParam === "sea") {
          const initialView: View = viewParam === "sea" ? "sea" : "world";
          const initialOcean = oceanParam ?? 0;
          dispatchUi({
            view: initialView,
            ocean: initialOcean,
            sel: initialOcean,
          });
        }
      }
    }
    hydratedRef.current = true;
  }, []);

  // Persist whenever prog, view, ocean, or sel change after hydration
  useEffect(() => {
    if (!hydratedRef.current) return;
    saveStoredState({
      prog,
      view: ui.view,
      ocean: ui.ocean,
      sel: ui.sel,
    });
  }, [prog, ui.view, ui.ocean, ui.sel]);

  const selectOceanRef = useRef<(i: number) => void>(() => {});
  const hoverOceanRef = useRef<(i: number) => void>(() => {});

  const { engineRef, glReady, glFail } = useEngine({
    stageRef,
    markerRef,
    onRegionClick: (i) => selectOceanRef.current(i),
    onHover: (i) => hoverOceanRef.current(i),
    onReady: (eng) => {
      const { prog: curProg, ui: curUi } = stateRef.current;
      const sp = devConfigRef.current.speed;
      eng.setStates(selectEngineStates(curProg));
      eng.setSelected(curUi.view === "world" ? curUi.sel : -1);

      busyRef.current = true;
      if (curUi.view === "sea") {
        const p = eng.enterSea(curUi.ocean, 2200 / sp);
        dispatchUi({
          veilMs: 1400,
          veil: 0,
          tr: { k: "dive", to: curUi.ocean, ph: "arrive" },
        });
        void p
          .then(() => wait(600))
          .then(() => {
            dispatchUi({ tr: null });
            busyRef.current = false;
          });
      } else {
        dispatchUi({ veilMs: 420, veil: 0 });
        void eng.showWorld(curUi.sel, 900 / sp).then(() => {
          busyRef.current = false;
        });
      }
    },
    onError: () => {
      busyRef.current = false;
      dispatchUi({ veil: 0 });
    },
  });

  // Sync engine whenever relevant state changes
  useEffect(() => {
    const e = engineRef.current;
    if (!e) return;
    e.setStates(selectEngineStates(prog));
    e.setSelected(ui.view === "world" ? ui.sel : -1);
    if (ui.view === "sea") {
      const so = OCEANS[ui.ocean];
      if (so) {
        e.setMilestones(
          so.tasks.map((t) => st(t.id, prog)),
          so.tasks.findIndex((t) => t.id === ui.openTask),
        );
      }
    }
    if (ui.view === "hero" || ui.view === "world") {
      e.setLayout(
        mobile
          ? { off: 0.88, tilt: 0.65, dist: 2.35 }
          : { off: 0.92, tilt: 0.72, dist: 1.98 },
      );
      e.setLabelBounds(0, vw);
      e.setViewShift(0, 0);
    } else {
      e.setLayout(
        mobile
          ? { off: 0.6, tilt: 0.6, dist: 2.6 }
          : { off: 1.0, tilt: 0.85, dist: 2.25 },
      );
      if (mobile) {
        e.setLabelBounds(6, vw - 6);
      } else {
        e.setLabelBounds(vw >= 1180 ? 376 : 12, vw - 416);
      }
      e.setViewShift(mobile ? 0 : -150, mobile ? -vh * 0.1 : 0);
    }
  }, [
    engineRef,
    glReady,
    prog,
    ui.view,
    ui.sel,
    ui.ocean,
    ui.openTask,
    mobile,
    vw,
    vh,
  ]);

  const selectOcean = useCallback(
    (i: number) => {
      const { ui: curUi } = stateRef.current;
      if (curUi.view !== "world" || (curUi.tr && curUi.tr.k === "dive")) {
        return;
      }
      dispatchUi({ sel: i });
      engineRef.current?.focus(i);
    },
    [engineRef],
  );

  const hoverOcean = useCallback(
    (i: number) => {
      if (stateRef.current.ui.hover !== i) {
        dispatchUi({ hover: i });
      }
      engineRef.current?.setHover(i);
    },
    [engineRef],
  );

  useEffect(() => {
    selectOceanRef.current = selectOcean;
    hoverOceanRef.current = hoverOcean;
  }, [selectOcean, hoverOcean]);

  const switchView = useCallback(
    async (nextView: View, extra?: Partial<UiState>) => {
      if (busyRef.current || stateRef.current.ui.uiFadeOut) return;
      dispatchUi({ uiFadeOut: true, logOpen: false });
      await wait(220);
      const nextSel = extra?.sel ?? stateRef.current.ui.sel;
      dispatchUi({ view: nextView, uiFadeOut: false, ...extra });
      if (nextView === "world") {
        engineRef.current?.focus(nextSel);
      }
    },
    [engineRef, wait],
  );

  const dive = useCallback(
    async (i: number, fromPopState = false) => {
      if (busyRef.current) return;
      const eng = engineRef.current;
      const curProg = stateRef.current.prog;
      const targetOcean = OCEANS[i];
      if (!targetOcean) return;

      if (!fromPopState && typeof window !== "undefined") {
        window.history.pushState(
          { journeyView: "sea", ocean: i },
          "",
          `/oceans?ocean=${i}&view=sea`,
        );
      }

      if (!eng) {
        dispatchUi({
          view: "sea",
          ocean: i,
          openTask: firstOpen(i, curProg),
        });
        return;
      }

      busyRef.current = true;
      try {
        const sp = devConfigRef.current.speed;
        const d = 2100 / sp;
        dispatchUi({
          tr: { k: "dive", to: i, ph: "out" },
          veilColor: targetOcean.deep,
          veilMs: Math.round(700 / sp),
          logOpen: false,
        });
        scheduleTimer(() => dispatchUi({ veil: 1 }), d * 0.66);
        await eng.dive(i, d);

        dispatchUi({
          view: "sea",
          ocean: i,
          openTask: firstOpen(i, stateRef.current.prog),
          sheet: false,
        });
        const p = eng.enterSea(i, 2100 / sp);
        await wait(60);
        dispatchUi({
          veilMs: Math.round(1000 / sp),
          veil: 0,
          tr: { k: "dive", to: i, ph: "arrive" },
        });
        await p;
        await wait(700 / sp);
      } finally {
        dispatchUi({ tr: null, veil: 0 });
        busyRef.current = false;
      }
    },
    [engineRef, scheduleTimer, wait],
  );

  const toWorld = useCallback(
    async (selOverride?: number, fromPopState = false) => {
      if (busyRef.current) return;
      const { ui: curUi } = stateRef.current;
      const nextSel = selOverride ?? curUi.ocean;
      const eng = engineRef.current;

      if (
        !fromPopState &&
        typeof window !== "undefined" &&
        window.location.search.includes("view=sea")
      ) {
        window.history.replaceState(
          { journeyView: "world", ocean: nextSel },
          "",
          "/oceans",
        );
      }

      if (!eng) {
        dispatchUi({ view: "world", sel: nextSel });
        return;
      }

      busyRef.current = true;
      try {
        const sp = devConfigRef.current.speed;
        dispatchUi({
          tr: { k: "surface", to: curUi.ocean },
          veilColor: "#03060a",
          veilMs: Math.round(900 / sp),
          logOpen: false,
          unlock: null,
        });
        scheduleTimer(() => dispatchUi({ veil: 1 }), 250 / sp);
        await eng.rise(1250 / sp);
        dispatchUi({ view: "world", sel: nextSel });
        const p = eng.showWorld(nextSel, 1800 / sp);
        dispatchUi({ veilMs: Math.round(900 / sp), veil: 0 });
        await p;
      } finally {
        dispatchUi({ tr: null, veil: 0 });
        busyRef.current = false;
      }
    },
    [engineRef, scheduleTimer],
  );

  useEffect(() => {
    const onPopState = (event: PopStateEvent) => {
      const state = event.state as {
        journeyView?: string;
        ocean?: number;
      } | null;
      const params = new URLSearchParams(window.location.search);
      const isSea =
        state?.journeyView === "sea" || params.get("view") === "sea";
      const curUi = stateRef.current.ui;

      if (!isSea && curUi.view === "sea") {
        busyRef.current = false;
        void toWorld(curUi.ocean, true);
      } else if (isSea && curUi.view !== "sea") {
        const rawOcean = state?.ocean ?? Number(params.get("ocean") ?? curUi.sel);
        const targetOcean = Number.isNaN(rawOcean)
          ? curUi.sel
          : Math.max(0, Math.min(OCEANS.length - 1, rawOcean));
        busyRef.current = false;
        void dive(targetOcean, true);
      }
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [dive, toWorld]);

  const crossTo = useCallback(
    async (j: number) => {
      if (busyRef.current) return;
      const { ui: curUi, prog: curProg } = stateRef.current;
      if (j === curUi.ocean) {
        dispatchUi({ unlock: null });
        return;
      }

      const eng = engineRef.current;
      if (!eng) {
        dispatchUi({
          ocean: j,
          openTask: firstOpen(j, curProg),
          unlock: null,
        });
        return;
      }

      busyRef.current = true;
      try {
        const sp = devConfigRef.current.speed;
        const d = 4600 / sp;
        const from = curUi.ocean;
        dispatchUi({
          tr: { k: "cross", from, to: j, ph: "leave" },
          unlock: null,
          logOpen: false,
          sheet: false,
        });
        scheduleTimer(() => {
          dispatchUi((prev) =>
            prev.tr && prev.tr.k === "cross" && prev.tr.ph === "leave"
              ? { tr: { ...prev.tr, ph: "cross" } }
              : null,
          );
        }, d * 0.24);

        await eng.cross(j, d, () => {
          dispatchUi({
            ocean: j,
            openTask: firstOpen(j, stateRef.current.prog),
            flash: 1,
            tr: { k: "cross", from, to: j, ph: "arrive" },
          });
          scheduleTimer(() => dispatchUi({ flash: 0 }), 140);
        });
        await wait(500 / sp);
      } finally {
        dispatchUi({ tr: null });
        busyRef.current = false;
      }
    },
    [engineRef, scheduleTimer, wait],
  );

  const goHero = useCallback(() => {
    const { ui: curUi } = stateRef.current;
    if (curUi.view === "sea") {
      void toWorld(curUi.ocean).then(() => switchView("hero"));
    } else {
      void switchView("hero");
    }
  }, [switchView, toWorld]);

  const checkOceanCompletion = useCallback(
    (oi: number, nextProg: Progress) => {
      if (isDone(oi, nextProg) && nextProg.charted[oi] === undefined) {
        dispatchProg({ type: "MARK_CHARTED", oceanIndex: oi });
        scheduleTimer(() => {
          const cur = stateRef.current.ui;
          if (cur.view === "sea" && cur.ocean === oi) {
            dispatchUi({ unlock: oi, sheet: false });
          }
        }, 850);
      }
    },
    [scheduleTimer],
  );

  const completeTask = useCallback(
    (
      taskId: string,
      oi: number,
      patch: { s: "done"; at: number; tx?: string | null; proof?: string | null },
      logText: string,
    ) => {
      const prevProg = stateRef.current.prog;
      const simulatedNext = progressReducer(prevProg, {
        type: "SET_TASK",
        id: taskId,
        patch,
        logText,
        oceanIndex: oi,
      });
      dispatchProg({
        type: "SET_TASK",
        id: taskId,
        patch,
        logText,
        oceanIndex: oi,
      });
      checkOceanCompletion(oi, simulatedNext);
    },
    [checkOceanCompletion],
  );

  const verifyTask = useCallback(
    (taskId: string) => {
      const oi = stateRef.current.ui.ocean;
      const task = OCEANS[oi]?.tasks.find((t) => t.id === taskId);
      if (!task) return;

      dispatchProg({
        type: "SET_TASK",
        id: taskId,
        patch: { s: "checking" },
      });

      void verificationService
        .verifyOnChain(taskId, abortControllerRef.current?.signal)
        .then((res) => {
          completeTask(
            taskId,
            oi,
            { s: "done", at: res.at, tx: res.tx },
            `Verified on-chain · ${task.title}`,
          );
        })
        .catch(() => {
          // Aborted on unmount
        });
    },
    [completeTask, verificationService],
  );

  const approveTask = useCallback(
    (taskId: string, oceanOverride?: number) => {
      const oi = oceanOverride ?? stateRef.current.ui.ocean;
      const task = OCEANS[oi]?.tasks.find((t) => t.id === taskId);
      if (!task) return;

      completeTask(
        taskId,
        oi,
        { s: "done", at: Date.now() },
        `Approved by guide · ${task.title}`,
      );
    },
    [completeTask],
  );

  const submitTask = useCallback(
    (taskId: string) => {
      const { ui: curUi } = stateRef.current;
      const oi = curUi.ocean;
      const task = OCEANS[oi]?.tasks.find((t) => t.id === taskId);
      if (!task) return;

      const res = verificationService.validateAndPrepareProof(
        curUi.inputs[taskId] ?? "",
      );
      if (!res.ok) {
        dispatchUi((prev) => ({
          errors: { ...prev.errors, [taskId]: res.error },
        }));
        return;
      }

      dispatchUi((prev) => ({
        errors: { ...prev.errors, [taskId]: null },
      }));

      if (task.type === "link") {
        completeTask(
          taskId,
          oi,
          { s: "done", at: res.at, proof: res.proof },
          `Proof accepted · ${task.title}`,
        );
      } else {
        dispatchProg({
          type: "SET_TASK",
          id: taskId,
          patch: { s: "pending", at: res.at, proof: res.proof },
          logText: `Submitted for review · ${task.title}`,
          oceanIndex: oi,
        });
        if (devConfigRef.current.autoApprove) {
          scheduleTimer(() => {
            if (st(taskId, stateRef.current.prog) === "pending") {
              approveTask(taskId, oi);
            }
          }, 3500);
        }
      }
    },
    [approveTask, completeTask, scheduleTimer, verificationService],
  );

  const setTaskInput = useCallback((taskId: string, value: string) => {
    dispatchUi((prev) => ({
      inputs: { ...prev.inputs, [taskId]: value },
    }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    dispatchUi((prev) => ({
      openTask: prev.openTask === taskId ? null : taskId,
    }));
  }, []);

  const openBuoy = useCallback((taskId: string) => {
    dispatchUi({ openTask: taskId, sheet: true });
  }, []);

  const toggleLog = useCallback(() => {
    dispatchUi((prev) => ({ logOpen: !prev.logOpen }));
  }, []);

  const closeLog = useCallback(() => {
    dispatchUi({ logOpen: false });
  }, []);

  const openLog = useCallback(() => {
    dispatchUi({ logOpen: true });
  }, []);

  const closeUnlock = useCallback(() => {
    dispatchUi({ unlock: null });
  }, []);

  const toggleSheet = useCallback(() => {
    if (stateRef.current.mobile) {
      dispatchUi((prev) => ({ sheet: !prev.sheet }));
    }
  }, []);

  const resetProgress = useCallback(() => {
    if (busyRef.current) return;
    dispatchProg({ type: "RESET_PROGRESS", now: Date.now() });
    dispatchUi({
      view: "world",
      sel: 0,
      ocean: 0,
      openTask: null,
      unlock: null,
      inputs: {},
      errors: {},
    });
    const eng = engineRef.current;
    if (eng) {
      busyRef.current = true;
      void eng.showWorld(0, 1800 / devConfigRef.current.speed).then(() => {
        busyRef.current = false;
      });
    }
  }, [engineRef]);

  useEscapeKey(
    useCallback(() => {
      dispatchUi({ logOpen: false, unlock: null });
    }, []),
  );

  useArrowKeys(
    ui.view === "world",
    useCallback(() => {
      selectOcean((stateRef.current.ui.sel + 6) % 7);
    }, [selectOcean]),
    useCallback(() => {
      selectOcean((stateRef.current.ui.sel + 1) % 7);
    }, [selectOcean]),
  );

  return {
    stageRef,
    markerRef,
    prog,
    ui,
    vw,
    vh,
    mobile,
    glReady,
    glFail,
    switchView,
    dive,
    toWorld,
    crossTo,
    goHero,
    selectOcean,
    hoverOcean,
    verifyTask,
    submitTask,
    approveTask,
    setTaskInput,
    toggleTask,
    openBuoy,
    toggleLog,
    closeLog,
    openLog,
    closeUnlock,
    toggleSheet,
    resetProgress,
  };
}
