import Image from "next/image";
import Link from "next/link";
import { ProjectIcon } from "@/components/shared/project-icon";
import { SaveScrollLink } from "@/components/shared/save-scroll-link";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { HighlightedParagraph } from "@/components/shared/highlighted-paragraph";
import { ScrollToHash } from "@/components/sections/scroll-to-hash";
import { AboutText } from "@/components/sections/about-text";
import { SiteFooter } from "@/components/sections/site-footer";
import { contactItems, levoStudioContactItems, type ContactItem } from "@/lib/content";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { getEarlierItems, getNotes, getStackGroups, getVisibleProjects } from "@/server/content";
import { getFaviconUrl } from "@/server/favicons";
import { getNoteDateShort, getProjectMonthShort } from "@/lib/project-meta";
import { getProjectSiteUrl } from "@/lib/project-icon";
import type { EarlierItem, Note, Project } from "@/types/project";

const LABEL_CLASS = "m-0 font-mono text-[12px] font-medium uppercase leading-[1.5] tracking-[0.14em] text-fg-muted";
const INLINE_LINK_CLASS =
  "text-accent underline decoration-accent/40 decoration-1 underline-offset-[3px] transition-colors hover:decoration-accent";

const opensInNewTab = (href: string): boolean => href.startsWith("http");

const Tags = ({ labels }: { labels: string[] }): React.JSX.Element => (
  <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
    {labels.map((label) => (
      <li key={label} className="rounded-[5px] border border-line-strong px-2 py-[5px] text-[12px] leading-none text-fg-body">
        {label}
      </li>
    ))}
  </ul>
);

const IntroSection = ({
  id,
  label,
  children
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}): React.JSX.Element => (
  <section id={id} aria-labelledby={`${id}-heading`} className="flex scroll-mt-6 flex-col gap-3">
    <h2 id={`${id}-heading`} className={LABEL_CLASS}>
      {label}
    </h2>
    {children}
  </section>
);

const ContactList = ({ items }: { items: ContactItem[] }): React.JSX.Element => (
  <ul className="m-0 flex list-none flex-col p-0">
    {items.map((item) => (
      <li key={item.href}>
        <Link
          href={item.href}
          target={opensInNewTab(item.href) ? "_blank" : undefined}
          rel={opensInNewTab(item.href) ? "noreferrer" : undefined}
          className="group grid grid-cols-[88px_minmax(0,1fr)] items-baseline gap-3 py-[5px]"
        >
          <span className="font-mono text-[12px] text-fg-muted">{item.title}</span>
          <span className="text-[14px] [overflow-wrap:anywhere] text-fg underline decoration-transparent decoration-1 underline-offset-[3px] transition-colors group-hover:decoration-accent">
            {item.value}
          </span>
          {opensInNewTab(item.href) ? <NewTabHint /> : null}
        </Link>
      </li>
    ))}
  </ul>
);

