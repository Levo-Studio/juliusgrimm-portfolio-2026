type ColorCategory = "green" | "orange" | "red" | "blue";

export type ProjectLink = {
  label: string;
  url: string;
};

type InlineSegment = {
  text: string;
  href: string | null;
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

export type StackGroup = {
  caption: string;
  color: ColorCategory;
  tags: string[];
};

export type EarlierItem = {
  name: string;
  description: string;
  url: string;
};

export type NoteBlock = { kind: "heading"; text: string } | { kind: "paragraph"; paragraph: Paragraph };

export type Note = {
  slug: string;
  title: string;
  date: string;
  summary: string;
  body: NoteBlock[];
};
