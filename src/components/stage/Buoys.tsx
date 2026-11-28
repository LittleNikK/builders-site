"use client";

import type { BuoyVM } from "@/features/journey/types";

export interface BuoysProps {
  buoys: BuoyVM[];
  onOpen: (taskId: string) => void;
}

export function Buoys({ buoys, onOpen }: BuoysProps) {
  return (
    <>
      {buoys.map((b) => (
        <div key={b.id} data-buoy={b.idx} className="buoy-node">
          <button
            type="button"
            onClick={() => onOpen(b.id)}
            className="buoy-btn"
            style={{ borderColor: b.border }}
          >
            <span
              className="h-[8px] w-[8px] flex-none rounded-full"
              style={{ background: b.dot }}
            />
            <span className="label-sm" style={{ color: "#6E6E6E" }}>
              {b.label}
            </span>
            {b.showTitle && (
              <span className="body-sm" style={{ fontWeight: 500 }}>
                {b.title}
              </span>
            )}
          </button>
        </div>
      ))}
    </>
  );
}

