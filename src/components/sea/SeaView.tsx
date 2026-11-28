"use client";

import type {
  ConsoleFooterVM,
  ConsoleGeometryVM,
  ConsoleSummaryVM,
  SeaIntroVM,
  SeaRouteVM,
  SeaTaskVM,
} from "@/features/journey/types";
import { cn } from "@/lib/cn";
import { MilestoneConsole } from "./MilestoneConsole";
import { SeaIntro } from "./SeaIntro";

export interface SeaViewProps {
  chromeOpacity: number;
  chromePE: "auto" | "none";
  notMobile: boolean;
  showStory: boolean;
  so: SeaIntroVM;
  route: SeaRouteVM[];
  con: ConsoleSummaryVM;
  cs: ConsoleGeometryVM;
  sheetCursor: "pointer" | "default";
  showSheetBody: boolean;
  isSeaLocked: boolean;
  activePhaseName: string;
  tasks: SeaTaskVM[];
  foot: ConsoleFooterVM;
  onCrossTo: (index: number) => void;
  onToggleSheet: () => void;
  onGoToActivePhase: () => void;
  onToggleTask: (taskId: string) => void;
  onVerifyTask: (taskId: string) => void;
  onInputTask: (taskId: string, value: string) => void;
  onSubmitTask: (taskId: string) => void;
  onApproveTask: (taskId: string) => void;
  onFootAction: () => void;
}

export function SeaView({
  chromeOpacity,
  chromePE,
  notMobile,
  showStory,
  so,
  route,
  con,
  cs,
  sheetCursor,
  showSheetBody,
  isSeaLocked,
  activePhaseName,
  tasks,
  foot,
  onCrossTo,
  onToggleSheet,
  onGoToActivePhase,
  onToggleTask,
  onVerifyTask,
  onInputTask,
  onSubmitTask,
  onApproveTask,
  onFootAction,
}: SeaViewProps) {
  return (
    <div
      className="pointer-events-none absolute inset-0 z-10"
      style={{ opacity: chromeOpacity, transition: "opacity .6s ease" }}
    >
      <SeaIntro so={so} showStory={showStory} chromePE={chromePE} />

      {notMobile && (
        <nav
          aria-label="Phases"
          className="world-phase-dock"
          style={{ pointerEvents: chromePE }}
        >
          {route.map((r) => (
            <button
              key={r.n}
              type="button"
              onClick={() => onCrossTo(r.index)}
              title={r.title}
              data-selected={r.isSelected ? "true" : "false"}
              className={cn("world-dock-item", r.isSelected && "is-selected")}
            >
              {r.name}
            </button>
          ))}
        </nav>
      )}

      <MilestoneConsole
        so={so}
        con={con}
        cs={cs}
        chromePE={chromePE}
        sheetCursor={sheetCursor}
        showSheetBody={showSheetBody}
        isSeaLocked={isSeaLocked}
        activePhaseName={activePhaseName}
        tasks={tasks}
        foot={foot}
        onToggleSheet={onToggleSheet}
        onGoToActivePhase={onGoToActivePhase}
        onToggleTask={onToggleTask}
        onVerifyTask={onVerifyTask}
        onInputTask={onInputTask}
        onSubmitTask={onSubmitTask}
        onApproveTask={onApproveTask}
        onFootAction={onFootAction}
      />
    </div>
  );
}

