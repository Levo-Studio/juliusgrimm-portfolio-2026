import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARTICLE_BODY_CLASS, ARTICLE_SUBHEADING_CLASS, ArticleParagraph, ArticleRow } from "@/components/shared/article";
import { InlineText } from "@/components/shared/inline-text";
import { JsonLd } from "@/components/shared/json-ld";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { BackLink } from "@/components/shared/back-link";
import { ARTICLE_MAIN_CLASS, CONTAINER_CLASS } from "@/components/shared/layout";
import { getNoteBySlug } from "@/server/content";
import { articleMetadata } from "@/lib/article-metadata";
import { getNoteDateShort } from "@/lib/project-meta";
import { readTime } from "@/lib/read-time";
import { cn } from "@/lib/utils";
import type { Note, NoteBlock } from "@/types/project";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const notePath = (note: Note): string => `/notes/${note.slug}`;

const NoteBlockView = ({ block }: { block: NoteBlock }): React.JSX.Element => {
  if (block.kind === "heading") return <h2 className={ARTICLE_SUBHEADING_CLASS}>{block.text}</h2>;
  if (block.kind === "list") {
    return (
      <ul className="m-0 flex list-disc flex-col gap-2 pl-[22px]">
        {block.items.map((item, index) => (
          <li key={index}>
            <InlineText paragraph={item} />
          </li>
        ))}
      </ul>
    );
  }
  if (block.kind === "code") {
    return (
      <pre tabIndex={0} className="my-1 overflow-x-auto rounded-[10px] border border-line bg-surface px-4 py-[18px] font-mono text-pre whitespace-pre text-fg-body md:px-5">
        <code>{block.code}</code>
      </pre>
    );
  }
  return <ArticleParagraph paragraph={block.paragraph} />;
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) return {};

  return articleMetadata({
    title: note.title,
    description: note.summary,
    path: notePath(note),
    imageAlt: note.title,
    publishedTime: note.date
  });
};

export default async function NotePage({ params }: Props): Promise<React.JSX.Element> {
  const { slug } = await params;
  const note = getNoteBySlug(slug);
  if (!note) notFound();

  const noteSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: note.title,
    description: note.summary,
    datePublished: note.date,
    url: `https://juliusgrimm.dev${notePath(note)}`,
    mainEntityOfPage: `https://juliusgrimm.dev${notePath(note)}`,
    image: "https://juliusgrimm.dev/jg_badge.png",
    author: { "@type": "Person", name: "Julius Grimm", url: "https://juliusgrimm.dev" }
  };

  return (
    <main id={MAIN_CONTENT_ID} className={cn(CONTAINER_CLASS, ARTICLE_MAIN_CLASS)}>
      <JsonLd data={noteSchema} />
      <BackLink href={`/#note-${note.slug}`} />
      <ArticleRow
        as="article"
        meta={
          <>
            <time dateTime={note.date}>{getNoteDateShort(note.date)}</time>
            <span>{readTime(note.body)}</span>
            {note.draft ? <span className="text-accent">Draft</span> : null}
          </>
        }
      >
        <h1 className="m-0 text-title leading-[1.15]">{note.title}</h1>
        {note.tags.length > 0 ? (
          <p className="m-0 mt-4 font-mono text-meta leading-[1.6] text-fg-faint">{note.tags.join(" · ")}</p>
        ) : null}
        <div className={cn(ARTICLE_BODY_CLASS, "mt-10 gap-[30px] md:mt-12")}>
          {note.body.map((block, index) => (
            <NoteBlockView key={index} block={block} />
          ))}
        </div>
      </ArticleRow>
    </main>
  );
}
