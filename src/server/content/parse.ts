import path from "node:path";
import { parse as parseYaml } from "yaml";
import { z } from "zod";
import type { Note, NoteBlock, Paragraph, Project } from "../../types/project";

const SLUG_PATTERN = /^[a-z0-9-]+$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;
const DAY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const FRONTMATTER_PATTERN = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/;
const HEADING_PATTERN = /^##\s+(.+?)\s*$/;
const OTHER_HEADING_PATTERN = /^ {0,3}#{1,6}(?:\s|$)/;
const INLINE_PATTERN = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
const OPENING_FENCE_PATTERN = /^```[\w+-]*\s*$/;
const CLOSING_FENCE_PATTERN = /^```\s*$/;
const MAILTO_PATTERN = /^mailto:[^\s@?/]+@[^\s@?/]+\.[^\s@?/]+$/;
const LIST_ITEM_PATTERN = /^[-*]\s+(\S.*)$/;
const CONTINUATION_PATTERN = /^\s+\S/;
const QUOTE_PATTERN = /^>\s?(.*)$/;

const SECTIONS = {
  Context: "context",
  Problem: "problem",
  Decisions: "decisions",
  "What it does": "features",
  Result: "result",
  "In hindsight": "hindsight"
} as const;
type SectionTitle = keyof typeof SECTIONS;
type SectionKey = (typeof SECTIONS)[SectionTitle];
const SECTION_TITLES = Object.keys(SECTIONS) as SectionTitle[];
const REQUIRED_SECTIONS: SectionTitle[] = ["Context", "Problem", "Decisions"];
const LIST_SECTIONS: SectionTitle[] = ["Decisions", "What it does"];
const REPLACED_SECTION = "Why I built it";
const ITEM_PREVIEW_LENGTH = 40;

export class ContentError extends Error {
  constructor(
    readonly file: string,
    readonly problems: string[]
  ) {
    super(`${file}: ${problems.join("; ")}`);
    this.name = "ContentError";
  }
}

const isHttpsUrl = (value: string): boolean => {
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
  description: text.optional(),
  status: text.optional(),
  role: text.optional(),
  parent: z.string().regex(SLUG_PATTERN, "must be the file name of another project").optional(),
  date: z.string().regex(MONTH_PATTERN, "must be a month in the form YYYY-MM"),
  visible: z.boolean().default(true),
  section: z.enum(["focus", "founding", "maintained"]).default("maintained"),
  lead: z.boolean().default(false),
  stack: z.array(text),
  links: z.array(z.strictObject({ label: text, url: httpsUrl }))
});

