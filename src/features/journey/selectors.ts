import { fmt, fmtDay, shortTx } from "@/lib/format";
import { OCEANS } from "./oceans.data";
import type {
  BadgeVM,
  BuoyVM,
  CaptionVM,
  ConsoleFooterVM,
  ConsoleGeometryVM,
  ConsoleSummaryVM,
  DockRowVM,
  OceanDef,
  OceanState,
  Progress,
  SeaIntroVM,
  SeaRouteVM,
  SeaTaskVM,
  TaskStatus,
  TaskType,
  TimelineEntryVM,
  TransitionState,
  UnlockModalVM,
  WorldCardVM,
} from "./types";

const ACCENT = "#5B91FF";
const SUCCESS = "#00A67D";
const INK = "#1B1B1B";
const BORDER = "#E6E8E9";
const SECONDARY = "#BCC0C4";
const WARNING = "#d9822b";

const TYPE_LABEL: Record<TaskType, string> = {
  chain: "On-chain",
  link: "Proof URL",
  review: "Guide review",
};

const TASK_LABEL: Record<TaskStatus, string> = {
  todo: "Pending",
  checking: "Verifying",
  pending: "In review",
  done: "Verified",
};

function getOcean(index: number): OceanDef {
  const found = OCEANS[index] ?? OCEANS[0];
  if (!found) {
    throw new Error("OCEANS dataset is empty");
  }
  return found;
}

export function seaNameOf(region: string): string {
  return region.split(" · ")[0] ?? region;
}

export function st(id: string, prog: Progress): TaskStatus {
  const rec = prog.tasks[id];
  return rec ? rec.s : "todo";
}

export function isDone(i: number, prog: Progress): boolean {
  const ocean = OCEANS[i];
  if (!ocean) return false;
  return ocean.tasks.every((t) => st(t.id, prog) === "done");
}

export function oState(i: number, prog: Progress): OceanState {
  if (isDone(i, prog)) return "done";
  if (i === 0 || isDone(i - 1, prog)) return "active";
  return "locked";
}

export function course(prog: Progress): number {
  for (let i = 0; i < OCEANS.length; i++) {
    if (!isDone(i, prog)) return i;
  }
  return -1;
}

export function currentCourseIndex(prog: Progress): number {
  const c = course(prog);
  return c === -1 ? 6 : c;
}

export function firstOpen(i: number, prog: Progress): string | null {
  const ocean = OCEANS[i];
  if (!ocean) return null;
  const open = ocean.tasks.find((t) => st(t.id, prog) !== "done");
  return open ? open.id : null;
}

export function doneCount(i: number, prog: Progress): number {
  const ocean = OCEANS[i];
  if (!ocean) return 0;
  return ocean.tasks.filter((t) => st(t.id, prog) === "done").length;
}

export function pctOf(i: number, prog: Progress): number {
  const ocean = OCEANS[i];
  if (!ocean || ocean.tasks.length === 0) return 0;
  return Math.round((100 * doneCount(i, prog)) / ocean.tasks.length);
}

export function selectOceanStates(prog: Progress): OceanState[] {
  return OCEANS.map((_, i) => oState(i, prog));
}

export function selectEngineStates(prog: Progress): Array<0 | 1 | 2> {
  return OCEANS.map((_, i) => {
    const s = oState(i, prog);
    return s === "done" ? 2 : s === "active" ? 1 : 0;
  });
}

export function selectChartedCount(prog: Progress): number {
  return selectOceanStates(prog).filter((x) => x === "done").length;
}

export function selectWorldCard(sel: number, prog: Progress): WorldCardVM {
  const o = getOcean(sel);
  const sx = oState(sel, prog);
  const prev = sel > 0 ? OCEANS[sel - 1] : undefined;

  return {
    n: o.n,
    name: o.name,
    seaName: seaNameOf(o.region),
    subtitle: o.subtitle,
    coords: o.coords,
    region: o.region,
    description: o.description,
    isLocked: sx === "locked",
    isDone: sx === "done",
    lockText:
      sel > 0 && prev
        ? `Locked. Complete Phase ${prev.n} (${prev.name}) to unlock.`
        : "",
    ctaLabel:
      sx === "locked"
        ? `Explore ${o.name}`
        : sx === "done"
          ? `Open ${o.name}`
          : `Enter ${o.name}`,
  };
}

export function selectDockRows(sel: number): DockRowVM[] {
  return OCEANS.map((o, i) => ({
    index: i,
    n: o.n,
    name: o.name,
    isSelected: sel === i,
  }));
}

export function selectSeaIntro(
  oceanIndex: number,
  prog: Progress,
  mobile: boolean,
  vw: number,
): SeaIntroVM {
  const so = getOcean(oceanIndex);
  const ox = oState(oceanIndex, prog);

  return {
    n: so.n,
    top: mobile ? "82px" : "112px",
    left: mobile ? "16px" : "5vw",
    right: mobile ? "16px" : "auto",
    kicker: `Phase ${so.n} of 07 · ${
      ox === "done"
        ? "Completed"
        : ox === "locked"
          ? "Locked Preview"
          : "Active"
    }`,
    name: so.name,
    seaName: seaNameOf(so.region),
    hue: so.hue,
    subtitle: so.subtitle,
    description: so.description,
    coords: so.coords,
    region: so.region,
    badge: so.badge,
    titleSize: mobile
      ? `${Math.round(Math.min(36, Math.max(28, vw * 0.09)))}px`
      : vw < 1180
        ? "48px"
        : "64px",
  };
}

