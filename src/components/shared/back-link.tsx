"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { prepareReturnToRow } from "@/components/sections/scroll-to-hash";

const splitHash = (href: string): { path: string; hash: string | undefined } => {
  const hashStart = href.indexOf("#");
  if (hashStart === -1) return { path: href, hash: undefined };
  return { path: href.slice(0, hashStart) || "/", hash: href.slice(hashStart) };
};

export const BackLink = ({ href }: { href: string }): React.JSX.Element => {
  const router = useRouter();
  const target = splitHash(href);

  const navigateBackWithoutNativeHashScroll = (event: React.MouseEvent<HTMLAnchorElement>): void => {
    if (!target.hash) return;
    event.preventDefault();
    prepareReturnToRow(target.hash);
    router.push(target.path);
  };

  return (
    <Link href={href} onClick={navigateBackWithoutNativeHashScroll} className="inline-flex min-h-11 items-center self-start text-nav text-fg-muted">
      ← Home
    </Link>
  );
};
