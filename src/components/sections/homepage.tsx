import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { ProjectIcon } from "@/components/shared/project-icon";
import { SaveScrollLink } from "@/components/shared/save-scroll-link";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ScrollToHash } from "@/components/sections/scroll-to-hash";
import { AboutText } from "@/components/sections/about-text";
import { SiteFooter } from "@/components/sections/site-footer";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { getEarlierItems, getNotes, getVisibleProjects } from "@/server/content";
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
  <div className="relative px-[22px] pt-5 pb-12 md:px-14 md:pt-7 md:pb-16 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:self-start lg:overflow-y-auto lg:py-20 lg:pr-10">
    <header className="flex flex-col">
      <div className="flex items-center justify-between lg:absolute lg:top-7 lg:right-10 lg:left-14">
        <Link href="/" aria-label="Julius Grimm — home">
          <Image src="/jg_logo.png" alt="" width={22} height={22} className="size-[22px]" preload />
        </Link>
        <ThemeToggle />
      </div>
      <h1 className="m-0 mt-12 text-[32px] font-light leading-[1.15] tracking-[-0.022em] md:mt-16 lg:mt-0 lg:text-[30px]">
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
    </header>

    <aside aria-label="About Julius" className="mt-6 max-w-[600px]">
      <AboutText>
        {"I'm Julius, a *privacy advocate* who builds software. I care about who can see your data, where it lives and who gets to decide, and I'd rather *build the alternative* than complain about it. I love finding tools that respect their users, and I'm *always down to talk* about them, whether you're switching your email or rethinking a whole stack."}
      </AboutText>
    </aside>
  </div>
);

const EntryTitleLink = ({ href, children }: { href: string; children: React.ReactNode }): React.JSX.Element => (
  <SaveScrollLink href={href} className="after:absolute after:inset-0 after:content-['']">
    {children}
  </SaveScrollLink>
);

const ProjectTitle = ({
  project,
  as: Heading,
  className
}: {
  project: Project;
  as: "h2" | "h3";
  className: string;
}): React.JSX.Element => (
  <Heading id={`project-${project.slug}-title`} className={`m-0 flex items-start gap-2.5 font-normal ${className}`}>
    <span className="mt-[0.2em] shrink-0">
      <ProjectIcon faviconUrl={getFaviconUrl(getProjectSiteUrl(project.links))} title={project.title} />
    </span>
    <EntryTitleLink href={`/projects/${project.slug}`}>{project.title}</EntryTitleLink>
  </Heading>
);

const EntryDate = ({ children, dateTime }: { children: string; dateTime: string }): React.JSX.Element => (
  <time dateTime={dateTime} className="font-mono text-[13px] leading-none whitespace-nowrap text-fg-faint">
    {children}
  </time>
);

const ProjectLinks = ({ links, className = "" }: { links: Project["links"]; className?: string }): React.JSX.Element | null =>
  links.length > 0 ? (
    <ul className={`relative m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[14px] ${className}`}>
      {links.map((link) => (
        <li key={link.url}>
          <Link href={link.url} target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
            {link.label}
            <NewTabHint />
          </Link>
        </li>
      ))}
    </ul>
  ) : null;

const RelatedLine = ({ project }: { project: Project }): React.JSX.Element => (
  <article
    id={`project-${project.slug}`}
    aria-labelledby={`project-${project.slug}-title`}
    className="row-link relative flex flex-col gap-1.5 py-3 pr-1 md:pr-3"
  >
    <div className="flex items-start gap-2.5">
      <span className="mt-[0.2em] shrink-0">
        <ProjectIcon faviconUrl={getFaviconUrl(getProjectSiteUrl(project.links))} title={project.title} />
      </span>
      <div className="text-[14px] leading-[1.6] text-fg-muted">
        <h3 id={`project-${project.slug}-title`} className="m-0 mr-2 inline text-[16px] font-normal text-fg">
          <EntryTitleLink href={`/projects/${project.slug}`}>{project.title}</EntryTitleLink>
        </h3>
        <span>{project.subtitle}</span>
      </div>
    </div>
    <ProjectLinks links={project.links} className="pl-7" />
  </article>
);