export function selectSeaTasks(
  oceanIndex: number,
  prog: Progress,
  openTask: string | null,
  inputs: Record<string, string>,
  errors: Record<string, string | null>,
): SeaTaskVM[] {
  const so = getOcean(oceanIndex);
  const isSeaLocked = oState(oceanIndex, prog) === "locked";

  return so.tasks.map((t, k) => {
    const ts = st(t.id, prog);
    const rec = prog.tasks[t.id];
    const open = openTask === t.id;
    const tx = shortTx(rec?.tx);
    const err = errors[t.id] ?? "";

    return {
      id: t.id,
      type: t.type,
      num: String(k + 1).padStart(2, "0"),
      title: t.title,
      typeLabel: TYPE_LABEL[t.type],
      statusLabel: isSeaLocked && ts !== "done" ? "Locked" : TASK_LABEL[ts],
      showStatusDot: !(isSeaLocked && ts !== "done"),
      open,
      brief: t.brief,
      glassNumBg: ts === "done" ? SUCCESS : "rgba(255,255,255,0.08)",
      glassNumBorder:
        ts === "done"
          ? SUCCESS
          : open
            ? "#FFFFFF"
            : ts === "pending"
              ? WARNING
              : "rgba(255,255,255,0.28)",
      glassStatusColor:
        isSeaLocked && ts !== "done"
          ? "rgba(255,255,255,0.45)"
          : ts === "done"
            ? "#5ef2c6"
            : ts === "pending"
              ? "#f6b26b"
              : ts === "checking"
                ? "#93C5FD"
                : "rgba(255,255,255,0.75)",
      chainTodo: !isSeaLocked && t.type === "chain" && ts === "todo",
      checking: !isSeaLocked && ts === "checking",
      needsProof: !isSeaLocked && t.type !== "chain" && ts === "todo",
      pending: !isSeaLocked && ts === "pending",
      done: ts === "done",
      proofLabel: t.proof ?? "",
      val: inputs[t.id] ?? "",
      err,
      hasErr: Boolean(err),
      submitLabel: t.type === "review" ? "Submit" : "Verify",
      proofHint:
        t.type === "review"
          ? "Reviewed by a program guide within 24h."
          : "Verified automatically on submit.",
      proof: rec?.proof ?? "",
      doneTitle:
        t.type === "chain"
          ? "Verified on MST testnet"
          : t.type === "link"
            ? "Proof accepted"
            : "Approved by guide",
      doneNote:
        (t.type === "chain" ? `tx ${tx}` : (rec?.proof ?? "")) +
        (rec?.at ? " · " + fmt(rec.at) : ""),
    };
  });
}

export function selectConsoleSummary(
  oceanIndex: number,
  prog: Progress,
): ConsoleSummaryVM {
  const so = getOcean(oceanIndex);
  const dc = doneCount(oceanIndex, prog);
  const nT = so.tasks.length;
  return {
    pct: `${Math.round((100 * dc) / nT)}%`,
    segs: so.tasks.map((t) => {
      const ts = st(t.id, prog);
      return {
        bg:
          ts === "done"
            ? SUCCESS
            : ts === "pending"
              ? WARNING
              : ts === "checking"
                ? ACCENT
                : "rgba(255,255,255,0.18)",
      };
    }),
  };
}

export function selectConsoleFooter(
  oceanIndex: number,
  prog: Progress,
): ConsoleFooterVM {
  const ox = oState(oceanIndex, prog);
  const nx = OCEANS[oceanIndex + 1];
  const c = course(prog);
  const allDone = c === -1;
  const cur = allDone ? 6 : c;
  const curOcean = getOcean(cur);

  if (ox === "active" || ox === "locked") {
    return {
      n: nx ? nx.n : "—",
      kicker: nx ? "Next phase" : "Final phase",
      title: nx ? `${nx.name} · ${nx.subtitle}` : "Program completion",
      navTitle: nx ? `Explore ${nx.name}` : "Return to phases",
      target: nx
        ? { kind: "cross", oceanIndex: oceanIndex + 1 }
        : { kind: "world", oceanIndex },
    };
  }

  if (oceanIndex < 6 && c === oceanIndex + 1 && nx) {
    return {
      n: nx.n,
      kicker: "Unlocked",
      title: `Continue to ${nx.name}`,
      navTitle: `Switch to ${nx.name}`,
      target: { kind: "cross", oceanIndex: oceanIndex + 1 },
    };
  }

  if (!allDone) {
    return {
      n: curOcean.n,
      kicker: "Completed",
      title: `Return to ${curOcean.name}`,
      navTitle: `Switch to ${curOcean.name}`,
      target: { kind: "cross", oceanIndex: cur },
    };
  }

  return {
    n: "07",
    kicker: "All phases complete",
    title: "Open activity log",
    navTitle: "Open activity log",
    target: { kind: "log" },
  };
}

