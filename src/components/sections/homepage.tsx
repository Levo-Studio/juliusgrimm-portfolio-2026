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
import { getStackGroups, getVisibleProjects } from "@/server/content";
import { getFaviconUrl } from "@/server/favicons";
import { getProjectMonthShort } from "@/lib/project-meta";
import { getProjectSiteUrl } from "@/lib/project-icon";
import type { Project } from "@/types/project";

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
          Founder by accident. <span className="text-fg-muted">Engineer by design.</span>
        </h1>
        <p className="m-0 mt-4 text-[13px] leading-none text-fg-muted">
          Julius Grimm ·{" "}
          <Link href="https://levo-studio.com" target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
            @levo-studio
            <NewTabHint />
          </Link>
        </p>
      </header>

      <aside aria-label="About Julius" className="mt-10 flex max-w-[600px] flex-col gap-9">
        <IntroSection id="about" label="About">
          <div className="[&>p]:max-w-none [&>p]:text-[16px] [&>p]:leading-[1.65]">
            <AboutText>
              {"I'm Julius, a *privacy advocate* who builds software. I care about who can see your data, where it lives and who gets to decide, and I'd rather *build the alternative* than complain about it. I love finding tools that respect their users, and I'm *always down to talk* about them, whether you're switching your email or rethinking a whole stack."}
            </AboutText>
          </div>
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

const ProjectEntry = ({ project }: { project: Project }): React.JSX.Element => {
  const favicon = getFaviconUrl(getProjectSiteUrl(project.links));
  const [firstContextParagraph] = project.context;

  return (
    <article
      id={`project-${project.slug}`}
      aria-labelledby={`project-${project.slug}-title`}
      className="row-link relative flex flex-col gap-3 border-b border-line last:border-b-0 px-1 py-7 md:px-3 md:py-8"
    >
      <p className="m-0 font-mono text-[12px] leading-none text-fg-faint">{getProjectMonthShort(project.date)}</p>
      <div className="flex flex-col gap-1.5">
        <h3 id={`project-${project.slug}-title`} className="m-0 flex items-start gap-2.5 text-[20px] font-normal leading-[1.3] tracking-[-0.01em]">
          <span className="mt-1 shrink-0">
            <ProjectIcon faviconUrl={favicon} title={project.title} />
          </span>
          <SaveScrollLink
            href={`/projects/${project.slug}`}
            className="after:absolute after:inset-0 after:content-['']"
          >
            {project.title}
          </SaveScrollLink>
        </h3>
        <p className="m-0 text-[16px] leading-[1.5] text-fg-muted">{project.subtitle}</p>
      </div>
      {firstContextParagraph ? (
        <HighlightedParagraph
          paragraph={firstContextParagraph}
          className="relative m-0 max-w-[68ch] text-[16px] leading-[1.68] text-fg-body text-pretty"
        />
      ) : null}
      {project.stack.length > 0 ? <Tags labels={project.stack} /> : null}
      {project.links.length > 0 ? (
        <ul className="relative m-0 flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-[13px]">
          {project.links.map((link) => (
            <li key={link.url}>
              <Link href={link.url} target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
                {link.label}
                <NewTabHint />
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
};

export const Homepage = (): React.JSX.Element => {
  const projects = getVisibleProjects();

  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <ScrollToHash />
      <div className="lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
        <Intro />
        <main
          id={MAIN_CONTENT_ID}
          aria-labelledby="projects-heading"
          className="px-[22px] pb-12 md:px-14 md:pb-16 lg:pt-7 lg:pl-0"
        >
          <section id="projects" className="max-w-[760px]">
            <div className="flex flex-col gap-2 border-b border-line pb-5 lg:pt-[3px]">
              <h2 id="projects-heading" className={LABEL_CLASS}>
                Projects
              </h2>
              <p className="m-0 text-[13px] leading-[1.5] text-fg-muted">A collection of overengineered ideas.</p>
            </div>
            {projects.map((project) => (
              <ProjectEntry key={project.slug} project={project} />
            ))}
          </section>
        </main>
      </div>
      <SiteFooter />
    </div>
  );
};
