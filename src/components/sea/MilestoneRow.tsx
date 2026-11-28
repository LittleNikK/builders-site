"use client";

import { ArrowRightIcon, CheckIcon } from "@/components/ui/Icons";
import {
  DEMO_WALLET_ADDRESS,
  SHOW_SIMULATION_CONTROLS,
} from "@/features/journey/demoIdentity";
import type { SeaTaskVM } from "@/features/journey/types";
import { cn } from "@/lib/cn";
import { ProofForm } from "./ProofForm";
import { ScanBar } from "./ScanBar";

export interface MilestoneRowProps {
  task: SeaTaskVM;
  onToggle: () => void;
  onVerify: () => void;
  onInput: (value: string) => void;
  onSubmit: () => void;
  onApprove: () => void;
}

export function MilestoneRow({
  task,
  onToggle,
  onVerify,
  onInput,
  onSubmit,
  onApprove,
}: MilestoneRowProps) {
  const bodyId = `milestone-body-${task.id}`;

  return (
    <div
      className={cn("sea-milestone-row", task.open && "is-open")}
      data-state={task.open ? "open" : "closed"}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={task.open}
        aria-controls={bodyId}
        className="sea-milestone-trigger"
      >
        <span
          className="sea-milestone-num"
          style={{
            background: task.glassNumBg,
            borderColor: task.glassNumBorder,
            color: "#FFFFFF",
          }}
        >
          {task.num}
        </span>
        <span className="flex-col" style={{ gap: "1px", minWidth: 0 }}>
          <span
            style={{
              fontSize: "14px",
              fontWeight: 500,
              color: "#FFFFFF",
              lineHeight: 1.3,
            }}
          >
            {task.title}
          </span>
          <span
            style={{ fontSize: "12px", color: "rgba(255,255,255,.52)" }}
          >
            {task.typeLabel}
          </span>
        </span>
        <span
          className="sea-status-inline"
          style={{ color: task.glassStatusColor }}
        >
          {task.showStatusDot && (
            <span
              className="sea-status-dot"
              style={{ background: task.glassStatusColor }}
            />
          )}
          <span>{task.statusLabel}</span>
        </span>
      </button>

      {task.open && (
        <div id={bodyId} className="sea-milestone-body">
          <p
            style={{
              fontSize: "13px",
              lineHeight: 1.5,
              color: "rgba(255,255,255,.74)",
            }}
          >
            {task.brief}
          </p>

          {task.chainTodo && (
            <div className="flex-col" style={{ gap: "8px", marginTop: "2px" }}>
              <span
                className="label-sm"
                style={{ fontSize: "10.5px", color: "rgba(255,255,255,.48)" }}
              >
                MST testnet · {DEMO_WALLET_ADDRESS}
              </span>
              <button
                type="button"
                onClick={onVerify}
                className="sea-glass-btn"
                style={{ height: "36px", fontSize: "13px" }}
              >
                <span>Verify on-chain</span>
                <ArrowRightIcon size={14} strokeWidth={2.2} />
              </button>
            </div>
          )}

          {task.checking && (
            <div className="sea-status-box">
              <span
                className="body-sm"
                style={{ fontSize: "13px", fontWeight: 500 }}
              >
                Scanning MST testnet…
              </span>
              <span
                className="label-sm"
                style={{ fontSize: "10.5px", color: "rgba(255,255,255,.58)" }}
              >
                Reading blocks for {DEMO_WALLET_ADDRESS}
              </span>
              <div
                className="scan-track"
                style={{ background: "rgba(255,255,255,.15)" }}
              >
                <ScanBar />
              </div>
            </div>
          )}

          {task.needsProof && (
            <ProofForm
              taskId={task.id}
              proofLabel={task.proofLabel}
              value={task.val}
              error={task.err}
              hasError={task.hasErr}
              submitLabel={task.submitLabel}
              proofHint={task.proofHint}
              onChange={onInput}
              onSubmit={onSubmit}
            />
          )}

          {task.pending && (
            <div className="sea-status-box sea-status-box-pending">
              <span
                className="body-sm"
                style={{ fontSize: "13px", fontWeight: 500, color: "#f6b26b" }}
              >
                In review with a program guide
              </span>
              <span
                className="caption"
                style={{ fontSize: "11.5px", color: "rgba(255,255,255,.72)" }}
              >
                Guides respond within 24h.
              </span>
              <span
                className="label-sm"
                style={{
                  fontSize: "10.5px",
                  color: "rgba(255,255,255,.6)",
                  wordBreak: "break-all",
                }}
              >
                {task.proof}
              </span>
              {SHOW_SIMULATION_CONTROLS && (
                <button
                  type="button"
                  onClick={onApprove}
                  className="label-sm"
                  style={{
                    alignSelf: "flex-start",
                    fontSize: "11px",
                    textDecoration: "underline",
                    color: "#FFFFFF",
                  }}
                >
                  Simulate guide approval
                </button>
              )}
            </div>
          )}

          {task.done && (
            <div className="sea-receipt-inline">
              <CheckIcon
                className="draw-check"
                style={{ flex: "none", marginTop: "2px", color: "#00A67D" }}
              />
              <div className="flex-col" style={{ gap: "1px", minWidth: 0 }}>
                <span
                  className="body-sm"
                  style={{
                    fontSize: "12.5px",
                    fontWeight: 500,
                    color: "#FFFFFF",
                  }}
                >
                  {task.doneTitle}
                </span>
                <span
                  className="label-sm"
                  style={{
                    fontSize: "10.5px",
                    color: "rgba(255,255,255,.62)",
                    wordBreak: "break-all",
                  }}
                >
                  {task.doneNote}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

