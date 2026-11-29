import Link from "next/link";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { CONTAINER_CLASS } from "@/components/shared/layout";
import { getHomepageSections } from "@/server/content";

type NavLink = { label: string; href: string };

const navLinks = (): NavLink[] => {
  const { lead, notes, maintained } = getHomepageSections();
  return [
    ...(lead ? [{ label: lead.title, href: "/#focus" }] : []),
    ...(notes.length > 0 ? [{ label: "Notes", href: "/#notes" }] : []),
    ...(maintained.length > 0 ? [{ label: "Projects", href: "/#projects" }] : [])
  ];
};

export const SiteHeader = (): React.JSX.Element => (
  <header className={`${CONTAINER_CLASS} flex flex-wrap items-center justify-between gap-4 py-8`}>
    <Link href="/" aria-label="Home" className="grid size-11 place-items-center hover:no-underline">
      <span aria-hidden className="grid size-9 place-items-center rounded-[9px] bg-fg font-mono text-nav font-medium text-bg">
        &gt;_
      </span>
    </Link>
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-7 gap-y-2 text-nav">
      {navLinks().map((link) => (
        <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-fg-muted">
          {link.label}
        </Link>
      ))}
      <ThemeToggle />
    </nav>
  </header>
);
