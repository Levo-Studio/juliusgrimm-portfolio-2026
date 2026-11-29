import type { Note, Project } from "@/types/project";
import { formatContentErrors, readContent } from "./collect";

type Content = {
  visibleProjects: Project[];
  notes: Note[];
};

let cached: Content | null = null;

const showsDrafts = (): boolean => process.env.NODE_ENV === "development";

const loadContent = (): Content => {
  const snapshot = readContent(process.cwd());
  if (snapshot.errors.length > 0) {
    throw new Error(`Invalid content files:\n${formatContentErrors(snapshot.errors)}`);
  }
  return {
    visibleProjects: snapshot.projects.filter((project) => project.visible),
    notes: snapshot.notes.filter((note) => showsDrafts() || !note.draft)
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

type HomepageSections = {
  lead: Project | undefined;
  related: Project[];
  notes: Note[];
  maintained: Project[];
};

export const getHomepageSections = (): HomepageSections => {
  const { visibleProjects, notes } = content();
  const focus = visibleProjects.filter((project) => project.section === "focus");
  return {
    lead: focus.find((project) => project.lead),
    related: focus.filter((project) => !project.lead),
    notes,
    maintained: visibleProjects.filter((project) => project.section === "maintained")
  };
};
