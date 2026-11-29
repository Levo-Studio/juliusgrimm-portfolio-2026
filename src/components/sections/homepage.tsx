import Link from "next/link";
import { ProjectIcon } from "@/components/shared/project-icon";
import { SaveScrollLink } from "@/components/shared/save-scroll-link";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { IconLink } from "@/components/shared/icon-link";
import { ScrollToHash } from "@/components/sections/scroll-to-hash";
import { AboutText } from "@/components/sections/about-text";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { CONTAINER_CLASS, LABEL_CLASS, ROW_CLASS, ROW_CONTENT_CLASS, ROW_LABEL_CLASS } from "@/components/shared/layout";
import { getHomepageSections } from "@/server/content";
import { getFaviconUrl } from "@/server/favicons";
import { getNoteDateShort, getProjectMonthShort } from "@/lib/project-meta";
import { getProjectSiteUrl } from "@/lib/project-icon";
import { readTime } from "@/lib/read-time";
import { PROFILE_LINKS } from "@/lib/profile-links";
import { cn } from "@/lib/utils";
import type { Note, Project } from "@/types/project";

const META_CLASS = "font-mono text-meta text-fg-faint";
const ENTRY_LABEL_CLASS = "md:pt-6";

const Intro = (): React.JSX.Element => (
  <section id="about" aria-labelledby="name" className="flex scroll-mt-6 flex-col gap-3">
    <h1 id="name" className="m-0 text-display">
      Julius Grimm
    </h1>
    <div className="flex flex-wrap items-center gap-x-5">
      <Link href="https://levo-studio.com" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-mono text-meta text-accent">
        @levo-studio
        <NewTabHint />
      </Link>
      <ul className="m-0 flex list-none flex-wrap p-0">
        {PROFILE_LINKS.map((link) => (
          <li key={link.label}>
            <IconLink href={link.href} label={link.label} icon={link.icon} />
          </li>
        ))}
      </ul>
    </div>
    <AboutText>
      {"I'm Julius, a *privacy advocate* who builds software. I care about who can see your data, where it lives and who gets to decide, and I'd rather *build the alternative* than complain about it. I love finding tools that respect their users, and I'm *always down to talk* about them, whether you're switching your email or rethinking a whole stack."}
    </AboutText>
  </section>
);

const Section = ({
  id,
  label,
  labelClassName,
  className,
  children
}: {
  id: string;
  label: string;
  labelClassName: string;
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element => (
  <section id={id} aria-labelledby={`${id}-heading`} className={cn(ROW_CLASS, "scroll-mt-6 gap-y-1")}>
    <h2 id={`${id}-heading`} className={cn(LABEL_CLASS, ROW_LABEL_CLASS, labelClassName)}>
      {label}
    </h2>
    <div className={cn(ROW_CONTENT_CLASS, "flex flex-col", className)}>{children}</div>
  </section>
);

const ProjectEntry = ({ project, first }: { project: Project; first: boolean }): React.JSX.Element => (
  <article
    id={`project-${project.slug}`}
    aria-labelledby={`project-${project.slug}-title`}
    className={cn(
      "row-link relative grid grid-cols-[16px_minmax(0,1fr)] gap-x-2 gap-y-1 py-4 pr-1 md:grid-cols-[16px_minmax(0,1fr)_auto] md:items-baseline md:py-5 md:pr-3",
      !first && "border-t"
    )}
  >
    <span aria-hidden className="row-start-2 flex h-[1lh] items-center self-start text-entry md:row-start-1">
      {project.section === "focus" ? (
        <ProjectIcon faviconUrl={getFaviconUrl(getProjectSiteUrl(project.links))} title={project.title} size={16} />
      ) : null}
    </span>
    <h3 id={`project-${project.slug}-title`} className="row-start-2 m-0 text-entry md:row-start-1">
      <SaveScrollLink href={`/projects/${project.slug}`} className="after:absolute after:inset-0 hover:no-underline">
        {project.title}
      </SaveScrollLink>
    </h3>
    <time dateTime={project.date} className={cn(META_CLASS, "col-start-2 row-start-1 whitespace-nowrap md:col-start-3")}>
      {getProjectMonthShort(project.date)}
    </time>
    <p className="col-start-2 m-0 text-sub text-fg-muted md:col-end-4">{project.subtitle}</p>
  </article>
);

const NoteEntry = ({ note }: { note: Note }): React.JSX.Element => (
  <article id={`note-${note.slug}`} aria-labelledby={`note-${note.slug}-title`} className="flex flex-col gap-2">
    <p className={cn(META_CLASS, "m-0")}>
      <time dateTime={note.date}>{getNoteDateShort(note.date)}</time> · {readTime(note.body)}
      {note.draft ? <span className="text-accent"> · Draft</span> : null}
    </p>
    <h3 id={`note-${note.slug}-title`} className="m-0 text-heading">
      <SaveScrollLink href={`/notes/${note.slug}`} className="-my-2 inline-flex min-h-11 items-center py-2">
        {note.title}
      </SaveScrollLink>
    </h3>
    <p className="m-0 max-w-[720px] text-sub text-fg-muted">{note.summary}</p>
    <SaveScrollLink href={`/notes/${note.slug}`} className="inline-flex min-h-11 items-center self-start text-nav text-accent">
      Read the note<span aria-hidden> →</span>
      <span className="sr-only">: {note.title}</span>
    </SaveScrollLink>
  </article>
);

export const Homepage = (): React.JSX.Element => {
  const { lead, related, notes, maintained } = getHomepageSections();

  return (
    <main id={MAIN_CONTENT_ID} className={cn(CONTAINER_CLASS, "flex flex-col gap-12 pt-8 pb-16 md:gap-20 md:pt-16 md:pb-24")}>
      <ScrollToHash />
      <Intro />
      {lead ? (
        <Section id="focus" label="Focus" labelClassName={ENTRY_LABEL_CLASS}>
          {[lead, ...related].map((project, index) => (
            <ProjectEntry key={project.slug} project={project} first={index === 0} />
          ))}
        </Section>
      ) : null}
      {notes.length > 0 ? (
        <Section id="notes" label="Notes" labelClassName="md:pt-1" className="gap-12">
          {notes.map((note) => (
            <NoteEntry key={note.slug} note={note} />
          ))}
        </Section>
      ) : null}
      {maintained.length > 0 ? (
        <Section id="projects" label="Projects" labelClassName={ENTRY_LABEL_CLASS}>
          {maintained.map((project, index) => (
            <ProjectEntry key={project.slug} project={project} first={index === 0} />
          ))}
        </Section>
      ) : null}
    </main>
  );
};
