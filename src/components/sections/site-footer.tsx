import Link from "next/link";
import { getLastMainCommit } from "@/server/github";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { CONTAINER_CLASS } from "@/components/shared/layout";

const lastTouchedFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC"
});

const LINK_CLASS = "inline-flex min-h-11 items-center whitespace-nowrap";

const FOOTER_LINKS = [
  { label: "Legal notice", href: "/impressum" },
  { label: "Privacy", href: "/datenschutz" },
  { label: "Accessibility", href: "/barrierefreiheit" },
  { label: "Source code", href: "https://github.com/Levo-Studio/juliusgrimm-portfolio-2026" }
];

const isExternal = (href: string): boolean => href.startsWith("http");

export const SiteFooter = async (): Promise<React.JSX.Element> => {
  const lastCommit = await getLastMainCommit();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-line">
      <div className={`${CONTAINER_CLASS} flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6 text-small text-fg-faint`}>
        <nav aria-label="Footer">
          <ul className="m-0 grid list-none grid-cols-2 gap-x-6 p-0 md:flex md:flex-wrap">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  target={isExternal(link.href) ? "_blank" : undefined}
                  rel={isExternal(link.href) ? "noreferrer" : undefined}
                  className={LINK_CLASS}
                >
                  {link.label}
                  {isExternal(link.href) ? <NewTabHint /> : null}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <p className="m-0 flex flex-col items-start font-mono md:flex-row md:flex-wrap md:items-center md:gap-x-1.5">
          <span className="whitespace-nowrap">© {currentYear} Julius Grimm</span>
          {lastCommit ? (
            <>
              <span aria-hidden className="hidden md:inline">·</span>
              <Link href={lastCommit.url} target="_blank" rel="noreferrer" className={LINK_CLASS}>
                Last touched {lastTouchedFormatter.format(lastCommit.date)}
                <NewTabHint />
              </Link>
            </>
          ) : null}
        </p>
      </div>
    </footer>
  );
};
