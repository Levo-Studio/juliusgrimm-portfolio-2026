import path from "node:path";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
import type { Paragraph, Project, StackGroup } from "../../types/project";

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/;
const HEADING_PATTERN = /^##\s+(.+?)\s*$/;
const INLINE_LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

const SECTIONS = { Context: "context", "Why I built it": "whyBuilt" } as const;
type SectionTitle = keyof typeof SECTIONS;
type SectionKey = (typeof SECTIONS)[SectionTitle];
const SECTION_TITLES = Object.keys(SECTIONS) as SectionTitle[];

export class ContentError extends Error {
  constructor(
    readonly file: string,
    readonly problems: string[]
  ) {
    super(`${file}: ${problems.join("; ")}`);
    this.name = "ContentError";
  }
}

export const isHttpsUrl = (value: string): boolean => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname.length > 0 && value.trim() === value;
  } catch {
    return false;
  }
};

const text = z.string().trim().min(1, "must not be empty");
const httpsUrl = z.string().refine(isHttpsUrl, "must be an https URL");

const frontmatterSchema = z.strictObject({
  title: text,
  subtitle: text,
  date: z.string().regex(MONTH_PATTERN, "must be a month in the form YYYY-MM"),
  visible: z.boolean().default(true),
  stack: z.array(text),
  links: z.array(z.strictObject({ label: text, url: httpsUrl }))
});

const stackSchema = z.strictObject({
  groups: z.array(
    z.strictObject({
      caption: text,
      color: z.enum(["green", "orange", "red", "blue"]),
      tags: z.array(text)
    })
  )
});

const describeIssues = (error: z.ZodError, scope: string): string[] =>
  error.issues.map((issue) => `${issue.path.length > 0 ? issue.path.join(".") : scope}: ${issue.message}`);

const parseYamlDocument = (source: string, scope: string): { value: unknown; problems: string[] } => {
  try {
    return { value: parseYaml(source), problems: [] };
  } catch (error) {
    return { value: undefined, problems: [`${scope} is not valid YAML: ${(error as Error).message.split("\n")[0]}`] };
  }
};

const collapseLines = (block: string): string =>
  block
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .join(" ");

const toParagraphTexts = (lines: string[]): string[] =>
  lines
    .join("\n")
    .split(/\n\s*\n/)
    .map(collapseLines)
    .filter(Boolean);

const parseInlineLinks = (paragraph: string): Paragraph => {
  const segments: Paragraph = [];
  let cursor = 0;
  for (const match of paragraph.matchAll(INLINE_LINK_PATTERN)) {
    if (match.index > cursor) segments.push({ text: paragraph.slice(cursor, match.index), href: null });
    segments.push({ text: match[1], href: match[2] });
    cursor = match.index + match[0].length;
  }
  if (cursor < paragraph.length) segments.push({ text: paragraph.slice(cursor), href: null });
  return segments;
};

const invalidLinkProblems = (paragraphs: Paragraph[], title: SectionTitle): string[] =>
  paragraphs
    .flat()
    .filter((segment) => segment.href !== null && !isHttpsUrl(segment.href))
    .map((segment) => `## ${title}: link "${segment.href}" must be an https URL`);

const isSectionTitle = (title: string): title is SectionTitle => SECTION_TITLES.includes(title as SectionTitle);

type ParsedBody = { sections: Partial<Record<SectionKey, Paragraph[]>>; problems: string[] };

const parseBody = (body: string): ParsedBody => {
  const problems: string[] = [];
  const linesBySection = new Map<SectionTitle, string[]>();
  let current: string[] | null = null;
  let strayText = false;

  for (const line of body.split(/\r?\n/)) {
    const heading = HEADING_PATTERN.exec(line)?.[1];
    if (heading === undefined) {
      if (current) current.push(line);
      else if (line.trim()) strayText = true;
      continue;
    }
    if (!isSectionTitle(heading)) {
      problems.push(`unknown section "## ${heading}", expected only "## Context" and "## Why I built it"`);
      current = [];
      continue;
    }
    if (linesBySection.has(heading)) problems.push(`section "## ${heading}" appears more than once`);
    current = [];
    linesBySection.set(heading, current);
  }

  if (strayText) problems.push("text before the first ## heading");

  const sections: ParsedBody["sections"] = {};
  for (const title of SECTION_TITLES) {
    const lines = linesBySection.get(title);
    if (!lines) {
      problems.push(`missing section "## ${title}"`);
      continue;
    }
    const paragraphs = toParagraphTexts(lines).map(parseInlineLinks);
    if (paragraphs.length === 0) problems.push(`section "## ${title}" is empty`);
    problems.push(...invalidLinkProblems(paragraphs, title));
    sections[SECTIONS[title]] = paragraphs;
  }

  return { sections, problems };
};

export const slugFromFileName = (file: string): string => path.basename(file, ".md");

export const parseProjectFile = (file: string, source: string): Project => {
  const slug = slugFromFileName(file);
  const problems: string[] = [];
  if (!SLUG_PATTERN.test(slug)) problems.push(`file name "${slug}" must match ${SLUG_PATTERN.source}`);

  const document = FRONTMATTER_PATTERN.exec(source);
  if (!document) throw new ContentError(file, [...problems, "missing frontmatter block between --- lines at the top"]);

  const yaml = parseYamlDocument(document[1], "frontmatter");
  problems.push(...yaml.problems);
  const frontmatter = yaml.problems.length === 0 ? frontmatterSchema.safeParse(yaml.value) : null;
  if (frontmatter && !frontmatter.success) problems.push(...describeIssues(frontmatter.error, "frontmatter"));

  const body = parseBody(document[2] ?? "");
  problems.push(...body.problems);

  if (problems.length > 0 || !frontmatter?.success || !body.sections.context || !body.sections.whyBuilt) {
    throw new ContentError(file, problems);
  }

  return { slug, ...frontmatter.data, context: body.sections.context, whyBuilt: body.sections.whyBuilt };
};

export const parseStackFile = (file: string, source: string): StackGroup[] => {
  const yaml = parseYamlDocument(source, "stack file");
  if (yaml.problems.length > 0) throw new ContentError(file, yaml.problems);
  const stack = stackSchema.safeParse(yaml.value);
  if (!stack.success) throw new ContentError(file, describeIssues(stack.error, "stack file"));
  return stack.data.groups;
};
