import Image from "next/image";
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
  <header className={`${CONTAINER_CLASS} flex items-center justify-between gap-4 py-5 md:py-8`}>
    <Link href="/" aria-label="Julius Grimm — home" className="-ml-1 grid size-11 place-items-center">
      <Image src="/jg_logo.png" alt="" width={36} height={36} className="size-9" preload />
    </Link>
    <div className="flex items-center gap-7">
      <nav aria-label="Main" className="hidden flex-wrap items-center gap-x-7 gap-y-2 text-nav md:flex">
        {navLinks().map((link) => (
          <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center text-fg-muted">
            {link.label}
          </Link>
        ))}
      </nav>
      <ThemeToggle />
    </div>
  </header>
);
