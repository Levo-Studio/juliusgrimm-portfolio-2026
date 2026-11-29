import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectIcon } from "@/components/shared/project-icon";
import { JsonLd } from "@/components/shared/json-ld";
import { ARTICLE_BODY_CLASS, ARTICLE_SUBHEADING_CLASS, ArticleParagraph, ArticleRow } from "@/components/shared/article";
import { ProjectLinks } from "@/components/shared/icon-link";
import { BackLink } from "@/components/shared/back-link";
import { ARTICLE_MAIN_CLASS, CONTAINER_CLASS } from "@/components/shared/layout";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { getProjectBySlug } from "@/server/content";
import { getFaviconUrl } from "@/server/favicons";
import { getProjectMonthShort, projectMonthStart } from "@/lib/project-meta";
import { getProjectSiteUrl } from "@/lib/project-icon";
import { paragraphPlainText } from "@/lib/paragraph-words";
import { articleMetadata } from "@/lib/article-metadata";
import { cn } from "@/lib/utils";
import type { Paragraph, Project } from "@/types/project";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const MAX_DESCRIPTION_LENGTH = 155;

const contextText = (project: Project): string => project.context.map(paragraphPlainText).join(" ");

const metaDescription = (project: Project): string => {
  const text = contextText(project);
  if (text.length <= MAX_DESCRIPTION_LENGTH) return text;
  const cut = text.slice(0, MAX_DESCRIPTION_LENGTH - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
};

const ParagraphList = ({ paragraphs }: { paragraphs: Paragraph[] }): React.JSX.Element => (
  <>
    {paragraphs.map((paragraph, index) => (
      <ArticleParagraph key={`${index}-${paragraphPlainText(paragraph)}`} paragraph={paragraph} />
    ))}
  </>
);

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
    <main id={MAIN_CONTENT_ID} className={cn(CONTAINER_CLASS, ARTICLE_MAIN_CLASS)}>
      <JsonLd data={projectSchema} />
      <BackLink href={`/#project-${project.slug}`} />
      <ArticleRow
        meta={
          <>
            {project.section === "focus" ? (
              <ProjectIcon faviconUrl={getFaviconUrl(getProjectSiteUrl(project.links))} title={project.title} size={16} />
            ) : null}
            <time dateTime={project.date}>{getProjectMonthShort(project.date)}</time>
          </>
        }
      >
        <h1 className="m-0 text-title">{project.title}</h1>
        <p className="m-0 mt-4 text-body leading-[1.5] text-fg-muted">{project.subtitle}</p>
        {project.links.length > 0 ? <ProjectLinks links={project.links} className="mt-2" /> : null}
        {project.stack.length > 0 ? (
          <ul aria-label="Stack" className={cn("m-0 flex list-none flex-wrap gap-2 p-0", project.links.length > 0 ? "mt-2" : "mt-5")}>
            {project.stack.map((entry) => (
              <li key={entry} className="max-w-full truncate rounded-full border border-line px-3 py-1 font-mono text-small leading-5 text-fg-muted">
                {entry}
              </li>
            ))}
          </ul>
        ) : null}
        <div className={cn(ARTICLE_BODY_CLASS, "mt-10 md:mt-12")}>
          <h2 className={ARTICLE_SUBHEADING_CLASS}>Context</h2>
          <ParagraphList paragraphs={project.context} />
          <h2 className={ARTICLE_SUBHEADING_CLASS}>Why I built it</h2>
          <ParagraphList paragraphs={project.whyBuilt} />
        </div>
      </ArticleRow>
    </main>
  );
}
