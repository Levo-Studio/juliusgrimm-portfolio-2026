import { newTabHintText } from "@/components/shared/new-tab-hint";
import type { LineIcon } from "@/lib/line-icons";
import { getLinkIcon } from "@/lib/project-icon";
import type { ProjectLink } from "@/types/project";

type IconLinkProps = { href: string; label: string; icon: LineIcon };

export const LineIconGlyph = ({ icon }: { icon: LineIcon }): React.JSX.Element => (
  <svg aria-hidden width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
    {icon.map((path) => (
      <path key={path} d={path} />
    ))}
  </svg>
);

export const IconLink = ({ href, label, icon }: IconLinkProps): React.JSX.Element => {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={external ? `${label}${newTabHintText()}` : label}
      title={label}
      className="flex size-11 items-center text-fg-muted hover:text-fg"
    >
      <LineIconGlyph icon={icon} />
    </a>
  );
};

export const ProjectLinks = ({ links, className = "" }: { links: ProjectLink[]; className?: string }): React.JSX.Element => (
  <ul className={`m-0 flex list-none flex-wrap p-0 ${className}`}>
    {links.map((link) => (
      <li key={link.url}>
        <IconLink href={link.url} label={link.label} icon={getLinkIcon(link.url)} />
      </li>
    ))}
  </ul>
);
