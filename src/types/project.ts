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

type ProjectSection = "focus" | "maintained";

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  visible: boolean;
  section: ProjectSection;
  lead: boolean;
  stack: string[];
  links: ProjectLink[];
  context: Paragraph[];
  whyBuilt: Paragraph[];
};

export type EarlierItem = {
  name: string;
  url: string;
};

export type NoteBlock =
  | { kind: "heading"; text: string }
  | { kind: "paragraph"; paragraph: Paragraph }
  | { kind: "list"; items: Paragraph[] }
  | { kind: "code"; code: string };

export type Note = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  body: NoteBlock[];
};
