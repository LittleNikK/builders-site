export interface VeilProps {
  veil: number;
  veilColor: string;
  veilMs: number;
  flash: number;
}

export function Veil({ veil, veilColor, veilMs, flash }: VeilProps) {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          background: veilColor,
          opacity: veil,
          transition: `opacity ${veilMs}ms ease`,
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 z-[31] bg-[#f4f7f8]"
        style={{
          opacity: flash ? 0.35 : 0,
          transition: "opacity .25s ease",
        }}
        aria-hidden="true"
      />
    </>
  );
}

