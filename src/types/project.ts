export type ProjectLink = {
  label: string;
  url: string;
};

type InlineSegment = {
  text: string;
  href: string | null;
  format?: "strong" | "code";
};

export type Paragraph = InlineSegment[];

type ProjectSection = "focus" | "founding" | "maintained" | "archived";

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  description?: string;
  status?: string;
  role?: string;
  parent?: string;
  date: string;
  visible: boolean;
  section: ProjectSection;
  lead: boolean;
  stack: string[];
  links: ProjectLink[];
  context: Paragraph[];
  problem: Paragraph[];
  decisions: Paragraph[];
  features: Paragraph[];
  result: Paragraph[];
  hindsight: Paragraph[];
};

export type NoteBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; paragraph: Paragraph }
  | { kind: "list"; items: Paragraph[] }
  | { kind: "quote"; paragraph: Paragraph }
  | { kind: "code"; code: string };

export type Note = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  projects: string[];
  draft: boolean;
  body: NoteBlock[];
};
