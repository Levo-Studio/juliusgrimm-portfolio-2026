import type { Metadata } from "next";
import { BackLink } from "@/components/shared/back-link";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { PageHeading } from "@/components/shared/page-heading";
import { ARTICLE_MAIN_CLASS, CONTAINER_CLASS } from "@/components/shared/layout";
import { cn } from "@/lib/utils";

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
  label: string;
  heading: string;
  intro: string;
  children: React.ReactNode;
};

export const LegalPage = ({ label, heading, intro, children }: LegalPageProps): React.JSX.Element => (
  <main id={MAIN_CONTENT_ID} className={cn(CONTAINER_CLASS, ARTICLE_MAIN_CLASS)}>
    <BackLink href="/" />
    <PageHeading label={label} heading={heading} intro={intro} />
    <div className="mt-10 flex flex-col gap-10 md:mt-14 md:gap-12">{children}</div>
  </main>
);
