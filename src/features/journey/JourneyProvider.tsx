"use client";

import { createContext, useContext } from "react";
import { useJourneyController } from "./useJourneyController";
import type { VerificationService } from "./service";

export type JourneyContextValue = ReturnType<typeof useJourneyController>;

const JourneyContext = createContext<JourneyContextValue | null>(null);

export function JourneyProvider({
  children,
  verificationService,
}: {
  children: React.ReactNode;
  verificationService?: VerificationService;
}) {
  const controller = useJourneyController(verificationService);
  return (
    <JourneyContext.Provider value={controller}>
      {children}
    </JourneyContext.Provider>
  );
}

export function useJourney(): JourneyContextValue {
  const ctx = useContext(JourneyContext);
  if (!ctx) {
    throw new Error("useJourney must be used within a JourneyProvider");
  }
  return ctx;
}