const Intro = (): React.JSX.Element => {
  const stackGroups = getStackGroups().filter((group) => group.tags.length > 0);

  return (
    <div className="px-[22px] pt-5 pb-12 md:px-14 md:pt-7 md:pb-16 lg:sticky lg:bottom-0 lg:min-h-dvh lg:self-end lg:pr-10 lg:pb-12">
      <header className="flex flex-col">
        <div className="flex items-center justify-between">
          <Link href="/" aria-label="Julius Grimm — home">
            <Image src="/jg_logo.png" alt="" width={22} height={22} className="size-[22px]" preload />
          </Link>
          <ThemeToggle />
        </div>
        <p className="m-0 mt-12 text-[12px] font-medium leading-none text-accent md:mt-16 lg:mt-14">@JustThatRandomCoder</p>
        <h1 className="m-0 mt-4 max-w-[16ch] text-[32px] font-light leading-[1.14] tracking-[-0.022em] md:text-[40px] lg:text-[30px] lg:leading-[1.16]">
          Julius Grimm
        </h1>
        <p className="m-0 mt-4 text-[13px] leading-none text-fg-muted">
          <Link href="https://levo-studio.com" target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
            @levo-studio
            <NewTabHint />
          </Link>
        </p>
      </header>

      <aside aria-label="About Julius" className="mt-10 flex max-w-[600px] flex-col gap-9">
        <IntroSection id="about" label="About">
          <AboutText>
            {"I'm Julius, a *privacy advocate* who builds software. I care about who can see your data, where it lives and who gets to decide, and I'd rather *build the alternative* than complain about it. I love finding tools that respect their users, and I'm *always down to talk* about them, whether you're switching your email or rethinking a whole stack."}
          </AboutText>
        </IntroSection>

        <IntroSection id="contact" label="Contact">
          <p className="m-0 text-[13px] leading-[1.5] text-fg-muted">One more side project won&apos;t hurt.</p>
          <ContactList items={contactItems} />
        </IntroSection>

        <IntroSection id="levo-studio" label="Levo Studio">
          <p className="m-0 text-[13px] leading-[1.5] text-fg-muted">Where the side projects get a business card.</p>
          <ContactList items={levoStudioContactItems} />
        </IntroSection>

        <IntroSection id="stack" label="Stack">
          <div className="flex flex-col gap-4">
            {stackGroups.map((group) => (
              <div key={group.caption} className="flex flex-col gap-2">
                <p className="m-0 text-[13px] leading-[1.4] text-fg-muted">{group.caption}</p>
                <Tags labels={group.tags} />
              </div>
            ))}
          </div>
        </IntroSection>
      </aside>
    </div>
  );
};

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
  as: "h3" | "h4";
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
  <time dateTime={dateTime} className="font-mono text-[12px] leading-none text-fg-faint">
    {children}
  </time>
);

