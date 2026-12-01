"use client";

import { ArrowRightIcon } from "@/components/ui/Icons";
import type { ConsoleFooterVM } from "@/features/journey/types";

export interface ConsoleFooterProps {
  foot: ConsoleFooterVM;
  onAction: () => void;
}

export function ConsoleFooter({ foot, onAction }: ConsoleFooterProps) {
  return (
    <div className="sea-console-foot">
      <button
        type="button"
        onClick={onAction}
        className="sea-foot-nav"
        title="Submit in Builder Portal (Program Levels 01–07)"
      >
        <div className="flex min-w-0 items-center gap-[12px]">
          <span
            className="sea-milestone-num"
            style={{
              borderColor: "rgba(255,255,255,.24)",
              background: "rgba(255,255,255,.06)",
              color: "#FFFFFF",
            }}
          >
            {foot.n}
          </span>
          <div className="flex-col" style={{ gap: "1px", minWidth: 0, textAlign: "left" }}>
            <span style={{ fontSize: "11px", color: "rgba(255,255,255,.55)" }}>
              Submit deliverables
            </span>
            <span
              style={{
                fontSize: "13.5px",
                fontWeight: 500,
                color: "#FFFFFF",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              Submit
            </span>
          </div>
        </div>
        <ArrowRightIcon
          size={16}
          strokeWidth={2}
          style={{ flex: "none", color: "rgba(255,255,255,.72)" }}
        />
      </button>
    </div>
  );
}

