import type { EarlierItem, Note, Project, StackGroup } from "@/types/project";
import { formatContentErrors, readContent } from "./collect";

type Content = {
  visibleProjects: Project[];
  notes: Note[];
  stack: StackGroup[];
  earlier: EarlierItem[];
};

let cached: Content | null = null;

const loadContent = (): Content => {
  const snapshot = readContent(process.cwd());
  if (snapshot.errors.length > 0) {
    throw new Error(`Invalid content files:\n${formatContentErrors(snapshot.errors)}`);
  }
  return {
    visibleProjects: snapshot.projects.filter((project) => project.visible),
    notes: snapshot.notes,
    stack: snapshot.stack,
    earlier: snapshot.earlier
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

export const getNotes = (): Note[] => content().notes;

export const getNoteBySlug = (slug: string): Note | null => content().notes.find((note) => note.slug === slug) ?? null;

export const getStackGroups = (): StackGroup[] => content().stack;

export const getEarlierItems = (): EarlierItem[] => content().earlier;
