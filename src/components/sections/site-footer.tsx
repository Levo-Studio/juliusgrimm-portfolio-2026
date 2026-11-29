import Link from "next/link";
import { getLastMainCommit } from "@/server/github";
import { NewTabHint } from "@/components/shared/new-tab-hint";

const lastTouchedFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC"
});

const LINK_CLASS = "whitespace-nowrap transition-colors hover:text-fg";

const FOOTER_LINKS = [
  { label: "Source code", href: "https://github.com/Levo-Studio/juliusgrimm-portfolio-2026" },
  { label: "Legal notice", href: "/impressum" },
  { label: "Privacy policy", href: "/datenschutz" },
  { label: "Accessibility", href: "/barrierefreiheit" }
];

const isExternal = (href: string): boolean => href.startsWith("http");

export const SiteFooter = async (): Promise<React.JSX.Element> => {
  const lastCommit = await getLastMainCommit();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto flex flex-col gap-2.5 border-t border-line px-[22px] py-5 text-[12px] leading-[1.5] text-fg-faint md:px-14 md:py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
      <nav aria-label="Footer">
        <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-1.5 p-0 min-[384px]:flex min-[384px]:flex-wrap md:gap-x-6">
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
      <p className="m-0 flex flex-col gap-x-1.5 gap-y-1.5 font-mono min-[384px]:flex-row min-[384px]:flex-wrap">
        <span className="whitespace-nowrap">© {currentYear} Julius Grimm</span>
        {lastCommit ? (
          <>
            <span aria-hidden className="hidden min-[384px]:inline">·</span>
            <Link href={lastCommit.url} target="_blank" rel="noreferrer" className={LINK_CLASS}>
              Last touched {lastTouchedFormatter.format(lastCommit.date)}
              <NewTabHint />
            </Link>
          </>
        ) : null}
      </p>
    </footer>
  );
};
