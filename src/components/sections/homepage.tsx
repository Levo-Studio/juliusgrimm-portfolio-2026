import Link from "next/link";
import { Fragment } from "react";
import { ProjectIcon } from "@/components/shared/project-icon";
import { SaveScrollLink } from "@/components/shared/save-scroll-link";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { ScrollToHash } from "@/components/sections/scroll-to-hash";
import { AboutText } from "@/components/sections/about-text";
import { CONTAINER_CLASS } from "@/components/shared/layout";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { getHomepageSections } from "@/server/content";
import { getFaviconUrl } from "@/server/favicons";
import { getNoteDateShort, getProjectMonthShort } from "@/lib/project-meta";
import { getProjectSiteUrl } from "@/lib/project-icon";
import { PROFILE_LINKS, type ProfileLink } from "@/lib/profile-links";
import type { EarlierItem, Note, Project } from "@/types/project";

const LABEL_CLASS = "m-0 font-mono text-[13px] font-medium uppercase leading-[1.5] tracking-[0.14em] text-fg-muted";
const INLINE_LINK_CLASS =
  "text-accent underline decoration-accent/40 decoration-1 underline-offset-[3px] transition-colors hover:decoration-accent";

const opensInNewTab = (href: string): boolean => href.startsWith("http");

const ProfileIconLink = ({ link }: { link: ProfileLink }): React.JSX.Element => {
  const external = opensInNewTab(link.href);
  const paint =
    link.icon.style === "fill"
      ? { fill: "currentColor" }
      : { fill: "none", stroke: "currentColor", strokeWidth: 1.75, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

  return (
    <Link
      href={link.href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      className="grid size-9 place-items-center rounded-[6px] text-fg-muted transition-colors hover:bg-tint hover:text-fg"
    >
      <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden {...paint}>
        {link.icon.paths.map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
      <span className="sr-only">{link.label}</span>
      {external ? <NewTabHint /> : null}
    </Link>
  );
};

const Intro = (): React.JSX.Element => (
  <div className="pb-12">
    <div className="flex flex-col">
      <h1 className="m-0 text-[32px] font-light leading-[1.15] tracking-[-0.022em]">
        Julius Grimm
      </h1>
      <p className="m-0 mt-2.5 font-mono text-[14px] leading-none">
        <Link href="https://levo-studio.com" target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
          @levo-studio
          <NewTabHint />
        </Link>
      </p>
      <ul className="m-0 mt-5 -ml-2 flex list-none flex-wrap gap-0.5 p-0">
        {PROFILE_LINKS.map((link) => (
          <li key={link.label}>
            <ProfileIconLink link={link} />
          </li>
        ))}
      </ul>
    </div>

    <aside aria-label="About Julius" className="mt-6 max-w-[600px]">
      <AboutText>
        {"I'm Julius, a *privacy advocate* who builds software. I care about who can see your data, where it lives and who gets to decide, and I'd rather *build the alternative* than complain about it. I love finding tools that respect their users, and I'm *always down to talk* about them, whether you're switching your email or rethinking a whole stack."}
      </AboutText>
    </aside>
  </div>
);

const META_LINK_CLASS =
  "whitespace-nowrap text-fg-muted decoration-1 underline-offset-[3px] transition-colors hover:text-accent hover:underline focus-visible:text-accent focus-visible:underline";
const TITLE_LINK_CLASS = "text-fg transition-colors hover:text-accent";

const MetaLine = ({ date, dateTime, links }: { date: string; dateTime: string; links: Project["links"] }): React.JSX.Element => (
  <p className="m-0 mt-1.5 font-mono text-[13px] leading-[1.5] text-fg-muted">
    <time dateTime={dateTime}>{date}</time>
    {links.map((link) => (
      <Fragment key={link.url}>
        {" · "}
        <Link href={link.url} target="_blank" rel="noreferrer" className={META_LINK_CLASS}>
          {link.label}
          <NewTabHint />
        </Link>
      </Fragment>
    ))}
  </p>
);

const EntryTitle = ({
  id,
  href,
  icon,
  className = "text-[16px] font-normal",
  children
}: {
  id: string;
  href: string;
  icon?: React.ReactNode;
  className?: string;
  children: string;
}): React.JSX.Element => (
  <h3 id={id} className={`m-0 flex items-center gap-2.5 leading-[1.25] ${className}`}>
    {icon ? <span className="flex shrink-0 items-center">{icon}</span> : null}
    <SaveScrollLink href={href} className={TITLE_LINK_CLASS}>
      {children}
    </SaveScrollLink>
  </h3>
);

const ProjectEntry = ({
  project,
  withIcon = false,
  className = "",
  titleClassName
}: {
  project: Project;
  withIcon?: boolean;
  className?: string;
  titleClassName?: string;
}): React.JSX.Element => (
  <article id={`project-${project.slug}`} aria-labelledby={`project-${project.slug}-title`} className={className}>
    <EntryTitle
      id={`project-${project.slug}-title`}
      href={`/projects/${project.slug}`}
      className={titleClassName}
      icon={withIcon ? <ProjectIcon faviconUrl={getFaviconUrl(getProjectSiteUrl(project.links))} title={project.title} /> : undefined}
    >
      {project.title}
    </EntryTitle>
    <p className="m-0 mt-1 text-[15px] leading-[1.55] text-fg-muted">{project.subtitle}</p>
    <MetaLine date={getProjectMonthShort(project.date)} dateTime={project.date} links={project.links} />
  </article>
);

const Section = ({ id, label, children }: { id: string; label: string; children: React.ReactNode }): React.JSX.Element => (
  <section id={id} aria-labelledby={`${id}-heading`} className="flex scroll-mt-6 flex-col gap-4">
    <h2 id={`${id}-heading`} className={LABEL_CLASS}>
      {label}
    </h2>
    <div className="flex flex-col gap-7">{children}</div>
  </section>
);

const FocusSection = ({ lead, related }: { lead: Project; related: Project[] }): React.JSX.Element => (
  <Section id="focus" label="Focus">
    <ProjectEntry project={lead} withIcon titleClassName="text-[30px] font-light tracking-[-0.022em] md:text-[36px]" />
    {related.map((project) => (
      <ProjectEntry key={project.slug} project={project} withIcon className="ml-7" />
    ))}
  </Section>
);

const NotesSection = ({ notes }: { notes: Note[] }): React.JSX.Element => (
  <Section id="notes" label="Notes">
    {notes.map((note) => (
      <article key={note.slug} id={`note-${note.slug}`} aria-labelledby={`note-${note.slug}-title`}>
        <EntryTitle id={`note-${note.slug}-title`} href={`/notes/${note.slug}`}>
          {note.title}
        </EntryTitle>
        <p className="m-0 mt-1 text-[15px] leading-[1.55] text-fg-muted">{note.summary}</p>
        <MetaLine date={getNoteDateShort(note.date)} dateTime={note.date} links={[]} />
      </article>
    ))}
  </Section>
);

const ProjectsSection = ({ projects }: { projects: Project[] }): React.JSX.Element => (
  <Section id="projects" label="Projects">
    {projects.map((project) => (
      <ProjectEntry key={project.slug} project={project} />
    ))}
  </Section>
);

const EarlierLine = ({ items }: { items: EarlierItem[] }): React.JSX.Element => (
  <p id="earlier" className="m-0 text-[15px] leading-[1.55] text-fg-muted">
    Earlier:{" "}
    {items.map((item, index) => (
      <Fragment key={item.url}>
        {index > 0 ? " · " : null}
        <Link href={item.url} target="_blank" rel="noreferrer" className={TITLE_LINK_CLASS}>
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
    <main id={MAIN_CONTENT_ID} className={`${CONTAINER_CLASS} pt-18 pb-30`}>
      <ScrollToHash />
      <Intro />
      <div className="flex max-w-[32rem] flex-col gap-14 md:gap-16">
        {lead ? <FocusSection lead={lead} related={related} /> : null}
        {notes.length > 0 ? <NotesSection notes={notes} /> : null}
        {maintained.length > 0 ? <ProjectsSection projects={maintained} /> : null}
        {earlier.length > 0 ? <EarlierLine items={earlier} /> : null}
      </div>
    </main>
  );
};
