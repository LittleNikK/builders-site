export type TaskType = "chain" | "link" | "review";
export type TaskStatus = "todo" | "checking" | "pending" | "done";
export type OceanState = "locked" | "active" | "done";
export type View = "hero" | "world" | "sea";

export interface TaskDef {
  readonly id: string;
  readonly title: string;
  readonly type: TaskType;
  readonly brief: string;
  readonly proof?: string;
}

export interface OceanDef {
  readonly n: string;
  readonly name: string;
  readonly subtitle: string;
  readonly lat: number;
  readonly lon: number;
  readonly coords: string;
  readonly region: string;
  readonly hue: string;
  readonly deep: string;
  readonly horizon: string;
  readonly zenith: string;
  readonly sun: string;
  readonly amp: number;
  readonly aurora: number;
  readonly badge: string;
  readonly description: string;
  readonly tasks: readonly TaskDef[];
}

export interface TaskRecord {
  s: TaskStatus;
  at?: number;
  tx?: string | null;
  proof?: string | null;
}

export interface LogEntry {
  t: number;
  text: string;
  o: number;
}

export interface Progress {
  tasks: Record<string, TaskRecord>;
  log: LogEntry[];
  charted: Record<number, number>;
}

export type TransitionState =
  | { k: "dive"; to: number; ph: "out" | "arrive" }
  | { k: "surface"; to: number }
  | { k: "cross"; from: number; to: number; ph: "leave" | "cross" | "arrive" };

export type PresetName =
  | "Saved progress"
  | "New explorer"
  | "Genesis — one to go"
  | "Mid-voyage"
  | "All charted";

export interface WorldCardVM {
  n: string;
  name: string;
  seaName: string;
  subtitle: string;
  coords: string;
  region: string;
  description: string;
  isLocked: boolean;
  isDone: boolean;
  lockText: string;
  ctaLabel: string;
}

export interface DockRowVM {
  index: number;
  n: string;
  name: string;
  isSelected: boolean;
}

export interface SeaIntroVM {
  n: string;
  top: string;
  left: string;
  right: string;
  kicker: string;
  name: string;
  seaName: string;
  hue: string;
  subtitle: string;
  description: string;
  coords: string;
  region: string;
  badge: string;
  titleSize: string;
}

export interface SeaTaskVM {
  id: string;
  type: TaskType;
  num: string;
  title: string;
  typeLabel: string;
  statusLabel: string;
  showStatusDot: boolean;
  open: boolean;
  brief: string;
  glassNumBg: string;
  glassNumBorder: string;
  glassStatusColor: string;
  chainTodo: boolean;
  checking: boolean;
  needsProof: boolean;
  pending: boolean;
  done: boolean;
  proofLabel: string;
  val: string;
  err: string;
  hasErr: boolean;
  submitLabel: string;
  proofHint: string;
  proof: string;
  doneTitle: string;
  doneNote: string;
}

export interface ConsoleSummaryVM {
  pct: string;
  segs: Array<{ bg: string }>;
}

export interface ConsoleFooterVM {
  n: string;
  kicker: string;
  title: string;
  navTitle: string;
  target:
    | { kind: "cross"; oceanIndex: number }
    | { kind: "world"; oceanIndex: number }
    | { kind: "log" };
}

export interface ConsoleGeometryVM {
  top: string;
  right: string;
  bottom: string;
  left: string;
  width: string;
  height: string;
}

export interface SeaRouteVM {
  index: number;
  n: string;
  name: string;
  title: string;
  isSelected: boolean;
}

export interface BuoyVM {
  idx: number;
  id: string;
  label: string;
  title: string;
  showTitle: boolean;
  dot: string;
  border: string;
}

export interface CaptionVM {
  line: string;
  lineOp: number;
  bigOp: number;
  bigY: string;
  kicker: string;
  title: string;
  sub: string;
  hue: string;
  size: string;
}

export interface UnlockModalVM {
  oceanIndex: number;
  nextIndex: number | null;
  n: string;
  hue: string;
  badge: string;
  kicker: string;
  title: string;
  text: string;
  primary: string;
  secondary: string;
  isFinal: boolean;
}

export interface BadgeVM {
  n: string;
  name: string;
  sub: string;
  tileBorder: string;
  tileColor: string;
}

export interface TimelineEntryVM {
  text: string;
  date: string;
  ocean: string;
  color: string;
}

