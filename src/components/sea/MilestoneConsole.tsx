"use client";

import { LockIcon } from "@/components/ui/Icons";
import type {
  ConsoleFooterVM,
  ConsoleGeometryVM,
  ConsoleSummaryVM,
  SeaIntroVM,
  SeaTaskVM,
} from "@/features/journey/types";
import { ConsoleFooter } from "./ConsoleFooter";
import { MilestoneRow } from "./MilestoneRow";

export interface MilestoneConsoleProps {
  so: SeaIntroVM;
  con: ConsoleSummaryVM;
  cs: ConsoleGeometryVM;
  chromePE: "auto" | "none";
  sheetCursor: "pointer" | "default";
  showSheetBody: boolean;
  isSeaLocked: boolean;
  activePhaseName: string;
  tasks: SeaTaskVM[];
  foot: ConsoleFooterVM;
  onToggleSheet: () => void;
  onGoToActivePhase: () => void;
  onToggleTask: (taskId: string) => void;
  onVerifyTask: (taskId: string) => void;
  onInputTask: (taskId: string, value: string) => void;
  onSubmitTask: (taskId: string) => void;
  onApproveTask: (taskId: string) => void;
  onFootAction: () => void;
}

export function MilestoneConsole({
  so,
  con,
  cs,
  chromePE,
  sheetCursor,
  showSheetBody,
  isSeaLocked,
  activePhaseName,
  tasks,
  foot,
  onToggleSheet,
  onGoToActivePhase,
  onToggleTask,
  onVerifyTask,
  onInputTask,
  onSubmitTask,
  onApproveTask,
  onFootAction,
}: MilestoneConsoleProps) {
  return (
    <aside
      className="sea-glass-console"
      style={{
        top: cs.top,
        right: cs.right,
        bottom: cs.bottom,
        left: cs.left,
        width: cs.width,
        height: cs.height,
        pointerEvents: chromePE,
      }}
    >
      <button
        type="button"
        onClick={onToggleSheet}
        className="sea-console-head"
        style={{ cursor: sheetCursor }}
      >
        <div
          className="flex-between"
          style={{ width: "100%", alignItems: "baseline" }}
        >
          <span
            style={{
              fontSize: "12px",
              fontWeight: 500,
              color: "rgba(255,255,255,.65)",
            }}
          >
            Phase {so.n} · {so.seaName}
          </span>
          <span style={{ fontSize: "16px", fontWeight: 600, color: "#FFFFFF" }}>
            {con.pct}
          </span>
        </div>
        <span
          style={{
            fontSize: "23px",
            fontWeight: 600,
            letterSpacing: "-0.02em",
            color: "#FFFFFF",
            lineHeight: 1.15,
          }}
        >
          {so.name}
        </span>
        <div className="mt-[4px] flex w-full gap-[5px]">
          {con.segs.map((g, idx) => (
            <div
              key={idx}
              style={{
                flex: 1,
                height: "3px",
                borderRadius: "9999px",
                background: g.bg,
              }}
            />
          ))}
        </div>
      </button>

      {showSheetBody && (
        <>
          {isSeaLocked && (
            <div className="sea-lock-bar">
              <div className="flex min-w-0 items-center gap-[8px]">
                <LockIcon style={{ flex: "none" }} />
                <span
                  style={{
                    fontSize: "12.5px",
                    color: "rgba(255,255,255,.86)",
                    lineHeight: 1.3,
                  }}
                >
                  Complete {activePhaseName} to unlock
                </span>
              </div>
              <button
                type="button"
                onClick={onGoToActivePhase}
                className="sea-lock-btn"
              >
                Go to {activePhaseName} →
              </button>
            </div>
          )}

          <div className="sea-console-scroll">
            {tasks.map((t) => (
              <MilestoneRow
                key={t.id}
                task={t}
                onToggle={() => onToggleTask(t.id)}
                onVerify={() => onVerifyTask(t.id)}
                onInput={(val) => onInputTask(t.id, val)}
                onSubmit={() => onSubmitTask(t.id)}
                onApprove={() => onApproveTask(t.id)}
              />
            ))}
          </div>

          <ConsoleFooter foot={foot} onAction={onFootAction} />
        </>
      )}
    </aside>
  );
}

