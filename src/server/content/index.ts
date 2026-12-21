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

export const getNotesAbout = (slug: string): Note[] => content().notes.filter((note) => note.projects.includes(slug));

export const getParts = (project: Project): Project[] =>
  content().visibleProjects.filter((candidate) => candidate.parent === project.slug);

type HomepageSections = {
  lead: Project | undefined;
  related: Project[];
  founding: Project[];
  notes: Note[];
  maintained: Project[];
  archived: Project[];
};

const partsAfterParents = (projects: Project[]): Project[] => {
  const withParts = (project: Project): Project[] => [project, ...projects.filter((candidate) => candidate.parent === project.slug).flatMap(withParts)];
  const ordered = projects.filter((project) => !projects.some((candidate) => candidate.slug === project.parent)).flatMap(withParts);
  return [...ordered, ...projects.filter((project) => !ordered.includes(project))];
};

export const getHomepageSections = (): HomepageSections => {
  const { visibleProjects, notes } = content();
  const focus = visibleProjects.filter((project) => project.section === "focus");
  return {
    lead: focus.find((project) => project.lead),
    related: focus.filter((project) => !project.lead),
    founding: visibleProjects.filter((project) => project.section === "founding"),
    notes,
    maintained: visibleProjects.filter((project) => project.section === "maintained"),
    archived: partsAfterParents(visibleProjects.filter((project) => project.section === "archived"))
  };
};

const NEXT_PROJECT_COUNT = 2;

const homepageOrder = (): Project[] => {
  const { lead, related, founding, maintained, archived } = getHomepageSections();
  return [...(lead ? [lead] : []), ...related, ...founding, ...maintained, ...archived];
};

export const getNextProjects = (project: Project): Project[] => {
  if (project.lead) return [];
  const order = homepageOrder();
  const index = order.findIndex((candidate) => candidate.slug === project.slug);
  const following = [...order.slice(index + 1), ...order.slice(0, index)];
  const parent = following.filter((candidate) => candidate.slug === project.parent);
  const others = following.filter((candidate) => candidate.slug !== project.parent && candidate.parent !== project.slug);
  return [...parent, ...others].slice(0, NEXT_PROJECT_COUNT);
};
