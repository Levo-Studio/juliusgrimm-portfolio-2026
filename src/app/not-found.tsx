import type { Metadata } from "next";
import { Row, RowList } from "@/components/shared/rows";
import { Section } from "@/components/shared/section";
import { SiteHeader } from "@/components/shared/site-header";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { contactEmailHref } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Page not found",
  robots: {
    index: false,
    follow: true
  }
};

const DESTINATIONS = [
  { label: "Projects", note: "A collection of overengineered ideas.", href: "/#projects" },
  { label: "About", note: "Who is behind all of this.", href: "/" },
  { label: "Contact", note: "One more side project won't hurt.", href: contactEmailHref }
];

export default function NotFound(): React.JSX.Element {
  return (
    <>
      <SiteHeader />
      <main id={MAIN_CONTENT_ID} className="enter">
        <Section label="404" labelAs="p" narrow>
          <h1 className="text-lg font-medium">This page does not exist.</h1>
          <p className="mt-0.5 text-muted">Probably overengineered into another route.</p>
          <div className="mt-8">
            <RowList>
              {DESTINATIONS.map((item) => (
                <Row key={item.href} href={item.href} title={item.label} subtitle={item.note} />
              ))}
            </RowList>
          </div>
        </Section>
      </main>
    </>
  );
}
