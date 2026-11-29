import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NoteRows } from "@/components/shared/rows";
import { Section } from "@/components/shared/section";
import { SiteHeader } from "@/components/shared/site-header";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { TextLink } from "@/components/shared/text-link";
import { getNotes } from "@/server/content";
import { getNoteYear } from "@/lib/project-meta";
import type { Note } from "@/types/project";

export const dynamic = "force-dynamic";

const INTRO = "Notes on what I build and the tools I trust.";

export const metadata: Metadata = { title: "Writing", description: INTRO, alternates: { canonical: "/notes" } };

const byYear = (notes: Note[]): [string, Note[]][] => {
  const years = new Map<string, Note[]>();
  for (const note of notes) years.set(getNoteYear(note.date), [...(years.get(getNoteYear(note.date)) ?? []), note]);
  return [...years];
};

export default function NotesPage(): React.JSX.Element {
  const notes = getNotes();
  if (notes.length === 0) notFound();

  return (
    <>
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} className="enter">
        <Section label="Writing" labelAs="p" narrow>
          <h1 className="text-lg font-medium">Writing</h1>
          <p className="mt-0.5 text-muted">{INTRO}</p>
          <p className="mt-2.5 font-mono text-xs">
            <TextLink href="/rss.xml" className="hit text-link text-muted">
              RSS feed
            </TextLink>
          </p>
        </Section>
        {byYear(notes).map(([year, yearNotes]) => (
          <Section key={year} label={year} narrow>
            <NoteRows notes={yearNotes} />
          </Section>
        ))}
      </main>
    </>
  );
}
