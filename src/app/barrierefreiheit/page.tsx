import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { SectionShell } from "@/components/shared/section-shell";
import { LegalSection, legalLinkClass } from "@/components/legal/legal-section";
import { contactEmail, contactEmailHref } from "@/components/legal/contact";
import { AuditStatus } from "./audit-status";

const title = "Accessibility";
const description = "Accessibility statement (Erklärung zur Barrierefreiheit) for juliusgrimm.dev: target standard, measures in place and how to report barriers.";

export const metadata: Metadata = legalPageMetadata({ title, description, path: "/barrierefreiheit" });

export default function BarrierefreiheitPage(): React.JSX.Element {
  return (
    <LegalPage label="Accessibility" heading="Accessibility." intro="What is in place, and how to report barriers.">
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
    </LegalPage>
  );
}