const ProjectLinks = ({ links }: { links: Project["links"] }): React.JSX.Element | null =>
  links.length > 0 ? (
    <ul className="relative m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px]">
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

const CompactProjectEntry = ({
  project,
  headingAs,
  className
}: {
  project: Project;
  headingAs: "h3" | "h4";
  className: string;
}): React.JSX.Element => (
  <article
    id={`project-${project.slug}`}
    aria-labelledby={`project-${project.slug}-title`}
    className={`row-link relative flex flex-col gap-2.5 ${className}`}
  >
    <EntryDate dateTime={project.date}>{getProjectMonthShort(project.date)}</EntryDate>
    <div className="flex flex-col gap-1">
      <ProjectTitle project={project} as={headingAs} className="text-[18px] leading-[1.3] tracking-[-0.005em]" />
      <p className="m-0 text-[16px] leading-[1.5] text-fg-muted">{project.subtitle}</p>
    </div>
    {project.stack.length > 0 ? <Tags labels={project.stack} /> : null}
    <ProjectLinks links={project.links} />
  </article>
);

const FocusBlock = ({ lead, related }: { lead: Project; related: Project[] }): React.JSX.Element => {
  const [firstContextParagraph] = lead.context;

  return (
    <article aria-labelledby={`project-${lead.slug}-title`}>
      <div id={`project-${lead.slug}`} className="row-link relative flex flex-col gap-3.5 px-1 pt-8 pb-7 md:px-3 md:pt-10">
        <EntryDate dateTime={lead.date}>{getProjectMonthShort(lead.date)}</EntryDate>
        <div className="flex flex-col gap-2">
          <ProjectTitle
            project={lead}
            as="h3"
            className="text-[26px] font-light leading-[1.2] tracking-[-0.02em] md:text-[30px] md:leading-[1.16]"
          />
          <p className="m-0 text-[16px] leading-[1.5] text-fg-muted md:text-[17px]">{lead.subtitle}</p>
        </div>
        {firstContextParagraph ? (
          <HighlightedParagraph
            paragraph={firstContextParagraph}
            className="relative m-0 max-w-[68ch] text-[16px] leading-[1.68] text-fg-body text-pretty"
          />
        ) : null}
        {lead.stack.length > 0 ? <Tags labels={lead.stack} /> : null}
        <ProjectLinks links={lead.links} />
      </div>
      {related.length > 0 ? (
        <div className="ml-[13px] flex flex-col border-l border-line-strong md:ml-[21px]">
          {related.map((project) => (
            <CompactProjectEntry key={project.slug} project={project} headingAs="h4" className="py-5 pr-1 pl-5 md:pr-3 md:pl-6" />
          ))}
        </div>
      ) : null}
    </article>
  );
};

const MainSection = ({
  id,
  label,
  caption,
  children
}: {
  id: string;
  label: string;
  caption: string;
  children: React.ReactNode;
}): React.JSX.Element => (
  <section id={id} aria-labelledby={`${id}-heading`} className="scroll-mt-6">
    <div className="flex flex-col gap-2 border-b border-line pb-5">
      <h2 id={`${id}-heading`} className={LABEL_CLASS}>
        {label}
      </h2>
      <p className="m-0 text-[13px] leading-[1.5] text-fg-muted">{caption}</p>
    </div>
    {children}
  </section>
);

const NotesList = ({ notes }: { notes: Note[] }): React.JSX.Element => (
  <ol className="m-0 list-none p-0">
    {notes.map((note) => (
      <li
        key={note.slug}
        id={`note-${note.slug}`}
        className="row-link relative flex flex-col gap-2 border-b border-line px-1 py-5 last:border-b-0 md:grid md:grid-cols-[104px_minmax(0,1fr)] md:gap-x-6 md:px-3"
      >
        <span className="md:pt-[6px]">
          <EntryDate dateTime={note.date}>{getNoteDateShort(note.date)}</EntryDate>
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="m-0 text-[18px] font-normal leading-[1.35] tracking-[-0.005em]">
            <EntryTitleLink href={`/notes/${note.slug}`}>{note.title}</EntryTitleLink>
          </h3>
          <p className="m-0 text-[16px] leading-[1.5] text-fg-muted">{note.summary}</p>
        </div>
      </li>
    ))}
  </ol>
);

const EarlierList = ({ items }: { items: EarlierItem[] }): React.JSX.Element => (
  <ul className="m-0 list-none p-0">
    {items.map((item) => (
      <li
        key={item.url}
        className="flex flex-col gap-1 border-b border-line px-1 py-4 last:border-b-0 sm:grid sm:grid-cols-[104px_minmax(0,1fr)_auto] sm:items-baseline sm:gap-x-6 md:px-3"
      >
        <span className="text-[16px] leading-[1.4] text-fg">{item.name}</span>
        <span className="text-[14px] leading-[1.5] text-fg-muted">{item.description}</span>
        <Link href={item.url} target="_blank" rel="noreferrer" className={`text-[13px] ${INLINE_LINK_CLASS}`}>
          GitHub
          <span className="sr-only">{`: ${item.name}`}</span>
          <NewTabHint />
        </Link>
      </li>
    ))}
  </ul>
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
        <main id={MAIN_CONTENT_ID} className="px-[22px] pb-12 md:px-14 md:pb-16 lg:pt-7 lg:pl-0">
          <div className="flex max-w-[760px] flex-col gap-12 md:gap-14 lg:pt-[3px]">
            {lead ? (
              <MainSection id="focus" label="Focus" caption="Where most of my time goes right now.">
                <FocusBlock lead={lead} related={related} />
              </MainSection>
            ) : null}
            {notes.length > 0 ? (
              <MainSection id="notes" label="Notes" caption="Short notes from building.">
                <NotesList notes={notes} />
              </MainSection>
            ) : null}
            {maintained.length > 0 ? (
              <MainSection id="maintained" label="Maintained" caption="A collection of overengineered ideas, still looked after.">
                {maintained.map((project) => (
                  <CompactProjectEntry
                    key={project.slug}
                    project={project}
                    headingAs="h3"
                    className="border-b border-line px-1 py-6 last:border-b-0 md:px-3"
                  />
                ))}
              </MainSection>
            ) : null}
            {earlier.length > 0 ? (
              <MainSection id="earlier" label="Earlier" caption="Small apps from before.">
                <EarlierList items={earlier} />
              </MainSection>
            ) : null}
          </div>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
};
