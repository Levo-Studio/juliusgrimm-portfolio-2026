import { InlineText } from "@/components/shared/inline-text";
import type { Paragraph } from "@/types/project";

export const ARTICLE_BODY_CLASS = "flex flex-col gap-6 text-body text-fg-body";
export const ARTICLE_SUBHEADING_CLASS = "m-0 mt-6 text-heading text-fg first:mt-0";

type ArticleRowProps = { as?: "div" | "article"; meta: React.ReactNode; children: React.ReactNode };

export const ArticleRow = ({ as: Tag = "div", meta, children }: ArticleRowProps): React.JSX.Element => (
  <Tag className="enter mt-6 flex flex-col md:mt-10">
    <p className="m-0 mb-3 flex items-center gap-2 font-mono text-meta text-fg-faint">{meta}</p>
    {children}
  </Tag>
);

export const ArticleParagraph = ({ paragraph }: { paragraph: Paragraph }): React.JSX.Element => (
  <p className="m-0 text-pretty">
    <InlineText paragraph={paragraph} />
  </p>
);
