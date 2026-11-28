import type { PresetName } from "@/features/journey/types";

export interface DevConfig {
  demoMode: boolean;
  preset: PresetName | null;
  speed: number;
  autoApprove: boolean;
}

const VALID_PRESETS: ReadonlySet<string> = new Set<PresetName>([
  "Saved progress",
  "New explorer",
  "Genesis — one to go",
  "Mid-voyage",
  "All charted",
]);

export function readDevConfig(search?: string): DevConfig {
  const demoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
  if (!demoMode) {
    return {
      demoMode: false,
      preset: null,
      speed: 1,
      autoApprove: false,
    };
  }

  const query =
    search !== undefined
      ? search
      : typeof window !== "undefined"
        ? window.location.search
        : "";
  const params = new URLSearchParams(query);
  const rawPreset = params.get("preset");
  const preset =
    rawPreset && VALID_PRESETS.has(rawPreset)
      ? (rawPreset as PresetName)
      : null;

  const rawSpeed = Number(params.get("speed"));
  const speed =
    Number.isFinite(rawSpeed) && rawSpeed > 0
      ? Math.max(0.3, Math.min(2, rawSpeed))
      : 1;

  const autoApprove = params.get("autoApprove") === "1";

  return {
    demoMode: true,
    preset,
    speed,
    autoApprove,
  };
}

