"use client";

import { useEffect, useRef, useState } from "react";
import { OCEANS } from "./oceans.data";
import type { WorldEngine } from "@/lib/engine/types";

export interface UseEngineOptions {
  stageRef: React.RefObject<HTMLDivElement | null>;
  markerRef: React.RefObject<HTMLDivElement | null>;
  onRegionClick: (index: number) => void;
  onHover: (index: number) => void;
  onReady?: (engine: WorldEngine) => void;
  onError?: () => void;
}

export function useEngine({
  stageRef,
  markerRef,
  onRegionClick,
  onHover,
  onReady,
  onError,
}: UseEngineOptions) {
  const engineRef = useRef<WorldEngine | null>(null);
  const [glReady, setGlReady] = useState(false);
  const [glFail, setGlFail] = useState(false);

  const callbacksRef = useRef({
    onRegionClick,
    onHover,
    onReady,
    onError,
  });

  useEffect(() => {
    callbacksRef.current = { onRegionClick, onHover, onReady, onError };
  });

  useEffect(() => {
    const container = stageRef.current;
    if (!container) return;

    let cancelled = false;
    let created: WorldEngine | null = null;

    (async () => {
      try {
        const mod = await import("@/lib/engine");
        if (cancelled) return;
        const eng = await mod.createWorld(container, {
          oceans: OCEANS,
          markerRoot: markerRef.current,
          onRegionClick: (i) => callbacksRef.current.onRegionClick(i),
          onHover: (i) => callbacksRef.current.onHover(i),
        });
        if (cancelled) {
          eng.dispose();
          return;
        }
        created = eng;
        engineRef.current = eng;
        setGlReady(true);
        callbacksRef.current.onReady?.(eng);
      } catch (err) {
        if (cancelled) return;
        console.warn("3D unavailable", err);
        setGlFail(true);
        setGlReady(true);
        callbacksRef.current.onError?.();
      }
    })();

    return () => {
      cancelled = true;
      if (created) {
        created.dispose();
        created = null;
      }
      engineRef.current = null;
    };
  }, [stageRef, markerRef]);

  return { engineRef, glReady, glFail };
}
