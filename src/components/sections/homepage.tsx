import Link from "next/link";
import { ContactText, Intro } from "@/components/sections/about-text";
import { NoteRows, ProjectRow, ProjectRows, RowList } from "@/components/shared/rows";
import { Section } from "@/components/shared/section";
import { SiteHeader } from "@/components/shared/site-header";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { getHomepageSections } from "@/server/content";
import type { Project } from "@/types/project";

const HOMEPAGE_NOTE_COUNT = 3;

const ProjectBlock = ({ project }: { project: Project }): React.JSX.Element => (
  <li className="row py-[13px]">
    <Link href={`/projects/${project.slug}`} className="block-link stretched-link text-lg font-medium">
      <span className="block-title hit">{project.title}</span>
    </Link>
    <p className="mt-1.5 max-w-140 text-soft">{project.description ?? project.subtitle}</p>
    {project.status ? <p className="mt-1.5 text-sm leading-7 text-muted">Currently {project.status}.</p> : null}
    {project.role ? <p className="mt-1.5 text-sm leading-7 text-muted">{project.role}</p> : null}
  </li>
);

export const Homepage = (): React.JSX.Element => {
  const { lead, related, founding, notes, maintained, archived } = getHomepageSections();

  return (
    <>
      <SiteHeader home className="pb-0" />
      <main id={MAIN_CONTENT_ID} className="enter">
        <Section className="pt-9 pb-16">
          <Intro />
        </Section>
        {lead ? (
          <Section id="building" label="Building">
            <RowList>
              <ProjectBlock project={lead} />
              {related.map((project) => (
                <ProjectRow key={project.slug} project={project} />
              ))}
            </RowList>
          </Section>
        ) : null}
        {founding.length > 0 ? (
          <Section id="founding" label="Founding">
            <RowList>
              {founding.map((project) => (
                <ProjectBlock key={project.slug} project={project} />
              ))}
            </RowList>
          </Section>
        ) : null}
        {notes.length > 0 ? (
          <Section id="writing" label="Writing">
            <NoteRows notes={notes.slice(0, HOMEPAGE_NOTE_COUNT)} />
            <p className="mt-3.5 text-sm leading-7">
              <Link href="/notes" className="hit text-muted">
                All writing
              </Link>
            </p>
          </Section>
        ) : null}
        {maintained.length > 0 ? (
          <Section id="projects" label="Projects">
            <ProjectRows projects={maintained} />
          </Section>
        ) : null}
        {archived.length > 0 ? (
          <Section id="archive" label="Archive">
            <ProjectRows projects={archived} />
          </Section>
        ) : null}
        <Section id="contact" label="Contact">
          <ContactText />
        </Section>
      </main>
    </>
  );
};
