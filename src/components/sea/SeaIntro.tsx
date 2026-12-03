import type { SeaIntroVM } from "@/features/journey/types";

export interface SeaIntroProps {
  so: SeaIntroVM;
  showStory: boolean;
  chromePE: "auto" | "none";
}

export function SeaIntro({ so, showStory, chromePE }: SeaIntroProps) {
  return (
    <div
      className="sea-intro absolute flex max-w-[440px] flex-col gap-[10px] text-white"
      style={{
        top: so.top,
        left: so.left,
        right: so.right,
        pointerEvents: chromePE,
      }}
    >
      <div className="sea-location-pill">
        <span
          className="sea-location-dot"
          style={{
            background: so.hue,
            boxShadow: `0 0 8px ${so.hue}`,
          }}
        />
        <span>
          {so.seaName} · {so.coords}
        </span>
      </div>
      <span
        className="label-sm"
        style={{
          color: "rgba(255,255,255,.94)",
          textShadow: "0 1px 12px rgba(0,0,0,.65)",
        }}
      >
        {so.kicker}
      </span>
      <h1
        className="headline-lg"
        style={{
          fontSize: so.titleSize,
          color: "#FFFFFF",
          textTransform: "uppercase",
          letterSpacing: "0.02em",
          textShadow: "0 2px 24px rgba(0,0,0,.45)",
        }}
      >
        {so.name}
      </h1>
      <span
        className="sea-intro-sub body-lg"
        style={{
          color: "rgba(255,255,255,.9)",
          textShadow: "0 1px 12px rgba(0,0,0,.65)",
        }}
      >
        {so.subtitle}
      </span>
      {showStory && (
        <>
          <p
            className="body-sm text-pretty"
            style={{
              maxWidth: "400px",
              color: "rgba(255,255,255,.78)",
              textShadow: "0 1px 10px rgba(0,0,0,.45)",
            }}
          >
            {so.description}
          </p>
          <div className="mt-[4px] flex flex-wrap gap-x-[16px] gap-y-[6px]">
            <span
              className="label-sm"
              style={{ color: "rgba(255,255,255,.62)" }}
            >
              {so.coords}
            </span>
            <span
              className="label-sm"
              style={{ color: "rgba(255,255,255,.62)" }}
            >
              {so.region}
            </span>
            <span
              className="label-sm"
              style={{ color: "rgba(255,255,255,.62)" }}
            >
              Badge · {so.badge}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

