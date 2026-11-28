"use client";

import { useEffect, useState } from "react";

export interface ViewportState {
  vw: number;
  vh: number;
  mobile: boolean;
}

export function useViewport(): ViewportState {
  const [vp, setVp] = useState<ViewportState>({
    vw: 1440,
    vh: 900,
    mobile: false,
  });

  useEffect(() => {
    const update = () => {
      setVp({
        vw: window.innerWidth,
        vh: window.innerHeight,
        mobile: window.innerWidth < 760,
      });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return vp;
}

