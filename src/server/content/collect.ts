import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { EarlierItem, Note, Project, StackGroup } from "../../types/project";
import { ContentError, parseEarlierFile, parseNoteFile, parseProjectFile, parseStackFile } from "./parse";

const PROJECTS_DIRECTORY = path.join("content", "projects");
const NOTES_DIRECTORY = path.join("content", "notes");
const STACK_FILE = path.join("content", "stack.yml");
const EARLIER_FILE = path.join("content", "earlier.yml");

export type ContentSnapshot = {
  projects: Project[];
  notes: Note[];
  stack: StackGroup[];
  earlier: EarlierItem[];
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
    .filter((name) => name.endsWith(".md"))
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

const readList = <T>(root: string, file: string, parse: (file: string, source: string) => T[], errors: ContentError[]): T[] => {
  const result = readParsed(root, file, parse);
  if (!(result instanceof ContentError)) return result;
  errors.push(result);
  return [];
};

const noteFiles = (root: string): string[] =>
  existsSync(path.join(root, NOTES_DIRECTORY)) ? markdownFiles(root, NOTES_DIRECTORY) : [];

export const readContent = (root: string): ContentSnapshot => {
  const errors: ContentError[] = [];
  const projects = readFolder(root, markdownFiles(root, PROJECTS_DIRECTORY), parseProjectFile, errors);
  errors.push(...focusLeadErrors(projects));
  const notes = readFolder(root, noteFiles(root), parseNoteFile, errors);
  const stack = readList(root, STACK_FILE, parseStackFile, errors);
  const earlier = readList(root, EARLIER_FILE, parseEarlierFile, errors);

  return {
    projects: projects.sort(newestFirstThenBySlug),
    notes: notes.sort(newestFirstThenBySlug),
    stack,
    earlier,
    errors
  };
};

export const formatContentErrors = (errors: ContentError[]): string =>
  errors.map((error) => [error.file, ...error.problems.map((problem) => `  - ${problem}`)].join("\n")).join("\n");
