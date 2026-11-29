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
  className = "text-[16px]",
  children
}: {
  id: string;
  href: string;
  icon?: React.ReactNode;
  className?: string;
  children: string;
}): React.JSX.Element => (
  <h3 id={id} className={`relative m-0 flex gap-2 font-normal leading-[1.4] md:block ${className}`}>
    {icon ? <span className="flex h-[1lh] shrink-0 items-center md:absolute md:top-0 md:-left-[26px]">{icon}</span> : null}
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
    <ProjectEntry project={lead} withIcon titleClassName="text-[18px]" />
    {related.map((project) => (
      <ProjectEntry key={project.slug} project={project} withIcon className="ml-[26px]" />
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
          <div className="flex max-w-[32rem] flex-col gap-14 md:gap-16">
            {lead ? <FocusSection lead={lead} related={related} /> : null}
            {notes.length > 0 ? <NotesSection notes={notes} /> : null}
            {maintained.length > 0 ? <ProjectsSection projects={maintained} /> : null}
            {earlier.length > 0 ? <EarlierLine items={earlier} /> : null}
          </div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
};
