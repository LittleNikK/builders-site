"use client";

import { useEffect, useRef } from "react";

export function ScanBar() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    const anim = el.animate(
      [{ transform: "translateX(-100%)" }, { transform: "translateX(250%)" }],
      { duration: 1100, iterations: Infinity, easing: "ease-in-out" },
    );
    return () => anim.cancel();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        width: "40%",
        background: "#1B1B1B",
      }}
    />
  );
}

