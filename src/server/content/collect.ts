import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Note, Project } from "../../types/project";
import { ContentError, parseNoteFile, parseProjectFile } from "./parse";

const PROJECTS_DIRECTORY = path.join("content", "projects");
const NOTES_DIRECTORY = path.join("content", "notes");

export type ContentSnapshot = {
  projects: Project[];
  notes: Note[];
  errors: ContentError[];
};

const newestFirstThenBySlug = (a: Project | Note, b: Project | Note): number => {
  if (a.date !== b.date) return a.date > b.date ? -1 : 1;
  if (a.slug === b.slug) return 0;
  return a.slug < b.slug ? -1 : 1;
};

const focusLeadErrors = (projects: Project[]): ContentError[] => {
  const focus = projects.filter((project) => project.visible && project.section === "focus");
  const leads = focus.filter((project) => project.lead).map((project) => project.slug);
  if (focus.length === 0 || leads.length === 1) return [];
  const found = leads.length === 0 ? "none has it" : `${leads.join(", ")} all have it`;
  return [new ContentError(PROJECTS_DIRECTORY, [`exactly one visible focus project needs lead: true, ${found}`])];
};

const referenceErrors = (projects: Project[], notes: Note[]): ContentError[] => {
  const slugs = new Set(projects.map((project) => project.slug));
  const unknown = (slug: string | undefined): boolean => slug !== undefined && !slugs.has(slug);
  const projectErrors = projects
    .filter((project) => unknown(project.parent))
    .map((project) => new ContentError(path.join(PROJECTS_DIRECTORY, `${project.slug}.md`), [`parent: no project "${project.parent}"`]));
  const noteErrors = notes.flatMap((note) => {
    const missing = note.projects.filter(unknown);
    return missing.length > 0
      ? [new ContentError(path.join(NOTES_DIRECTORY, `${note.slug}.md`), missing.map((slug) => `projects: no project "${slug}"`))]
      : [];
  });
  return [...projectErrors, ...noteErrors];
};

const asContentError = (file: string, error: unknown): ContentError =>
  error instanceof ContentError ? error : new ContentError(file, [(error as Error).message]);

const readParsed = <T>(root: string, file: string, parse: (file: string, source: string) => T): T | ContentError => {
  try {
    return parse(file, readFileSync(path.join(root, file), "utf8"));
  } catch (error) {
    return asContentError(file, error);
  }
};

const markdownFiles = (root: string, directory: string): string[] =>
  readdirSync(path.join(root, directory))
    .filter((name) => name.endsWith(".md") && !name.startsWith("_"))
    .sort()
    .map((name) => path.join(directory, name));

const readFolder = <T>(
  root: string,
  files: string[],
  parse: (file: string, source: string) => T,
  errors: ContentError[]
): T[] => {
  const entries: T[] = [];
  for (const file of files) {
    const result = readParsed(root, file, parse);
    if (result instanceof ContentError) errors.push(result);
    else entries.push(result);
  }
  return entries;
};

const noteFiles = (root: string): string[] =>
  existsSync(path.join(root, NOTES_DIRECTORY)) ? markdownFiles(root, NOTES_DIRECTORY) : [];

export const readContent = (root: string): ContentSnapshot => {
  const errors: ContentError[] = [];
  const projects = readFolder(root, markdownFiles(root, PROJECTS_DIRECTORY), parseProjectFile, errors);
  errors.push(...focusLeadErrors(projects));
  const notes = readFolder(root, noteFiles(root), parseNoteFile, errors);
  errors.push(...referenceErrors(projects, notes));

  return {
    projects: projects.sort(newestFirstThenBySlug),
    notes: notes.sort(newestFirstThenBySlug),
    errors
  };
};

export const formatContentErrors = (errors: ContentError[]): string =>
  errors.map((error) => [error.file, ...error.problems.map((problem) => `  - ${problem}`)].join("\n")).join("\n");
