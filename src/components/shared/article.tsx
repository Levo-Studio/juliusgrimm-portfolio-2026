import { ARTICLE_META_CLASS, ROW_CLASS, ROW_CONTENT_CLASS, ROW_LABEL_CLASS } from "@/components/shared/layout";
import { InlineText } from "@/components/shared/inline-text";
import { cn } from "@/lib/utils";
import type { Paragraph } from "@/types/project";

export const ARTICLE_BODY_CLASS = "flex flex-col gap-7 text-body text-fg-body";
export const ARTICLE_SUBHEADING_CLASS = "m-0 mt-6 text-heading text-fg first:mt-0";

type ArticleRowProps = { as?: "div" | "article"; meta: React.ReactNode; children: React.ReactNode };

export const ArticleRow = ({ as: Tag = "div", meta, children }: ArticleRowProps): React.JSX.Element => (
  <Tag className={cn(ROW_CLASS, "mt-8 gap-y-4 md:mt-12")}>
    <div className={cn(ROW_LABEL_CLASS, ARTICLE_META_CLASS)}>{meta}</div>
    <div className={cn(ROW_CONTENT_CLASS, "flex flex-col")}>{children}</div>
  </Tag>
);

export const ArticleParagraph = ({ paragraph }: { paragraph: Paragraph }): React.JSX.Element => (
  <p className="m-0 text-pretty">
    <InlineText paragraph={paragraph} />
  </p>
);
