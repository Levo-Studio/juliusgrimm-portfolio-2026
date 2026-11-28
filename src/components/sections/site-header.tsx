"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { prepareReturnToRow } from "@/components/sections/scroll-to-hash";

const NAV = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
  { label: "Levo Studio", href: "#levo-studio" }
];

type BackLink = { label: string; href: string };

type SiteHeaderProps = { back?: BackLink };

const splitHash = (href: string): { path: string; hash: string | undefined } => {
  const hashStart = href.indexOf("#");
  if (hashStart === -1) return { path: href, hash: undefined };
  return { path: href.slice(0, hashStart) || "/", hash: href.slice(hashStart) };
};

export const SiteHeader = ({ back }: SiteHeaderProps): React.JSX.Element => {
  const router = useRouter();
  const backTarget = back ? splitHash(back.href) : undefined;

  const navigateBackWithoutNativeHashScroll = (event: React.MouseEvent<HTMLAnchorElement>): void => {
    if (!backTarget?.hash) return;
    event.preventDefault();
    prepareReturnToRow(backTarget.hash);
    router.push(backTarget.path);
  };

  return (
    <header className="flex items-center justify-between px-[22px] py-4 md:px-14 md:py-[22px]">
      <Link href="/" aria-label="Julius Grimm — home">
        <Image src="/jg_logo.png" alt="" width={22} height={22} className="size-5 md:size-[22px]" preload />
      </Link>

      {back ? (
        <Link
          href={back.href}
          onClick={navigateBackWithoutNativeHashScroll}
          className="text-[12px] text-fg-muted transition-colors hover:text-fg"
        >
          {back.label}
        </Link>
      ) : (
        <div className="flex items-center gap-3 md:gap-[26px]">
          <nav className="hidden items-center gap-[26px] text-[12px] text-fg-muted md:flex">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className="transition-colors hover:text-fg">
                {item.label}
              </Link>
            ))}
          </nav>
          <ThemeToggle compact />
        </div>
      )}
    </header>
  );
};