export function selectConsoleGeometry(
  mobile: boolean,
  sheet: boolean,
): ConsoleGeometryVM {
  return {
    top: mobile ? "auto" : "92px",
    right: mobile ? "0" : "5vw",
    bottom: mobile ? "0" : "84px",
    left: mobile ? "0" : "auto",
    width: mobile ? "auto" : "430px",
    height: mobile ? (sheet ? "76%" : "auto") : "auto",
  };
}

export function selectSeaRoute(
  oceanIndex: number,
  prog: Progress,
): SeaRouteVM[] {
  return OCEANS.map((o, i) => {
    const x = oState(i, prog);
    return {
      index: i,
      n: o.n,
      name: o.name,
      title: x === "locked" ? `${o.name} is locked` : `Switch to ${o.name}`,
      isSelected: i === oceanIndex,
    };
  });
}

export function selectBuoys(
  isSea: boolean,
  tr: TransitionState | null,
  oceanIndex: number,
  prog: Progress,
  openTask: string | null,
  mobile: boolean,
): BuoyVM[] {
  if (!isSea || (tr && tr.k !== "cross")) return [];
  const so = getOcean(oceanIndex);
  return so.tasks.map((t, k) => {
    const ts = st(t.id, prog);
    const sel = openTask === t.id;
    return {
      idx: k,
      id: t.id,
      label: `M${String(k + 1).padStart(2, "0")}`,
      title: t.title,
      showTitle: !mobile && sel,
      dot: ts === "done" ? SUCCESS : ts === "pending" ? WARNING : SECONDARY,
      border: sel ? INK : BORDER,
    };
  });
}

export function selectCaption(
  tr: TransitionState | null,
  mobile: boolean,
): CaptionVM {
  const cap: CaptionVM = {
    line: "",
    lineOp: 0,
    bigOp: 0,
    bigY: "24px",
    kicker: "",
    title: "",
    sub: "",
    hue: "#FFFFFF",
    size: mobile ? "46px" : "86px",
  };

  if (!tr) return cap;

  const to = getOcean(tr.to);
  cap.kicker = `Phase ${to.n} of 07`;
  cap.title = to.name;
  cap.sub = to.subtitle;
  cap.hue = to.hue;

  if (tr.k === "dive") {
    if (tr.ph === "out") {
      cap.line = `Loading ${to.name} · ${to.coords}`;
      cap.lineOp = 1;
    } else {
      cap.bigOp = 1;
      cap.bigY = "0px";
      cap.line = "";
    }
  } else if (tr.k === "surface") {
    cap.line = "Returning to world map";
    cap.lineOp = 1;
  } else if (tr.k === "cross") {
    const from = getOcean(tr.from);
    if (tr.ph === "leave") {
      cap.line = `Leaving ${from.name}`;
      cap.lineOp = 1;
    } else if (tr.ph === "cross") {
      cap.line = `Transitioning to ${to.name}`;
      cap.lineOp = 1;
    } else {
      cap.bigOp = 1;
      cap.bigY = "0px";
      cap.line = "";
    }
  }

  return cap;
}

export function selectUnlockModal(
  unlock: number | null,
): UnlockModalVM | null {
  if (unlock === null) return null;
  const o = getOcean(unlock);
  const fin = unlock === 6;
  const n2 = OCEANS[unlock + 1];

  return {
    oceanIndex: unlock,
    nextIndex: !fin && n2 ? unlock + 1 : null,
    n: o.n,
    hue: SUCCESS,
    badge: o.badge,
    kicker: `Phase ${o.n} Completed`,
    title: fin ? "All seven phases completed." : `${o.name} is complete.`,
    text: fin
      ? "You completed the full MST Startup Builder program from Genesis to Pioneer."
      : n2
        ? `${n2.name} (${n2.subtitle}) is now unlocked with ${n2.tasks.length} new milestones.`
        : "",
    primary: fin
      ? "Open activity log"
      : n2
        ? `Continue to ${n2.name}`
        : "Open activity log",
    secondary: "Stay here",
    isFinal: fin,
  };
}

export function selectBadges(
  prog: Progress,
  fallbackNow = 0,
): BadgeVM[] {
  return OCEANS.map((o, i) => {
    const earned = oState(i, prog) === "done";
    return {
      n: o.n,
      name: o.badge,
      sub: earned
        ? `${o.name} · ${fmtDay(prog.charted[i] ?? fallbackNow)}`
        : `${o.name} · Locked`,
      tileBorder: earned ? SUCCESS : BORDER,
      tileColor: earned ? SUCCESS : "#6E6E6E",
    };
  });
}

export function selectTimelineEntries(prog: Progress): TimelineEntryVM[] {
  return prog.log
    .slice()
    .reverse()
    .map((e) => {
      const o = getOcean(e.o || 0);
      return {
        text: e.text,
        date: fmt(e.t),
        ocean: o.name,
        color: o.hue,
      };
    });
}

