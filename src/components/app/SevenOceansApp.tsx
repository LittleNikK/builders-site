"use client";

import { useRouter } from "next/navigation";
import { AppHeader } from "@/components/chrome/AppHeader";
import { TransitionCaption } from "@/components/chrome/TransitionCaption";
import { Veil } from "@/components/chrome/Veil";
import { HeroView } from "@/components/hero/HeroView";
import { ActivityDrawer } from "@/components/overlays/ActivityDrawer";
import { UnlockModal } from "@/components/overlays/UnlockModal";
import { SeaView } from "@/components/sea/SeaView";
import { OceanStage } from "@/components/stage/OceanStage";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { WorldView } from "@/components/world/WorldView";
import { JourneyProvider, useJourney } from "@/features/journey/JourneyProvider";
import { OCEANS } from "@/features/journey/oceans.data";
import {
  currentCourseIndex,
  oState,
  selectBadges,
  selectBuoys,
  selectCaption,
  selectChartedCount,
  selectConsoleFooter,
  selectConsoleGeometry,
  selectConsoleSummary,
  selectDockRows,
  selectSeaIntro,
  selectSeaRoute,
  selectSeaTasks,
  selectTimelineEntries,
  selectUnlockModal,
  selectWorldCard,
} from "@/features/journey/selectors";

function SevenOceansShell() {
  const router = useRouter();
  const {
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
  } = useJourney();

  const chromeOn = !ui.tr;
  const chromeOpacity = chromeOn ? 1 : 0;
  const chromePE = chromeOn ? "auto" : "none";
  const uiOpacity = chromeOn && !ui.uiFadeOut ? 1 : 0;
  const uiPE = chromeOn && !ui.uiFadeOut ? "auto" : "none";

  const cur = currentCourseIndex(prog);
  const charted = selectChartedCount(prog);
  const showStory = !mobile && vw >= 1180 && vh >= 720;

  const buoys = selectBuoys(
    ui.view === "sea",
    ui.tr,
    ui.ocean,
    prog,
    ui.openTask,
    mobile,
  );
  const cap = selectCaption(ui.tr, mobile);
  const um = selectUnlockModal(ui.unlock);
  const foot = selectConsoleFooter(ui.ocean, prog);

  const liveAnnouncement = um
    ? `${um.kicker}. ${um.title}`
    : ui.tr?.k === "dive" && ui.tr.ph === "arrive"
      ? `Entered ${OCEANS[ui.tr.to]?.name ?? ""}`
      : ui.view === "world"
        ? `Selected phase: ${OCEANS[ui.sel]?.name ?? ""}`
        : "";

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#03060a]">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      <GrainOverlay />

      <OceanStage
        stageRef={stageRef}
        markerRef={markerRef}
        glFail={glFail}
        glReady={glReady}
        scrimOpacity={ui.view === "hero" ? 0.15 : ui.view === "sea" ? 1 : 0.45}
        buoys={buoys}
        onOpenBuoy={openBuoy}
      />

      <AppHeader
        variant={ui.view}
        uiOpacity={uiOpacity}
        uiPE={uiPE}
        onGoHome={() => router.push("/")}
        onGoBack={() => {
          if (typeof window !== "undefined" && window.history.length > 1) {
            router.back();
          } else {
            router.push("/");
          }
        }}
        onBackToWorld={() => {
          if (
            typeof window !== "undefined" &&
            (window.history.state as { journeyView?: string } | null)
              ?.journeyView === "sea"
          ) {
            window.history.back();
          } else {
            void toWorld(ui.ocean);
          }
        }}
        onToggleLog={toggleLog}
      />

      {ui.view === "hero" && (
        <HeroView
          uiOpacity={uiOpacity}
          onStartBuilding={() => void switchView("world", { sel: cur })}
          onEnterWorld={() => void switchView("world")}
        />
      )}

      {ui.view === "world" && (
        <WorldView
          uiOpacity={uiOpacity}
          chromePE={chromePE}
          card={selectWorldCard(ui.sel, prog)}
          rows={selectDockRows(ui.sel)}
          onDive={() => void dive(ui.sel)}
          onSelectOcean={selectOcean}
          onHoverOcean={hoverOcean}
        />
      )}

      {ui.view === "sea" && (
        <SeaView
          chromeOpacity={chromeOpacity}
          chromePE={chromePE}
          notMobile={!mobile}
          showStory={showStory}
          so={selectSeaIntro(ui.ocean, prog, mobile, vw)}
          route={selectSeaRoute(ui.ocean, prog)}
          con={selectConsoleSummary(ui.ocean, prog)}
          cs={selectConsoleGeometry(mobile, ui.sheet)}
          sheetCursor={mobile ? "pointer" : "default"}
          showSheetBody={!mobile || ui.sheet}
          isSeaLocked={oState(ui.ocean, prog) === "locked"}
          activePhaseName={OCEANS[cur]?.name ?? "Genesis"}
          tasks={selectSeaTasks(
            ui.ocean,
            prog,
            ui.openTask,
            ui.inputs,
            ui.errors,
          )}
          foot={foot}
          onCrossTo={(idx) => void crossTo(idx)}
          onToggleSheet={toggleSheet}
          onGoToActivePhase={() => void crossTo(cur)}
          onToggleTask={toggleTask}
          onVerifyTask={verifyTask}
          onInputTask={setTaskInput}
          onSubmitTask={submitTask}
          onApproveTask={(id) => approveTask(id)}
          onFootAction={() => {
            router.push("/dashboard?section=program-levels#home");
          }}
        />
      )}

      <Veil
        veil={ui.veil}
        veilColor={ui.veilColor}
        veilMs={ui.veilMs}
        flash={ui.flash}
      />
      <TransitionCaption cap={cap} mobile={mobile} />

      <UnlockModal
        um={um}
        onPrimary={() => {
          if (!um) return;
          if (um.isFinal || um.nextIndex === null) {
            closeUnlock();
            openLog();
          } else {
            void crossTo(um.nextIndex);
          }
        }}
        onSecondary={closeUnlock}
      />

      <ActivityDrawer
        open={ui.logOpen}
        voyageLabel={`${charted} of 7 phases`}
        badgeCount={`${charted} of 7 badges`}
        badges={selectBadges(prog)}
        entries={selectTimelineEntries(prog)}
        onClose={closeLog}
      />
    </div>
  );
}

export function SevenOceansApp() {
  return (
    <JourneyProvider>
      <SevenOceansShell />
    </JourneyProvider>
  );
}
