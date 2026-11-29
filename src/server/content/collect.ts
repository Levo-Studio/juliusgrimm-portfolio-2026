import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Project, StackGroup } from "../../types/project";
import { ContentError, parseProjectFile, parseStackFile } from "./parse";

const PROJECTS_DIRECTORY = path.join("content", "projects");
const STACK_FILE = path.join("content", "stack.yml");

export type ContentSnapshot = {
  projects: Project[];
  stack: StackGroup[];
  errors: ContentError[];
};

const compareProjects = (a: Project, b: Project): number => {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.slug === b.slug) return 0;
  return a.slug < b.slug ? -1 : 1;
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

const projectFiles = (root: string): string[] =>
  readdirSync(path.join(root, PROJECTS_DIRECTORY))
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => path.join(PROJECTS_DIRECTORY, name));

export const readContent = (root: string): ContentSnapshot => {
  const errors: ContentError[] = [];
  const projects: Project[] = [];

  for (const file of projectFiles(root)) {
    const result = readParsed(root, file, parseProjectFile);
    if (result instanceof ContentError) errors.push(result);
    else projects.push(result);
  }

  const stack = readParsed(root, STACK_FILE, parseStackFile);
  if (stack instanceof ContentError) errors.push(stack);

  return {
    projects: projects.sort(compareProjects),
    stack: stack instanceof ContentError ? [] : stack,
    errors
  };
};

export const formatContentErrors = (errors: ContentError[]): string =>
  errors.map((error) => [error.file, ...error.problems.map((problem) => `  - ${problem}`)].join("\n")).join("\n");