const noteFrontmatterSchema = z.strictObject({
  title: text,
  date: z.string().refine(isCalendarDay, "must be a date in the form YYYY-MM-DD"),
  summary: text,
  tags: z.array(text).default([]),
  projects: z.array(z.string().regex(SLUG_PATTERN, "must be project file names")).default([]),
  draft: z.boolean().default(false)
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

const inlineSegment = (match: RegExpMatchArray): Paragraph[number] => {
  if (match[1] !== undefined) return { text: match[1], href: null, format: "code" };
  if (match[2] !== undefined) return { text: match[2], href: null, format: "strong" };
  return { text: match[3], href: match[4] };
};

const parseInline = (paragraph: string): Paragraph => {
  const segments: Paragraph = [];
  let cursor = 0;
  for (const match of paragraph.matchAll(INLINE_PATTERN)) {
    if (match.index > cursor) segments.push({ text: paragraph.slice(cursor, match.index), href: null });
    segments.push(inlineSegment(match));
    cursor = match.index + match[0].length;
  }
  if (cursor < paragraph.length) segments.push({ text: paragraph.slice(cursor), href: null });
  return segments;
};

type LinkRule = { allows: (href: string) => boolean; description: string };

const HTTPS_LINKS: LinkRule = { allows: isHttpsUrl, description: "an https URL" };
const NOTE_LINKS: LinkRule = {
  allows: (href) => isHttpsUrl(href) || MAILTO_PATTERN.test(href),
  description: "an https URL or a mailto: address"
};

const invalidLinkProblems = (paragraphs: Paragraph[], scope: string, rule: LinkRule): string[] =>
  paragraphs
    .flat()
    .filter((segment) => segment.href !== null && !rule.allows(segment.href))
    .map((segment) => `${scope}: link "${segment.href}" must be ${rule.description}`);

const parseListSection = (lines: string[], title: SectionTitle): { texts: string[]; problems: string[] } => {
  const texts: string[] = [];
  const problems: string[] = [];
  for (const line of lines) {
    const item = LIST_ITEM_PATTERN.exec(line)?.[1];
    if (item !== undefined) texts.push(item.trim());
    else if (texts.length > 0 && CONTINUATION_PATTERN.test(line)) texts[texts.length - 1] += ` ${line.trim()}`;
    else if (line.trim()) problems.push(`## ${title}: "${line.trim()}" is not a bullet item`);
  }
  return { texts, problems };
};

const itemPreview = (item: string): string =>
  item.length > ITEM_PREVIEW_LENGTH ? `${item.slice(0, ITEM_PREVIEW_LENGTH).trimEnd()}…` : item;

const decisionProblems = (item: string, decision: Paragraph): string[] => {
  const [claim, ...reasoning] = decision;
  if (claim?.format !== "strong") return [`## Decisions: "${itemPreview(item)}" must start with a **claim**`];
  const problems: string[] = [];
  if (!claim.text.trim().endsWith(".")) problems.push(`## Decisions: claim "${claim.text}" must end with a full stop`);
  if (!reasoning.some((segment) => segment.text.trim())) problems.push(`## Decisions: claim "${claim.text}" needs reasoning after it`);
  return problems;
};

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
    if (heading === REPLACED_SECTION) {
      problems.push(`section "## ${REPLACED_SECTION}" was replaced by "## Problem" and "## Decisions"`);
      current = [];
      continue;
    }
    if (!isSectionTitle(heading)) {
      problems.push(`unknown section "## ${heading}", expected only ${SECTION_TITLES.map((title) => `"## ${title}"`).join(", ")}`);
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
      if (REQUIRED_SECTIONS.includes(title)) problems.push(`missing section "## ${title}"`);
      continue;
    }
    const parsed = LIST_SECTIONS.includes(title) ? parseListSection(lines, title) : { texts: toParagraphTexts(lines), problems: [] };
    const paragraphs = parsed.texts.map(parseInline);
    if (paragraphs.length === 0) problems.push(`section "## ${title}" is empty`);
    const ruleProblems = title === "Decisions" ? paragraphs.flatMap((paragraph, index) => decisionProblems(parsed.texts[index], paragraph)) : [];
    problems.push(...parsed.problems, ...ruleProblems, ...invalidLinkProblems(paragraphs, `## ${title}`, HTTPS_LINKS));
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
  if (frontmatter.data?.parent === slug) problems.push("parent: a project cannot be its own parent");

  const body = parseBody(frontmatter.body);
  problems.push(...body.problems);

  const { context, problem, decisions } = body.sections;
  if (problems.length > 0 || !frontmatter.data || !context || !problem || !decisions) {
    throw new ContentError(file, problems);
  }

  return {
    slug,
    ...frontmatter.data,
    context,
    problem,
    decisions,
    features: body.sections.features ?? [],
    result: body.sections.result ?? [],
    hindsight: body.sections.hindsight ?? []
  };
};

type ParsedNoteBody = { blocks: NoteBlock[]; problems: string[] };

const emptySubheadingProblems = (blocks: NoteBlock[]): string[] =>
  blocks.flatMap((block, index) => {
    const next = blocks[index + 1];
    return block.kind === "heading" && (!next || next.kind === "heading") ? [`subheading "## ${block.text}" has no text under it`] : [];
  });

const textOf = (blocks: NoteBlock[]): Paragraph[] =>
  blocks.flatMap((block) => {
    if (block.kind === "paragraph") return [block.paragraph];
    if (block.kind === "list") return block.items;
    if (block.kind === "quote") return [block.paragraph];
    return [];
  });

const parseNoteBody = (body: string): ParsedNoteBody => {
  const blocks: NoteBlock[] = [];
  const problems: string[] = [];
  let lines: string[] = [];
  let listItems: string[] | null = null;
  let blankLineInList = false;
  let codeLines: string[] | null = null;
  let quoteLines: string[] | null = null;

  const closeParagraphs = (): void => {
    for (const paragraph of toParagraphTexts(lines)) blocks.push({ kind: "paragraph", paragraph: parseInline(paragraph) });
    lines = [];
  };

  const closeList = (): void => {
    if (listItems) blocks.push({ kind: "list", items: listItems.map(parseInline) });
    listItems = null;
    blankLineInList = false;
  };

  const closeQuote = (): void => {
    if (quoteLines) blocks.push({ kind: "quote", paragraph: parseInline(collapseLines(quoteLines.join("\n"))) });
    quoteLines = null;
  };

  const closeBlocks = (): void => {
    closeParagraphs();
    closeList();
    closeQuote();
  };

  for (const line of body.split(/\r?\n/)) {
    if (codeLines) {
      if (CLOSING_FENCE_PATTERN.test(line)) {
        blocks.push({ kind: "code", code: codeLines.join("\n") });
        codeLines = null;
      } else {
        codeLines.push(line);
      }
      continue;
    }

    const heading = HEADING_PATTERN.exec(line)?.[1];
    const listItem = LIST_ITEM_PATTERN.exec(line)?.[1];
    const quote = QUOTE_PATTERN.exec(line)?.[1];
    if (quote !== undefined) {
      if (!quoteLines) closeBlocks();
      quoteLines ??= [];
      quoteLines.push(quote);
      continue;
    }
    closeQuote();
    if (OPENING_FENCE_PATTERN.test(line)) {
      closeBlocks();
      codeLines = [];
    } else if (heading !== undefined) {
      closeBlocks();
      blocks.push({ kind: "heading", text: heading });
    } else if (OTHER_HEADING_PATTERN.test(line)) {
      problems.push(`"${line.trim()}" is not allowed, use ## for subheadings`);
    } else if (listItem !== undefined) {
      closeParagraphs();
      listItems ??= [];
      listItems.push(listItem.trim());
      blankLineInList = false;
    } else if (listItems && line.trim() === "") {
      blankLineInList = true;
    } else if (listItems && !blankLineInList && CONTINUATION_PATTERN.test(line)) {
      listItems[listItems.length - 1] += ` ${line.trim()}`;
    } else {
      closeList();
      lines.push(line);
    }
  }
  if (codeLines) problems.push("a code block is not closed with ```");
  closeBlocks();

  if (blocks.every((block) => block.kind === "heading")) problems.push("the note has no text");
  problems.push(...emptySubheadingProblems(blocks), ...invalidLinkProblems(textOf(blocks), "body", NOTE_LINKS));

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
