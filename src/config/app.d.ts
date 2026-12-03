import type { DirectoryProject } from "@/features/site/types";

export const ROUTES: {
  home: string;
  oceans: string;
  dashboard: string;
  globe: (oceanIndex: number) => string;
};

export function getAuthToken(): string | null;

export function getProjectsDirectory(): Promise<{
  projects?: DirectoryProject[];
}>;

export function saveProjectSetup(input: {
  projectName: string;
  projectDescription?: string;
  category?: string;
}): Promise<{ project?: unknown }>;
export function logoutFounder(): void;
