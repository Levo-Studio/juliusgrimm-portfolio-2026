export type ColorCategory = "green" | "orange" | "red" | "blue";

export type ProjectLink = {
  label: string;
  url: string;
};

export type InlineSegment = {
  text: string;
  href: string | null;
};

export type Paragraph = InlineSegment[];

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  date: string;
  visible: boolean;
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
