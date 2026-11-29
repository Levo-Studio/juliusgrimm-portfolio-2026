"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { prepareReturnToRow } from "@/components/sections/scroll-to-hash";

type BackLink = { label: string; href: string };

type SiteHeaderProps = { back: BackLink };

const splitHash = (href: string): { path: string; hash: string | undefined } => {
  const hashStart = href.indexOf("#");
  if (hashStart === -1) return { path: href, hash: undefined };
  return { path: href.slice(0, hashStart) || "/", hash: href.slice(hashStart) };
};

export const SiteHeader = ({ back }: SiteHeaderProps): React.JSX.Element => {
  const router = useRouter();
  const backTarget = splitHash(back.href);

  const navigateBackWithoutNativeHashScroll = (event: React.MouseEvent<HTMLAnchorElement>): void => {
    if (!backTarget.hash) return;
    event.preventDefault();
    prepareReturnToRow(backTarget.hash);
    router.push(backTarget.path);
  };

  return (
    <header className="flex items-center justify-between px-[22px] py-4 md:px-14 md:py-[22px]">
      <Link href="/" aria-label="Julius Grimm — home">
        <Image src="/jg_logo.png" alt="" width={22} height={22} className="size-5 md:size-[22px]" preload />
      </Link>

      <Link
        href={back.href}
        onClick={navigateBackWithoutNativeHashScroll}
        className="text-[13px] text-fg-muted transition-colors hover:text-fg"
      >
        {back.label}
      </Link>
    </header>
  );
};
