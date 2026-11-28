import type { CaptionVM } from "@/features/journey/types";

export interface TransitionCaptionProps {
  cap: CaptionVM;
  mobile: boolean;
}

export function TransitionCaption({ cap, mobile }: TransitionCaptionProps) {
  return (
    <div
      className="pointer-events-none absolute right-[24px] z-[32] flex flex-col gap-[12px] text-white"
      style={{
        left: mobile ? "18px" : "6vw",
        bottom: mobile ? "30vh" : "16vh",
      }}
      aria-hidden="true"
    >
      <span
        className="label-sm"
        style={{
          color: "rgba(255,255,255,.8)",
          opacity: cap.lineOp,
          transition: "opacity .5s ease",
        }}
      >
        {cap.line}
      </span>
      <div
        className="flex flex-col gap-[8px]"
        style={{
          opacity: cap.bigOp,
          transform: `translateY(${cap.bigY})`,
          transition:
            "opacity .7s ease, transform 1.1s cubic-bezier(.2,.7,.2,1)",
        }}
      >
        <span className="label-md" style={{ color: cap.hue }}>
          {cap.kicker}
        </span>
        <span
          className="headline-display"
          style={{
            fontSize: cap.size,
            color: "#FFFFFF",
            textShadow: "0 4px 40px rgba(0,0,0,.4)",
          }}
        >
          {cap.title}
        </span>
        <span className="body-lg" style={{ color: "rgba(255,255,255,.86)" }}>
          {cap.sub}
        </span>
      </div>
    </div>
  );
}

