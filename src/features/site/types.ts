export interface ChainStat {
  value: string;
  label: string;
}

export interface IntroCounter {
  to: number;
  suffix: string;
  label: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface FunnelStage {
  idx: number;
  n: string;
  ocean: string;
  stage: string;
  gtm: string;
  objective: string;
  grantPct: string;
}

export interface EventScheduleItem {
  time: string;
  item: string;
}

export interface CmsEventMedia {
  type: string;
  url: string;
}

export interface CmsEventTopic {
  heading: string;
  description: string;
}

export interface CmsEvent {
  id: string;
  category: string;
  heading: string;
  subHeading: string;
  slug: string;
  eventDate: string;
  phase: string;
  cardImage: string;
  media: CmsEventMedia[];
  description: string;
  keyTopics: CmsEventTopic[];
  venue: string;
  bookingLink: string;
  tag: string;
  ctaLabel: string;
  ctaLink: string;
  featured: boolean;
  status: string;
}

export interface SiteEvent {
  id: string;
  type: string;
  format: string;
  status: string;
  badge: string;
  image?: string;
  title: string;
  date: string;
  location: string;
  prizePool: string;
  summary: string;
  tracks: string[];
  schedule: EventScheduleItem[];
  sponsors: string[];
  judges: string[];
}

export interface ProjectGrantItem {
  milestone: string;
  amount: string;
  status: string;
}

export interface ProjectBuildLogItem {
  week: string;
  text: string;
}

export interface SiteProject {
  id: string;
  name: string;
  tagline: string;
  category: string;
  badge: string;
  status: string;
  winner: boolean;
  oceanLevel: number;
  oceanLabel: string;
  grantApproved: string;
  grantReleased: string;
  txCount: string;
  wallets: string;
  gtmFollowers: string;
  lastUpdate: string;
  stack: string[];
  problem: string;
  solution: string;
  whyMst: string;
  grants: ProjectGrantItem[];
  buildLog: ProjectBuildLogItem[];
}

export interface DirectoryCurrentLevel {
  levelId: number;
  name: string;
  status: string;
}

export interface DirectoryProject {
  id: string;
  projectName: string;
  teamName: string | null;
  founderName: string;
  badges: string[];
  certified: boolean;
  levelsCompleted: number;
  totalLevels: number;
  currentLevel: DirectoryCurrentLevel | null;
  teamLeaderName: string | null;
  projectDescription: string | null;
  category: string | null;
  mstUsage: string | null;
  deployedOnMstTestnet: boolean | null;
  mstTestnetContractAddress: string | null;
  liveApplicationUrl: string | null;
  githubRepoUrl: string | null;
  demoVideoUrl: string | null;
}

export interface GrantTrack {
  id: string;
  name: string;
  levels: string;
  range: string;
  summary: string;
  criteria: string;
}

export interface RewardLayer {
  layer: string;
  name: string;
  desc: string;
}

export interface AcademyCourse {
  id: string;
  title: string;
  duration: string;
  level: string;
  summary: string;
  modules: string[];
}

export interface Mentor {
  name: string;
  role: string;
  focus: string;
}

export interface ResourceItem {
  title: string;
  tag: string;
}

export interface LeaderboardEntry {
  rank: number;
  project: string;
  builder: string;
  ocean: string;
  score: number;
  execution: number;
  quality: number;
  traction: number;
  gtm: number;
  badge: string;
}

export interface MstSiteData {
  chainStats: ChainStat[];
  introCounters: IntroCounter[];
  faqs: FaqItem[];
  funnelStages: FunnelStage[];
  events: SiteEvent[];
  pastHighlights: string[];
  partners: string[];
  projects: SiteProject[];
  grantTracks: GrantTrack[];
  rewardLayers: RewardLayer[];
  academyCourses: AcademyCourse[];
  mentors: Mentor[];
  internshipTracks: string[];
  resources: ResourceItem[];
  leaderboard: LeaderboardEntry[];
}

export type PublicPageView =
  | "home"
  | "events"
  | "event-detail"
  | "event-register"
  | "academy-plus"
  | "academy-plus-join"
  | "showcase"
  | "project-detail"
  | "leaderboard"
  | "grants"
  | "academy"
  | "course-detail";

