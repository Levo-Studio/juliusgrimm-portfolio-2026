import type { Metadata } from "next";
import { SiteHeader } from "@/components/sections/site-header";
import { Reveal } from "@/components/sections/reveal";
import { SiteFooter } from "@/components/sections/site-footer";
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
  label: string;
  heading: string;
  intro: string;
  children: React.ReactNode;
};

export const LegalPage = ({ label, heading, intro, children }: LegalPageProps): React.JSX.Element => (
  <div className="flex min-h-screen flex-col bg-bg text-fg">
    <Reveal />
    <SiteHeader back={{ label: "← Home", href: "/" }} />

    <main id={MAIN_CONTENT_ID}>
      <div className="grid grid-cols-1 gap-x-10 gap-y-4 px-[22px] pt-10 pb-8 md:grid-cols-[136px_minmax(0,640px)] md:px-14 md:pt-16 md:pb-12">
        <p className="m-0 font-mono text-[12px] font-medium uppercase leading-[1.6] tracking-[0.14em] text-fg-muted md:pt-[14px]">
          {label}
        </p>
        <div>
          <h1 className="m-0 text-[30px] font-light leading-[1.16] tracking-[-0.022em] md:text-[42px] md:leading-[1.14] md:tracking-[-0.024em]">
            {heading}
          </h1>
          <p className="m-0 mt-2.5 text-[16px] leading-[1.55] text-fg-muted md:mt-3 md:text-[17px] md:leading-[1.6]">
            {intro}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-7 px-[22px] pb-10 md:gap-[34px] md:px-14 md:pb-16 [&>section]:md:grid-cols-[136px_minmax(0,640px)]">
        {children}
      </div>
    </main>

    <SiteFooter />
  </div>
);
