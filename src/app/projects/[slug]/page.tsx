import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BulletList, Paragraphs } from "@/components/shared/inline-text";
import { JsonLd } from "@/components/shared/json-ld";
import { NoteRows, ProjectRows } from "@/components/shared/rows";
import { Section } from "@/components/shared/section";
import { SiteHeader } from "@/components/shared/site-header";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { TextLink } from "@/components/shared/text-link";
import { getNextProjects, getNotesAbout, getParts, getProjectBySlug } from "@/server/content";
import { getProjectMonthShort, projectMonthStart } from "@/lib/project-meta";
import { paragraphPlainText } from "@/lib/paragraph-words";
import { articleMetadata } from "@/lib/article-metadata";
import type { Project } from "@/types/project";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

type BackLink = { label: string; href: string };

const MAX_DESCRIPTION_LENGTH = 155;

const contextText = (project: Project): string => project.context.map(paragraphPlainText).join(" ");

const metaDescription = (project: Project): string => {
  const text = contextText(project);
  if (text.length <= MAX_DESCRIPTION_LENGTH) return text;
  const cut = text.slice(0, MAX_DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
};

const SECTION_LINKS: Record<Project["section"], BackLink> = {
  focus: { label: "Building", href: "/#building" },
  founding: { label: "Founding", href: "/#founding" },
  maintained: { label: "Projects", href: "/#projects" },
  archived: { label: "Archive", href: "/#archive" }
};

const backLink = (project: Project, parent: Project | null): BackLink => {
  if (parent) return { label: parent.title, href: `/projects/${parent.slug}` };
  return SECTION_LINKS[project.section];
};

const ProjectMeta = ({ project, parent }: { project: Project; parent: Project | null }): React.JSX.Element => {
  const archived = project.section === "archived";
  const status = archived ? "archived" : project.status;
  return (
    <p className="mt-2.5 font-mono text-xs text-muted">
      {!archived && project.status ? "Since " : null}
      <time dateTime={project.date}>{getProjectMonthShort(project.date)}</time>
      {status ? ` · ${status}` : null}
      {parent ? ` · part of ${parent.title}` : null}
    </p>
  );
};

export const generateMetadata = async ({ params }: Props): Promise<Metadata> => {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  return articleMetadata({
    title: `${project.title} Case Study`,
    description: metaDescription(project),
    path: `/projects/${project.slug}`,
    imageAlt: `${project.title} case study`
  });
};

export default async function ProjectDetailPage({ params }: Props): Promise<React.JSX.Element> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) notFound();

  const parent = project.parent ? getProjectBySlug(project.parent) : null;
  const back = backLink(project, parent);
  const parts = getParts(project);
  const notes = getNotesAbout(project.slug);
  const next = getNextProjects(project);

  const projectSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: `${project.title} — ${project.subtitle}`,
    description: contextText(project),
    url: `https://juliusgrimm.dev/projects/${project.slug}`,
    image: "https://juliusgrimm.dev/jg_badge.png",
    dateCreated: projectMonthStart(project.date).toISOString(),
    keywords: project.stack.join(", "),
    author: { "@type": "Person", name: "Julius Grimm", url: "https://juliusgrimm.dev" }
  };

  return (
    <>
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} className="enter">
        <JsonLd data={projectSchema} />
        <Section
          label={
            <Link href={back.href} className="hit text-muted">
              {back.label}
            </Link>
          }
          labelAs="p"
          narrow
        >
          <h1 className="text-lg font-medium">{project.title}</h1>
          <p className="mt-0.5 text-muted">{project.subtitle}</p>
          <ProjectMeta project={project} parent={parent} />
        </Section>
        <Section label="Context" narrow>
          <Paragraphs paragraphs={project.context} />
        </Section>
        <Section label="Problem" narrow>
          <Paragraphs paragraphs={project.problem} />
        </Section>
        <Section label="Decisions" narrow>
          <Paragraphs paragraphs={project.decisions} />
        </Section>
        {project.features.length > 0 ? (
          <Section label="What it does" narrow>
            <BulletList items={project.features} />
          </Section>
        ) : null}
        {project.result.length > 0 ? (
          <Section label="Result" narrow>
            <Paragraphs paragraphs={project.result} />
          </Section>
        ) : null}
        {project.hindsight.length > 0 ? (
          <Section label="In hindsight" narrow>
            <Paragraphs paragraphs={project.hindsight} />
          </Section>
        ) : null}
        {parts.length > 0 ? (
          <Section label="Parts" narrow>
            <ProjectRows projects={parts} />
          </Section>
        ) : null}
        {project.stack.length > 0 ? (
          <Section label="Stack" narrow>
            <ul className="flex flex-wrap gap-1.5">
              {project.stack.map((entry) => (
                <li key={entry} className="rounded-md border border-line bg-surface px-[9px] py-[3px] text-chip">
                  {entry}
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {notes.length > 0 ? (
          <Section label="Writing" narrow>
            <NoteRows notes={notes} />
          </Section>
        ) : null}
        {project.links.length > 0 ? (
          <Section label="Links" narrow>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {project.links.map((link) => (
                <li key={link.url}>
                  <TextLink href={link.url}>{link.label}</TextLink>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {next.length > 0 ? (
          <Section label="Next" narrow>
            <ProjectRows projects={next} />
          </Section>
        ) : null}
      </main>
    </>
  );
}
