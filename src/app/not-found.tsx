import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "@/components/shared/back-link";
import { PageHeading } from "@/components/shared/page-heading";
import { ARTICLE_MAIN_CLASS, CONTAINER_CLASS } from "@/components/shared/layout";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { contactEmailHref } from "@/lib/contact";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Page not found",
  robots: {
    index: false,
    follow: true
  }
};

const DESTINATIONS = [
  { label: "Projects", note: "A collection of overengineered ideas.", href: "/#projects" },
  { label: "About", note: "Who is behind all of this.", href: "/#about" },
  { label: "Contact", note: "One more side project won't hurt.", href: contactEmailHref }
];

export default function NotFound(): React.JSX.Element {
  return (
    <main id={MAIN_CONTENT_ID} className={cn(CONTAINER_CLASS, ARTICLE_MAIN_CLASS)}>
      <BackLink href="/" />
      <PageHeading label="404" heading="This page does not exist." intro="Probably overengineered into another route." labelClassName="text-accent">
        <div className="mt-12 flex flex-col border-t border-line">
          {DESTINATIONS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="row-link flex flex-col gap-1 border-b py-4 pr-1 md:grid md:grid-cols-[160px_minmax(0,1fr)] md:items-baseline md:gap-6 md:pr-3"
            >
              <span className="text-entry">{item.label}</span>
              <span className="text-sub text-fg-muted">{item.note}</span>
            </Link>
          ))}
        </div>
      </PageHeading>
    </main>
  );
}
