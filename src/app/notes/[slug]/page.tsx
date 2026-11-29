import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ARTICLE_COLUMNS_CLASS, ArticleHeader } from "@/components/shared/article-header";
import { InlineText } from "@/components/shared/inline-text";
import { JsonLd } from "@/components/shared/json-ld";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { SiteHeader } from "@/components/sections/site-header";
import { SiteFooter } from "@/components/sections/site-footer";
import { getNoteBySlug } from "@/server/content";
import { articleMetadata } from "@/lib/article-metadata";
import { getNoteDateShort } from "@/lib/project-meta";
import type { Note, NoteBlock } from "@/types/project";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const notePath = (note: Note): string => `/notes/${note.slug}`;

const NoteBlockView = ({ block }: { block: NoteBlock }): React.JSX.Element => {
  if (block.kind === "heading") {
    return <h2 className="m-0 mt-4 text-[20px] font-normal leading-[1.3] tracking-[-0.01em] text-fg">{block.text}</h2>;
  }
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
      <pre tabIndex={0} className="m-0 overflow-x-auto rounded-[10px] border border-line bg-tint px-5 py-[18px] font-mono text-[14px] leading-[1.65]">
        <code>{block.code}</code>
      </pre>
    );
  }
  return (
    <p className="m-0 text-pretty">
      <InlineText paragraph={block.paragraph} />
    </p>
  );
};

const NoteBody = ({ blocks }: { blocks: NoteBlock[] }): React.JSX.Element => (
  <div className="flex flex-col gap-[18px] text-[16px] leading-[1.68] text-fg-body">
    {blocks.map((block, index) => (
      <NoteBlockView key={index} block={block} />
    ))}
  </div>
);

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
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <JsonLd data={noteSchema} />
      <SiteHeader back={{ label: "← Home", href: `/#note-${note.slug}` }} />

      <main id={MAIN_CONTENT_ID} className="flex flex-col">
        <ArticleHeader
          label="Note"
          meta={
            <time dateTime={note.date} className="font-mono text-[13px] leading-none tracking-[0.06em] text-fg-faint">
              {getNoteDateShort(note.date)}
            </time>
          }
          title={note.title}
          subtitle={note.summary}
        />

        <div className={`grid grid-cols-1 gap-x-10 px-[22px] pb-10 md:px-14 md:pb-16 ${ARTICLE_COLUMNS_CLASS}`}>
          <div className="min-w-0 lg:col-start-2">
            <NoteBody blocks={note.body} />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