const NotesList = ({ label, notes }: { label: string; notes: Note[] }): React.JSX.Element => (
  <section id="notes" aria-labelledby="notes-heading" className="flex scroll-mt-6 flex-col pt-4">
    <h3 id="notes-heading" className={`${LABEL_CLASS} pb-1 pl-1 md:pl-3`}>
      {label}
    </h3>
    <ol className="m-0 list-none p-0">
      {notes.map((note) => (
        <li
          key={note.slug}
          id={`note-${note.slug}`}
          className="row-link relative flex flex-col gap-1.5 py-3 pr-1 md:grid md:grid-cols-[112px_minmax(0,1fr)] md:items-baseline md:gap-x-4 md:pr-3"
        >
          <EntryDate dateTime={note.date}>{getNoteDateShort(note.date)}</EntryDate>
          <div className="flex flex-col gap-0.5">
            <h4 className="m-0 text-[16px] font-normal leading-[1.4]">
              <EntryTitleLink href={`/notes/${note.slug}`}>{note.title}</EntryTitleLink>
            </h4>
            <p className="m-0 text-[14px] leading-[1.5] text-fg-muted">{note.summary}</p>
          </div>
        </li>
      ))}
    </ol>
  </section>
);

const FocusBlock = ({ lead, related, notes }: { lead: Project; related: Project[]; notes: Note[] }): React.JSX.Element => (
  <article aria-labelledby={`project-${lead.slug}-title`}>
    <div id={`project-${lead.slug}`} className="row-link relative flex flex-col gap-3 pt-6 pr-1 pb-6 md:pr-3">
      <EntryDate dateTime={lead.date}>{getProjectMonthShort(lead.date)}</EntryDate>
      <div className="flex flex-col gap-1.5">
        <ProjectTitle
          project={lead}
          as="h2"
          className="text-[26px] font-light leading-[1.2] tracking-[-0.02em] md:text-[30px] md:leading-[1.16]"
        />
        <p className="m-0 text-[16px] leading-[1.5] text-fg-muted">{lead.subtitle}</p>
      </div>
      <ProjectLinks links={lead.links} />
    </div>
    {related.length > 0 || notes.length > 0 ? (
      <div className="ml-[13px] flex flex-col border-l border-line-strong md:ml-[21px]">
        {related.map((project) => (
          <RelatedLine key={project.slug} project={project} />
        ))}
        {notes.length > 0 ? <NotesList label={`Building ${lead.title}`} notes={notes} /> : null}
      </div>
    ) : null}
  </article>
);

const ProjectRow = ({ project }: { project: Project }): React.JSX.Element => (
  <article
    id={`project-${project.slug}`}
    aria-labelledby={`project-${project.slug}-title`}
    className="row-link relative grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-1 border-b py-4 pr-1 last:border-b-0 md:pr-3"
  >
    <ProjectTitle project={project} as="h3" className="text-[16px] leading-[1.4]" />
    <EntryDate dateTime={project.date}>{getProjectMonthShort(project.date)}</EntryDate>
    <p className="col-span-2 m-0 pl-7 text-[14px] leading-[1.5] text-fg-muted">{project.subtitle}</p>
    <ProjectLinks links={project.links} className="col-span-2 pt-1 pl-7" />
  </article>
);

const ProjectList = ({ projects }: { projects: Project[] }): React.JSX.Element => (
  <section id="projects" aria-labelledby="projects-heading" className="flex scroll-mt-6 flex-col">
    <h2 id="projects-heading" className={`${LABEL_CLASS} pb-2 pl-1 md:pl-3`}>
      Projects
    </h2>
    {projects.map((project) => (
      <ProjectRow key={project.slug} project={project} />
    ))}
  </section>
);

const EarlierLine = ({ items }: { items: EarlierItem[] }): React.JSX.Element => (
  <p id="earlier" className="m-0 pl-1 text-[14px] leading-[1.5] text-fg-muted md:pl-3">
    Earlier:{" "}
    {items.map((item, index) => (
      <Fragment key={item.url}>
        {index > 0 ? " · " : null}
        <Link href={item.url} target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
          {item.name}
          <span className="sr-only"> on GitHub</span>
          <NewTabHint />
        </Link>
      </Fragment>
    ))}
  </p>
);

export const Homepage = (): React.JSX.Element => {
  const projects = getVisibleProjects();
  const focus = projects.filter((project) => project.section === "focus");
  const lead = focus.find((project) => project.lead);
  const related = focus.filter((project) => !project.lead);
  const maintained = projects.filter((project) => project.section === "maintained");
  const notes = getNotes();
  const earlier = getEarlierItems();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <ScrollToHash />
      <div className="lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Intro />
        <main id={MAIN_CONTENT_ID} className="px-[22px] pb-12 md:px-14 md:pb-16 lg:pt-[68px] lg:pl-0">
          <div className="flex max-w-[720px] flex-col gap-10 md:gap-12">
            {lead ? <FocusBlock lead={lead} related={related} notes={notes} /> : null}
            {maintained.length > 0 ? <ProjectList projects={maintained} /> : null}
            {earlier.length > 0 ? <EarlierLine items={earlier} /> : null}
          </div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
};
