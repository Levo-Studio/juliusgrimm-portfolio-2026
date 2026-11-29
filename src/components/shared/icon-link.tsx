import { newTabHintText } from "@/components/shared/new-tab-hint";
import type { LineIcon } from "@/lib/line-icons";

type IconLinkProps = { href: string; label: string; icon: LineIcon };

export const IconLink = ({ href, label, icon }: IconLinkProps): React.JSX.Element => {
  const external = href.startsWith("https://");
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      aria-label={external ? `${label}${newTabHintText()}` : label}
      className="hit inline-flex size-9 items-center justify-center rounded-lg border border-transparent text-muted hover:border-line hover:bg-surface hover:text-fg"
    >
      <svg aria-hidden width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {icon.map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
    </a>
  );
};
