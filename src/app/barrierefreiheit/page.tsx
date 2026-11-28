import type { Metadata } from "next";
import Link from "next/link";
import { SectionShell } from "@/components/shared/section-shell";
import { SiteHeader } from "@/components/sections/site-header";
import { Reveal } from "@/components/sections/reveal";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { LegalSection, legalLinkClass } from "@/app/datenschutz/legal-section";
import { contactEmail, contactEmailHref } from "@/app/datenschutz/contact";
import { AuditStatus } from "./audit-status";

const title = "Accessibility";
const description = "Accessibility statement (Erklärung zur Barrierefreiheit) for juliusgrimm.dev: target standard, measures in place and how to report barriers.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/barrierefreiheit"
  },
  openGraph: {
    title: `${title} | Julius Grimm`,
    description,
    url: "/barrierefreiheit",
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
};

export default function BarrierefreiheitPage(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <Reveal />
      <SiteHeader back={{ label: "← Home", href: "/" }} />

      <main id={MAIN_CONTENT_ID}>
        <div className="grid grid-cols-1 gap-x-10 gap-y-4 px-[22px] pt-10 pb-8 md:grid-cols-[120px_minmax(0,640px)] md:px-14 md:pt-16 md:pb-12">
          <p className="font-mono text-[10px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-fg-muted md:pt-[7px]">
            Accessibility
          </p>
          <div>
            <h1 className="m-0 text-[30px] font-light leading-[1.16] tracking-[-0.022em] md:text-[42px] md:leading-[1.14] md:tracking-[-0.024em]">
              Accessibility.
            </h1>
            <p className="m-0 mt-2.5 text-[15px] leading-[1.55] text-fg-muted md:mt-3 md:text-[17px] md:leading-[1.6]">
              What is in place, and how to report barriers.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-7 px-[22px] pb-10 md:gap-[34px] md:px-14 md:pb-16 [&>section]:md:grid-cols-[120px_minmax(0,640px)]">
          <LegalSection label="Scope" heading="Geltungsbereich">
            <p className="m-0">
              Diese Erklärung gilt für die Website juliusgrimm.dev. Es handelt sich um eine persönliche Website, die
              nicht unter das Barrierefreiheitsstärkungsgesetz (BFSG) fällt. Diese Erklärung wird freiwillig
              abgegeben.
            </p>
          </LegalSection>

          <LegalSection label="Standard" heading="Ziel">
            <p className="m-0">
              Ziel ist die Vereinbarkeit mit den Web Content Accessibility Guidelines (WCAG) 2.1, Konformitätsstufe
              AA.
            </p>
          </LegalSection>

          <LegalSection label="Measures" heading="Umgesetzte Maßnahmen">
            <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
              <li>
                Ist in Ihrem Betriebssystem oder Browser die Einstellung „Bewegung reduzieren“ aktiv
                (prefers-reduced-motion), werden Einblend- und Scroll-Animationen nicht abgespielt und Übergänge
                abgeschaltet.
              </li>
              <li>Alle Inhalte sind auch ohne JavaScript sichtbar.</li>
              <li>
                Alle Links und Schaltflächen sind mit der Tastatur erreichbar und zeigen bei Tastaturbedienung einen
                deutlich sichtbaren Fokusrahmen.
              </li>
              <li>
                Ein Link am Seitenanfang („Skip to content“) wird bei Tastaturbedienung sichtbar und springt direkt
                zum Hauptinhalt.
              </li>
              <li>Kopfbereich, Hauptinhalt und Fußbereich sind als eigene Seitenbereiche ausgezeichnet.</li>
              <li>
                Das Farbschema folgt standardmäßig der Einstellung Ihres Systems (hell oder dunkel). Auf der
                Startseite lässt es sich zusätzlich manuell umschalten; die Schaltflächen haben eine Textalternative
                und geben ihren Zustand an Screenreader weiter.
              </li>
              <li>Jede Seite hat genau eine Hauptüberschrift; längere Seiten sind mit Zwischenüberschriften gegliedert.</li>
              <li>
                Die Sprache der Seiten ist im HTML-Code angegeben, auch für deutschsprachige Abschnitte auf
                englischsprachigen Seiten.
              </li>
              <li>
                Texte erreichen im hellen und im dunklen Farbschema mindestens ein Kontrastverhältnis von 4,5:1.
                Links im Fließtext sind zusätzlich unterstrichen.
              </li>
              <li>Links, die sich in einem neuen Tab öffnen, kündigen dies Screenreadern an.</li>
              <li>
                Bei einer Vergrößerung auf 200 % und bei einer Breite von 320 CSS-Pixeln passen sich die Inhalte ohne
                horizontales Scrollen an.
              </li>
              <li>Rein dekorative Grafiken sind für Screenreader ausgeblendet.</li>
            </ul>
          </LegalSection>

          <AuditStatus />

          <LegalSection label="Feedback" heading="Barrieren melden">
            <p className="m-0">
              Wenn Ihnen auf dieser Website Barrieren auffallen, können Sie diese per E-Mail an{" "}
              <Link href={contactEmailHref} className={legalLinkClass}>
                {contactEmail}
              </Link>{" "}
              melden. Bitte beschreiben Sie dabei, auf welcher Seite und bei welchem Inhalt das Problem auftritt.
            </p>
          </LegalSection>

          <SectionShell label="" reveal={false}>
            <p lang="de" className="m-0 text-[13px] leading-[1.6] text-fg-muted md:text-[14px]">
              Stand: November 2026
            </p>
          </SectionShell>
        </div>
      </main>

      <footer className="border-t border-line px-[22px] py-[18px] font-mono text-[10px] leading-[1.7] text-fg-faint md:px-14 md:py-[22px] md:text-[11px] md:leading-[1.6]">
        © {new Date().getFullYear()} Julius Grimm · Made with ❤️ and 47 open tabs.
      </footer>
    </div>
  );
}
