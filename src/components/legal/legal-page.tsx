import type { Metadata } from "next";
import { Section } from "@/components/shared/section";
import { SiteHeader } from "@/components/shared/site-header";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";

type LegalPageMetadataInput = { title: string; description: string; path: string };

export const legalPageMetadata = ({ title, description, path }: LegalPageMetadataInput): Metadata => ({
  title,
  description,
  alternates: {
    canonical: path
  },
  openGraph: {
    title: `${title} | Julius Grimm`,
    description,
    url: path,
    siteName: "Julius Grimm",
    type: "website",
    locale: "en_US",
    images: [{ url: "/jg_badge.png", width: 1200, height: 630, alt: "Julius Grimm Portfolio Badge" }]
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} | Julius Grimm`,
    description,
    images: ["/jg_badge.png"]
  }
});

type LegalPageProps = {
  heading: string;
  intro: string;
  updated: string;
  children: React.ReactNode;
};

export const LegalPage = ({ heading, intro, updated, children }: LegalPageProps): React.JSX.Element => (
  <>
    <SiteHeader />
    <main id={MAIN_CONTENT_ID} className="enter">
      <Section label="Legal" labelAs="p" narrow>
        <h1 className="text-lg font-medium">{heading}</h1>
        <p className="mt-0.5 text-muted">{intro}</p>
        <p className="mt-2.5 font-mono text-xs text-muted">Last updated {updated}</p>
      </Section>
      {children}
    </main>
  </>
);
