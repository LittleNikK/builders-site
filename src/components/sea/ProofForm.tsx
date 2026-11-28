"use client";

import { cn } from "@/lib/cn";

export interface ProofFormProps {
  taskId: string;
  proofLabel: string;
  value: string;
  error: string;
  hasError: boolean;
  submitLabel: string;
  proofHint: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}

export function ProofForm({
  taskId,
  proofLabel,
  value,
  error,
  hasError,
  submitLabel,
  proofHint,
  onChange,
  onSubmit,
}: ProofFormProps) {
  const inputId = `proof-input-${taskId}`;

  return (
    <div className="flex-col" style={{ gap: "6px", marginTop: "2px" }}>
      <label
        htmlFor={inputId}
        className="label-sm"
        style={{ fontSize: "11px", color: "rgba(255,255,255,.82)" }}
      >
        {proofLabel}
      </label>
      <div className="flex gap-[8px]">
        <input
          id={inputId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSubmit();
          }}
          placeholder="https://"
          aria-invalid={hasError}
          className={cn("sea-glass-input", hasError && "is-error")}
          style={{ height: "36px", fontSize: "13px" }}
        />
        <button
          type="button"
          onClick={onSubmit}
          className="sea-glass-btn"
          style={{
            width: "auto",
            height: "36px",
            padding: "0 18px",
            fontSize: "13px",
          }}
        >
          {submitLabel}
        </button>
      </div>
      {hasError && (
        <span
          className="caption"
          role="alert"
          style={{ fontSize: "11.5px", color: "#ff8080" }}
        >
          {error}
        </span>
      )}
      <span
        className="caption"
        style={{ fontSize: "11.5px", color: "rgba(255,255,255,.52)" }}
      >
        {proofHint}
      </span>
    </div>
  );
}

