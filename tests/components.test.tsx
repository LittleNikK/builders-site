import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityDrawer } from "@/components/overlays/ActivityDrawer";
import { UnlockModal } from "@/components/overlays/UnlockModal";
import { MilestoneRow } from "@/components/sea/MilestoneRow";
import { PhaseDock } from "@/components/world/PhaseDock";
import type { SeaTaskVM } from "@/features/journey/types";

afterEach(() => {
  cleanup();
});

function makeTask(overrides: Partial<SeaTaskVM> = {}): SeaTaskVM {
  return {
    id: "g1",
    type: "chain",
    num: "01",
    title: "Create your MST wallet",
    typeLabel: "On-chain",
    statusLabel: "Pending",
    showStatusDot: true,
    open: true,
    brief: "Generate an MST-compatible wallet.",
    glassNumBg: "rgba(255,255,255,0.08)",
    glassNumBorder: "#FFFFFF",
    glassStatusColor: "rgba(255,255,255,0.75)",
    chainTodo: false,
    checking: false,
    needsProof: false,
    pending: false,
    done: false,
    proofLabel: "",
    val: "",
    err: "",
    hasErr: false,
    submitLabel: "Verify",
    proofHint: "",
    proof: "",
    doneTitle: "Verified on MST testnet",
    doneNote: "tx 0x123456…cdef",
    ...overrides,
  };
}

describe("Component tests", () => {
  it("renders MilestoneRow for chain, link, and review flows", () => {
    const onVerify = vi.fn();
    const onSubmit = vi.fn();
    const onApprove = vi.fn();

    const { rerender } = render(
      <MilestoneRow
        task={makeTask({ chainTodo: true })}
        onToggle={() => {}}
        onVerify={onVerify}
        onInput={() => {}}
        onSubmit={onSubmit}
        onApprove={onApprove}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Verify on-chain/i }));
    expect(onVerify).toHaveBeenCalledTimes(1);

    rerender(
      <MilestoneRow
        task={makeTask({
          id: "g2",
          type: "link",
          needsProof: true,
          proofLabel: "Certificate URL",
          hasErr: true,
          err: "Enter a full URL starting with https://",
        })}
        onToggle={() => {}}
        onVerify={onVerify}
        onInput={() => {}}
        onSubmit={onSubmit}
        onApprove={onApprove}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Enter a full URL starting with https://",
    );
    fireEvent.click(screen.getByRole("button", { name: "Verify" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rerender(
      <MilestoneRow
        task={makeTask({
          id: "g5",
          type: "review",
          pending: true,
          proof: "https://tidewater.xyz/g5",
        })}
        onToggle={() => {}}
        onVerify={onVerify}
        onInput={() => {}}
        onSubmit={onSubmit}
        onApprove={onApprove}
      />,
    );
    fireEvent.click(
      screen.getByRole("button", { name: "Simulate guide approval" }),
    );
    expect(onApprove).toHaveBeenCalledTimes(1);
  });

  it("renders UnlockModal and triggers primary and secondary actions", () => {
    const onPrimary = vi.fn();
    const onSecondary = vi.fn();

    render(
      <UnlockModal
        um={{
          oceanIndex: 0,
          nextIndex: 1,
          n: "01",
          hue: "#00A67D",
          badge: "First Light",
          kicker: "Phase 01 Completed",
          title: "Genesis is complete.",
          text: "Builder is now unlocked.",
          primary: "Continue to Builder",
          secondary: "Stay here",
          isFinal: false,
        }}
        onPrimary={onPrimary}
        onSecondary={onSecondary}
      />,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue to Builder" }));
    fireEvent.click(screen.getByRole("button", { name: "Stay here" }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  it("renders ActivityDrawer empty and populated states", () => {
    const { rerender } = render(
      <ActivityDrawer
        open={true}
        voyageLabel="0 of 7 phases"
        badgeCount="0 of 7 badges"
        badges={[]}
        entries={[]}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText("No activity recorded yet.")).toBeInTheDocument();

    rerender(
      <ActivityDrawer
        open={true}
        voyageLabel="1 of 7 phases"
        badgeCount="1 of 7 badges"
        badges={[
          {
            n: "01",
            name: "First Light",
            sub: "Genesis · Nov 28",
            tileBorder: "#00A67D",
            tileColor: "#00A67D",
          },
        ]}
        entries={[
          {
            text: "Completed Genesis · Badge: First Light",
            date: "Nov 28 · 10:00",
            ocean: "Genesis",
            color: "#5B91FF",
          },
        ]}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText("First Light")).toBeInTheDocument();
    expect(
      screen.getByText("Completed Genesis · Badge: First Light"),
    ).toBeInTheDocument();
  });

  it("renders PhaseDock and triggers selection", () => {
    const onSelect = vi.fn();
    render(
      <PhaseDock
        rows={[
          { index: 0, n: "01", name: "Genesis", isSelected: true },
          { index: 1, n: "02", name: "Builder", isSelected: false },
        ]}
        chromePE="auto"
        onSelect={onSelect}
        onHover={() => {}}
      />,
    );

    const builderBtn = screen.getByRole("button", { name: "Builder" });
    fireEvent.click(builderBtn);
    expect(onSelect).toHaveBeenCalledWith(1);
  });
});

