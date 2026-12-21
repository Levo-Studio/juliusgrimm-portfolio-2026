import { TextLink } from "@/components/shared/text-link";
import { getNoteMonth, getProjectMonthShort } from "@/lib/project-meta";
import type { Note, Project } from "@/types/project";

type RowProps = { href: string; title: string; subtitle: string; meta?: React.ReactNode };

export const RowList = ({ children }: { children: React.ReactNode }): React.JSX.Element => <ul className="rows">{children}</ul>;

export const Row = ({ href, title, subtitle, meta }: RowProps): React.JSX.Element => (
  <li className="row">
    <div className="row-inner">
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <TextLink href={href} className="row-link stretched-link leading-6 font-medium">
          <span className="row-shift block">{title}</span>
        </TextLink>
        <span className="row-shift text-sm text-muted">{subtitle}</span>
      </div>
      {meta ? <span className="flex-none pt-0.5 font-mono text-xs text-muted">{meta}</span> : null}
    </div>
  </li>
);

export const NoteMeta = ({ note }: { note: Note }): React.JSX.Element => (
  <>
    <time dateTime={note.date}>{getNoteMonth(note.date)}</time>
    {note.draft ? <span className="text-accent"> · Draft</span> : null}
  </>
);

const NoteRow = ({ note }: { note: Note }): React.JSX.Element => (
  <Row href={`/notes/${note.slug}`} title={note.title} subtitle={note.summary} meta={<NoteMeta note={note} />} />
);

export const ProjectRow = ({ project }: { project: Project }): React.JSX.Element => (
  <Row
    href={`/projects/${project.slug}`}
    title={project.title}
    subtitle={project.subtitle}
    meta={project.section === "maintained" || project.section === "archived" ? <time dateTime={project.date}>{getProjectMonthShort(project.date)}</time> : null}
  />
);

export const NoteRows = ({ notes }: { notes: Note[] }): React.JSX.Element => (
  <RowList>
    {notes.map((note) => (
      <NoteRow key={note.slug} note={note} />
    ))}
  </RowList>
);

export const ProjectRows = ({ projects }: { projects: Project[] }): React.JSX.Element => (
  <RowList>
    {projects.map((project) => (
      <ProjectRow key={project.slug} project={project} />
    ))}
  </RowList>
);
