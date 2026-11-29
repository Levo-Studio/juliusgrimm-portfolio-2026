import Link from "next/link";
import { NewTabHint } from "@/components/shared/new-tab-hint";

const FILE_PATH = /\.[a-z]+$/;

const isPage = (href: string): boolean => href.startsWith("/") && !FILE_PATH.test(href);

type TextLinkProps = { href: string; className?: string; children: React.ReactNode };

export const TextLink = ({ href, className = "text-link", children }: TextLinkProps): React.JSX.Element => {
  if (isPage(href)) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("https://")) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {children}
        <NewTabHint />
      </a>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
};
