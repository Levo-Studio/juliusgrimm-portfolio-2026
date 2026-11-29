import type { Project, StackGroup } from "@/types/project";
import { formatContentErrors, readContent } from "./collect";

type Content = {
  visibleProjects: Project[];
  stack: StackGroup[];
};

let cached: Content | null = null;

const loadContent = (): Content => {
  const snapshot = readContent(process.cwd());
  if (snapshot.errors.length > 0) {
    throw new Error(`Invalid content files:\n${formatContentErrors(snapshot.errors)}`);
  }
  return {
    visibleProjects: snapshot.projects.filter((project) => project.visible),
    stack: snapshot.stack
  };
};

const content = (): Content => {
  if (process.env.NODE_ENV !== "production") return loadContent();
  cached ??= loadContent();
  return cached;
};

export const getVisibleProjects = (): Project[] => content().visibleProjects;

export const getProjectBySlug = (slug: string): Project | null =>
  content().visibleProjects.find((project) => project.slug === slug) ?? null;

export const getStackGroups = (): StackGroup[] => content().stack;
