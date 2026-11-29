import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/shared/json-ld";
import { NoteBody } from "@/components/shared/note-body";
import { NoteMeta, NoteRows } from "@/components/shared/rows";
import { Section } from "@/components/shared/section";
import { SiteHeader } from "@/components/shared/site-header";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { getNoteBySlug, getNotes } from "@/server/content";
import { articleMetadata } from "@/lib/article-metadata";
import { readingMinutes } from "@/lib/reading-time";
import type { Note } from "@/types/project";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const notePath = (note: Note): string => `/notes/${note.slug}`;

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

  const moreNotes = getNotes().filter((other) => other.slug !== note.slug);

  const noteSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: note.title,
    description: note.summary,
    datePublished: note.date,
    keywords: note.tags.join(", "),
    url: `https://juliusgrimm.dev${notePath(note)}`,
    mainEntityOfPage: `https://juliusgrimm.dev${notePath(note)}`,
    image: "https://juliusgrimm.dev/jg_badge.png",
    author: { "@type": "Person", name: "Julius Grimm", url: "https://juliusgrimm.dev" }
  };

  return (
    <>
      <SiteHeader className="pb-12" />
      <main id={MAIN_CONTENT_ID} className="enter">
        <JsonLd data={noteSchema} />
        <Section
          label={
            <Link href="/notes" className="hit text-muted">
              Writing
            </Link>
          }
          labelAs="p"
          bodyAs="article"
          narrow
        >
          <h1 className="text-lg font-medium">{note.title}</h1>
          <p className="mt-1.5 font-mono text-xs text-muted">
            <NoteMeta note={note} /> · {readingMinutes(note.body)} min read
          </p>
          <NoteBody blocks={note.body} />
        </Section>
        {moreNotes.length > 0 ? (
          <Section label="More writing">
            <NoteRows notes={moreNotes} />
          </Section>
        ) : null}
      </main>
    </>
  );
}
