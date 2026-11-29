import Link from "next/link";
import { Fragment } from "react";
import { ProjectIcon } from "@/components/shared/project-icon";
import { SaveScrollLink } from "@/components/shared/save-scroll-link";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { IconLink, ProjectLinks } from "@/components/shared/icon-link";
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
import type { EarlierItem, Note, Project } from "@/types/project";

const META_CLASS = "font-mono text-meta text-fg-faint";

const Intro = (): React.JSX.Element => (
  <section aria-labelledby="name" className="flex flex-col gap-[22px]">
    <h1 id="name" className="m-0 text-display">
      Julius Grimm
    </h1>
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      <Link href="https://levo-studio.com" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-mono text-meta text-accent">
        @levo-studio
        <NewTabHint />
      </Link>
      <ul className="m-0 flex list-none flex-wrap gap-0.5 p-0">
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
  <section id={id} aria-labelledby={`${id}-heading`} className={cn(ROW_CLASS, "scroll-mt-6 gap-y-5")}>
    <h2 id={`${id}-heading`} className={cn(LABEL_CLASS, ROW_LABEL_CLASS, labelClassName)}>
      {label}
    </h2>
    <div className={cn(ROW_CONTENT_CLASS, "flex flex-col", className)}>{children}</div>
  </section>
);

const ProjectDate = ({ project }: { project: Project }): React.JSX.Element => (
  <time dateTime={project.date} className={cn(META_CLASS, "whitespace-nowrap")}>
    {getProjectMonthShort(project.date)}
  </time>
);

const FocusEntry = ({ project, lead }: { project: Project; lead: boolean }): React.JSX.Element => (
  <article
    id={`project-${project.slug}`}
    aria-labelledby={`project-${project.slug}-title`}
    className={cn("flex flex-col", lead ? "gap-2.5" : "ml-[clamp(20px,4vw,44px)] gap-2")}
  >
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3
        id={`project-${project.slug}-title`}
        className={cn("m-0 flex items-center", lead ? "gap-3.5 text-feature" : "gap-3 text-entry")}
      >
        <ProjectIcon faviconUrl={getFaviconUrl(getProjectSiteUrl(project.links))} title={project.title} size={lead ? 30 : 22} />
        <SaveScrollLink href={`/projects/${project.slug}`}>{project.title}</SaveScrollLink>
      </h3>
      <ProjectDate project={project} />
    </div>
    <p className="m-0 text-sub text-fg-muted">{project.subtitle}</p>
    <ProjectLinks links={project.links} />
  </article>
);

const NoteEntry = ({ note }: { note: Note }): React.JSX.Element => (
  <article id={`note-${note.slug}`} aria-labelledby={`note-${note.slug}-title`} className="flex flex-col gap-3">
    <p className={cn(META_CLASS, "m-0")}>
      <time dateTime={note.date}>{getNoteDateShort(note.date)}</time> · {readTime(note.body)}
    </p>
    <h3 id={`note-${note.slug}-title`} className="m-0 text-heading leading-[1.25] tracking-[-0.016em]">
      <SaveScrollLink href={`/notes/${note.slug}`}>{note.title}</SaveScrollLink>
    </h3>
    <p className="m-0 max-w-[720px] text-sub leading-[1.6] text-fg-muted">{note.summary}</p>
    <SaveScrollLink href={`/notes/${note.slug}`} className="mt-1 self-start py-2.5 text-nav text-accent">
      Read the note<span aria-hidden> →</span>
      <span className="sr-only">: {note.title}</span>
    </SaveScrollLink>
  </article>
);

const ProjectEntry = ({ project, first }: { project: Project; first: boolean }): React.JSX.Element => (
  <article
    id={`project-${project.slug}`}
    aria-labelledby={`project-${project.slug}-title`}
    className={cn("flex flex-col gap-1.5 pb-6", !first && "border-t border-line pt-6")}
  >
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h3 id={`project-${project.slug}-title`} className="m-0 text-entry">
        <SaveScrollLink href={`/projects/${project.slug}`}>{project.title}</SaveScrollLink>
      </h3>
      <ProjectDate project={project} />
    </div>
    <p className="m-0 text-sub text-fg-muted">{project.subtitle}</p>
  </article>
);

const EarlierLine = ({ items }: { items: EarlierItem[] }): React.JSX.Element => (
  <p id="earlier" className="m-0 border-t border-line pt-6 text-sub text-fg-muted">
    Earlier:{" "}
    {items.map((item, index) => (
      <Fragment key={item.url}>
        {index > 0 ? " · " : null}
        <Link
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="text-fg-body underline decoration-fg-faint/50 decoration-1 underline-offset-4 hover:decoration-fg-body"
        >
          {item.name}
          <span className="sr-only"> on GitHub</span>
          <NewTabHint />
        </Link>
      </Fragment>
    ))}
  </p>
);

export const Homepage = (): React.JSX.Element => {
  const { lead, related, notes, maintained, earlier } = getHomepageSections();

  return (
    <main id={MAIN_CONTENT_ID} className={cn(CONTAINER_CLASS, "flex flex-col gap-28 pt-18 pb-30")}>
      <ScrollToHash />
      <Intro />
      {lead ? (
        <Section id="focus" label="Focus" labelClassName="pt-3.5" className="gap-8">
          <FocusEntry project={lead} lead />
          {related.map((project) => (
            <FocusEntry key={project.slug} project={project} lead={false} />
          ))}
        </Section>
      ) : null}
      {notes.length > 0 ? (
        <Section id="notes" label="Notes" labelClassName="pt-2" className="gap-12">
          {notes.map((note) => (
            <NoteEntry key={note.slug} note={note} />
          ))}
        </Section>
      ) : null}
      {maintained.length > 0 ? (
        <Section id="projects" label="Projects" labelClassName="pt-1.5">
          {maintained.map((project, index) => (
            <ProjectEntry key={project.slug} project={project} first={index === 0} />
          ))}
          {earlier.length > 0 ? <EarlierLine items={earlier} /> : null}
        </Section>
      ) : null}
    </main>
  );
};
