import path from "node:path";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
import type { EarlierItem, Note, NoteBlock, Paragraph, Project, StackGroup } from "../../types/project";

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DAY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/;
const HEADING_PATTERN = /^##\s+(.+?)\s*$/;
const OTHER_HEADING_PATTERN = /^ {0,3}#{1,6}(?:\s|$)/;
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

const isCalendarDay = (value: string): boolean => {
  if (!DAY_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const text = z.string().trim().min(1, "must not be empty");
const httpsUrl = z.string().refine(isHttpsUrl, "must be an https URL");

const projectFrontmatterSchema = z.strictObject({
  title: text,
  subtitle: text,
  date: z.string().regex(MONTH_PATTERN, "must be a month in the form YYYY-MM"),
  visible: z.boolean().default(true),
  section: z.enum(["focus", "maintained"]).default("maintained"),
  lead: z.boolean().default(false),
  stack: z.array(text),
  links: z.array(z.strictObject({ label: text, url: httpsUrl }))
});

const noteFrontmatterSchema = z.strictObject({
  title: text,
  date: z.string().refine(isCalendarDay, "must be a date in the form YYYY-MM-DD"),
  summary: text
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

const earlierSchema = z.strictObject({
  items: z.array(z.strictObject({ name: text, description: text, url: httpsUrl }))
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

const invalidLinkProblems = (paragraphs: Paragraph[], scope: string): string[] =>
  paragraphs
    .flat()
    .filter((segment) => segment.href !== null && !isHttpsUrl(segment.href))
    .map((segment) => `${scope}: link "${segment.href}" must be an https URL`);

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
    problems.push(...invalidLinkProblems(paragraphs, `## ${title}`));
    sections[SECTIONS[title]] = paragraphs;
  }

  return { sections, problems };
};

const slugFromFileName = (file: string): string => path.basename(file, ".md");

const slugProblems = (slug: string): string[] =>
  SLUG_PATTERN.test(slug) ? [] : [`file name "${slug}" must match ${SLUG_PATTERN.source}`];

type Frontmatter<Schema extends z.ZodType> = { data: z.output<Schema> | null; body: string; problems: string[] };

const readFrontmatter = <Schema extends z.ZodType>(
  file: string,
  source: string,
  schema: Schema,
  earlierProblems: string[]
): Frontmatter<Schema> => {
  const document = FRONTMATTER_PATTERN.exec(source);
  if (!document) throw new ContentError(file, [...earlierProblems, "missing frontmatter block between --- lines at the top"]);

  const body = document[2] ?? "";
  const yaml = parseYamlDocument(document[1], "frontmatter");
  if (yaml.problems.length > 0) return { data: null, body, problems: yaml.problems };
  const frontmatter = schema.safeParse(yaml.value);
  if (!frontmatter.success) return { data: null, body, problems: describeIssues(frontmatter.error, "frontmatter") };
  return { data: frontmatter.data, body, problems: [] };
};

export const parseProjectFile = (file: string, source: string): Project => {
  const slug = slugFromFileName(file);
  const problems = slugProblems(slug);
  const frontmatter = readFrontmatter(file, source, projectFrontmatterSchema, problems);
  problems.push(...frontmatter.problems);
  if (frontmatter.data?.lead && frontmatter.data.section !== "focus") problems.push("lead: only a project with section: focus can lead");

  const body = parseBody(frontmatter.body);
  problems.push(...body.problems);

  if (problems.length > 0 || !frontmatter.data || !body.sections.context || !body.sections.whyBuilt) {
    throw new ContentError(file, problems);
  }

  return { slug, ...frontmatter.data, context: body.sections.context, whyBuilt: body.sections.whyBuilt };
};

type ParsedNoteBody = { blocks: NoteBlock[]; problems: string[] };

const emptySubheadingProblems = (blocks: NoteBlock[]): string[] =>
  blocks.flatMap((block, index) =>
    block.kind === "heading" && blocks[index + 1]?.kind !== "paragraph" ? [`subheading "## ${block.text}" has no text under it`] : []
  );

const parseNoteBody = (body: string): ParsedNoteBody => {
  const blocks: NoteBlock[] = [];
  const problems: string[] = [];
  let lines: string[] = [];

  const addParagraphs = (): void => {
    for (const paragraph of toParagraphTexts(lines)) blocks.push({ kind: "paragraph", paragraph: parseInlineLinks(paragraph) });
    lines = [];
  };

  for (const line of body.split(/\r?\n/)) {
    const heading = HEADING_PATTERN.exec(line)?.[1];
    if (heading !== undefined) {
      addParagraphs();
      blocks.push({ kind: "heading", text: heading });
    } else if (OTHER_HEADING_PATTERN.test(line)) {
      problems.push(`"${line.trim()}" is not allowed, use ## for subheadings`);
    } else {
      lines.push(line);
    }
  }
  addParagraphs();

  const paragraphs = blocks.flatMap((block) => (block.kind === "paragraph" ? [block.paragraph] : []));
  if (paragraphs.length === 0) problems.push("the note has no text");
  problems.push(...emptySubheadingProblems(blocks), ...invalidLinkProblems(paragraphs, "body"));

  return { blocks, problems };
};

export const parseNoteFile = (file: string, source: string): Note => {
  const slug = slugFromFileName(file);
  const problems = slugProblems(slug);
  const frontmatter = readFrontmatter(file, source, noteFrontmatterSchema, problems);
  problems.push(...frontmatter.problems);

  const body = parseNoteBody(frontmatter.body);
  problems.push(...body.problems);

  if (problems.length > 0 || !frontmatter.data) throw new ContentError(file, problems);

  return { slug, ...frontmatter.data, body: body.blocks };
};

const parseYamlFile = <Schema extends z.ZodType>(file: string, source: string, schema: Schema, scope: string): z.output<Schema> => {
  const yaml = parseYamlDocument(source, scope);
  if (yaml.problems.length > 0) throw new ContentError(file, yaml.problems);
  const result = schema.safeParse(yaml.value);
  if (!result.success) throw new ContentError(file, describeIssues(result.error, scope));
  return result.data;
};

export const parseStackFile = (file: string, source: string): StackGroup[] =>
  parseYamlFile(file, source, stackSchema, "stack file").groups;

export const parseEarlierFile = (file: string, source: string): EarlierItem[] =>
  parseYamlFile(file, source, earlierSchema, "earlier file").items;
