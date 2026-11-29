import type { Metadata } from "next";
import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { LegalSection } from "@/components/legal/legal-section";
import { TextLink } from "@/components/shared/text-link";
import { contactEmail, contactEmailHref, contactPhone, contactPhoneHref } from "@/lib/contact";

const title = "Legal notice";
const description = "Legal notice (Impressum) and contact details for juliusgrimm.dev, provided in accordance with German law (§ 5 DDG).";

export const metadata: Metadata = legalPageMetadata({ title, description, path: "/impressum" });

const ADDRESS = ["Europaplatz 2/1", "72074 Tübingen", "Germany"];

const Address = (): React.JSX.Element => (
  <>
    {ADDRESS.map((line) => (
      <span key={line} className="block">
        {line}
      </span>
    ))}
  </>
);

const PROVIDER = [
  { term: "Name", value: "Julius Grimm" },
  { term: "Address", value: <Address /> },
  { term: "Phone", value: <TextLink href={contactPhoneHref}>{contactPhone}</TextLink> },
  { term: "Email", value: <TextLink href={contactEmailHref}>{contactEmail}</TextLink> }
];

export default function ImpressumPage(): React.JSX.Element {
  return (
    <LegalPage heading="Legal notice" intro="Impressum according to § 5 DDG" updated="Nov 2026">
      <LegalSection label="Provider">
        <dl className="grid grid-cols-[minmax(0,160px)_minmax(0,1fr)] gap-x-6 gap-y-1.5">
          {PROVIDER.map((entry) => (
            <div key={entry.term} className="contents">
              <dt className="text-muted">{entry.term}</dt>
              <dd>{entry.value}</dd>
            </div>
          ))}
        </dl>
      </LegalSection>

      <LegalSection label="Responsible">
        <p>
          Julius Grimm
          <Address />
        </p>
      </LegalSection>

      <LegalSection label="VAT">
        <p>VAT identification number pursuant to § 27a UStG: DE464452271</p>
      </LegalSection>

      <LegalSection label="Disclaimer">
        <p>
          Liability for content: The content of this website has been created with the greatest possible care. However, no guarantee can be
          given that the content is accurate, complete and up to date.
        </p>
      </LegalSection>

      <LegalSection label="Links">
        <p>
          Liability for links: This website contains links to external third-party websites whose content is beyond our control. Therefore, no
          guarantee can be given for this third-party content.
        </p>
      </LegalSection>

      <LegalSection label="Copyright">
        <p>
          Copyright: The content and works created by the site operator on this website are subject to German copyright law. Reproduction,
          editing, distribution and any kind of use beyond the limits of copyright law require written consent.
        </p>
      </LegalSection>

      <LegalSection label="VSBG">
        <p>
          Notice according to § 36 VSBG: I am neither obliged nor willing to take part in dispute resolution proceedings before a consumer
          arbitration board.
        </p>
      </LegalSection>

      <LegalSection>
        <p className="text-muted">This page exists because German bureaucracy also discovered the internet.</p>
      </LegalSection>
    </LegalPage>
  );
}
