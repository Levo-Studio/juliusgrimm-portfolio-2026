import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { SectionShell } from "@/components/shared/section-shell";
import { legalLinkClass } from "@/components/legal/legal-section";
import { contactEmail, contactEmailHref, contactPhone, contactPhoneHref } from "@/components/legal/contact";
import { NewTabHint } from "@/components/shared/new-tab-hint";

const title = "Legal notice";
const description = "Legal notice (Impressum) and contact details for juliusgrimm.dev, provided in accordance with German law (§ 5 DDG).";

export const metadata: Metadata = legalPageMetadata({ title, description, path: "/impressum" });

export default function ImpressumPage(): React.JSX.Element {
  return (
    <LegalPage label="Legal notice" heading="Legal stuff." intro="Unfortunately required by German law.">
      <SectionShell label="Info">
        <div lang="de" className="flex flex-col gap-[18px] text-[15px] leading-[1.68] text-fg-body md:text-[16px]">
          <p className="m-0">Angaben gemäß § 5 DDG</p>
          <p className="m-0">
            Julius Grimm
            <br />
            Europaplatz 2/1
            <br />
            72074 Tübingen
            <br />
            Deutschland
          </p>
          <p className="m-0">
            Kontakt:
            <br />
            Telefon:{" "}
            <Link href={contactPhoneHref} className={legalLinkClass}>
              {contactPhone}
            </Link>
            <br />
            E-Mail:{" "}
            <Link href={contactEmailHref} className={legalLinkClass}>
              {contactEmail}
            </Link>
          </p>
        </div>
      </SectionShell>

      <SectionShell label="Responsible">
        <p lang="de" className="m-0 text-[15px] leading-[1.68] text-fg-body md:text-[16px]">
          Julius Grimm
          <br />
          Europaplatz 2/1
          <br />
          72074 Tübingen
          <br />
          Deutschland
        </p>
      </SectionShell>

      <SectionShell label="Disclaimer">
        <p lang="de" className="m-0 text-[15px] leading-[1.68] text-fg-body text-pretty md:text-[16px]">
          Haftung für Inhalte: Die Inhalte dieser Website wurden mit größtmöglicher Sorgfalt erstellt. Für die
          Richtigkeit, Vollständigkeit und Aktualität der Inhalte kann jedoch keine Gewähr übernommen werden.
        </p>
      </SectionShell>

      <SectionShell label="Links">
        <p lang="de" className="m-0 text-[15px] leading-[1.68] text-fg-body text-pretty md:text-[16px]">
          Haftung für Links: Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte kein
          Einfluss besteht. Deshalb kann für diese fremden Inhalte keine Gewähr übernommen werden.
        </p>
      </SectionShell>

      <SectionShell label="Copyright">
        <p lang="de" className="m-0 text-[15px] leading-[1.68] text-fg-body text-pretty md:text-[16px]">
          Urheberrecht: Die durch den Seitenbetreiber erstellten Inhalte und Werke auf dieser Website unterliegen
          dem deutschen Urheberrecht. Vervielfältigung, Bearbeitung, Verbreitung und jede Art der Verwertung
          außerhalb der Grenzen des Urheberrechts bedürfen der schriftlichen Zustimmung.
        </p>
      </SectionShell>

      <SectionShell label="EU ODR">
        <p lang="de" className="m-0 text-[15px] leading-[1.68] text-fg-body text-pretty md:text-[16px]">
          Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{" "}
          <Link
            href="https://ec.europa.eu/consumers/odr/"
            target="_blank"
            rel="noreferrer"
            className={`${legalLinkClass} wrap-anywhere`}
          >
            https://ec.europa.eu/consumers/odr/
            <NewTabHint locale="de" />
          </Link>
        </p>
      </SectionShell>

      <SectionShell label="VSBG">
        <p lang="de" className="m-0 text-[15px] leading-[1.68] text-fg-body text-pretty md:text-[16px]">
          Hinweis gemäß § 36 VSBG: Ich bin nicht verpflichtet und nicht bereit, an Streitbeilegungsverfahren vor
          einer Verbraucherschlichtungsstelle teilzunehmen.
        </p>
      </SectionShell>

      <SectionShell label="" reveal={false}>
        <p className="m-0 text-[13px] leading-[1.6] text-fg-muted md:text-[14px]">
          This page exists because German bureaucracy also discovered the internet.
        </p>
      </SectionShell>
    </LegalPage>
  );
}
