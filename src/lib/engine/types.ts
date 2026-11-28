import type { OceanDef, TaskStatus } from "@/features/journey/types";

export interface WorldConfig {
  oceans: readonly OceanDef[];
  markerRoot: HTMLElement | null;
  onRegionClick: (i: number) => void;
  onHover: (i: number) => void;
}

export interface WorldLayout {
  off: number;
  tilt: number;
  dist: number;
}

export interface EngineDebugInfo {
  time: number;
  mode: "world" | "sea";
  hidden: boolean;
  drag: boolean;
  scripted: boolean;
  target: { yaw: number; pitch: number } | null;
  yaw: number;
  pitch: number;
  anims: number;
  distOverride: number | null;
}

export interface WorldEngine {
  setStates(states: Array<0 | 1 | 2>): void;
  setSelected(i: number): void;
  setHover(i: number): void;
  setMilestones(list: TaskStatus[], selectedIndex: number): void;
  setLayout(l: WorldLayout): void;
  setLabelBounds(left: number, right: number): void;
  setViewShift(x: number, y: number): void;
  focus(i: number): void;
  dive(i: number, ms: number): Promise<void>;
  enterSea(i: number, ms: number): Promise<void>;
  rise(ms: number): Promise<void>;
  showWorld(i: number, ms: number): Promise<void>;
  cross(j: number, ms: number, onMid: () => void): Promise<void>;
  readonly mode: "world" | "sea";
  readonly dbg?: EngineDebugInfo;
  dispose(): void;
}

