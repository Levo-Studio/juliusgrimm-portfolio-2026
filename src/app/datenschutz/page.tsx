import type { Metadata } from "next";
import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { LegalSection } from "@/components/legal/legal-section";
import { TextLink } from "@/components/shared/text-link";
import { contactEmail, contactEmailHref, contactPhone, contactPhoneHref } from "@/lib/contact";

const title = "Privacy policy";
const description = "Privacy policy (Datenschutzerklärung) for juliusgrimm.dev: which personal data is processed, for what purpose, and which rights you have under the GDPR.";

export const metadata: Metadata = legalPageMetadata({ title, description, path: "/datenschutz" });

const SUPERVISORY_AUTHORITY = "https://www.baden-wuerttemberg.datenschutz.de";

export default function DatenschutzPage(): React.JSX.Element {
  return (
    <LegalPage heading="Privacy policy" intro="What happens to your data on this site." updated="Nov 2026">
      <LegalSection label="Controller">
        <p>The controller responsible for processing personal data on this website within the meaning of the General Data Protection Regulation (GDPR) is:</p>
        <p>
          Julius Grimm
          <br />
          Europaplatz 2/1
          <br />
          72074 Tübingen
          <br />
          Germany
        </p>
        <p>
          Phone: <TextLink href={contactPhoneHref}>{contactPhone}</TextLink>
          <br />
          Email: <TextLink href={contactEmailHref}>{contactEmail}</TextLink>
        </p>
      </LegalSection>

      <LegalSection label="Hosting">
        <p>
          This website is operated by Scaleway SAS, France (service “Serverless Containers”, data centre region Amsterdam, Netherlands). A data
          processing agreement under Art. 28 GDPR is in place with Scaleway.
        </p>
        <p>
          Each time the website is accessed, the hosting provider processes technical access data: IP address, date and time of access, the
          requested URL, the referrer (the previously visited page, if your browser transmits it) and the user agent (information about browser
          and operating system). This data is processed to deliver the website and to ensure its security. It is stored only for as long as
          this requires.
        </p>
        <p>
          The legal basis is Art. 6 (1) (f) GDPR. The legitimate interest lies in providing the website securely and reliably.
        </p>
        <p>
          Domain name resolution (DNS) is provided by DNScale OÜ, Tallinn, Estonia. To answer a lookup for this domain, DNScale processes the
          IP address of the resolver that asks, which is usually your internet provider&apos;s and not yours. The legal basis is Art. 6 (1) (f)
          GDPR; the legitimate interest lies in making the website reachable.
        </p>
        <p>The connection to this website is encrypted via HTTPS (TLS).</p>
      </LegalSection>

      <LegalSection label="Analytics">
        <p>
          To learn which pages are visited and how often, I use Umami. I run Umami myself on servers of Scaleway SAS in the EU, with which a
          data processing agreement under Art. 28 GDPR is in place. The data is not passed on to third parties.
        </p>
        <p>
          The measurement takes place on the server only. No script is loaded in your browser for it, no cookies are set and no information is
          stored on or read from your device.
        </p>
        <p>
          With every page view, the server of this website sends Umami the requested page, the previously visited page, your language setting
          and the browser identifier (user agent), from which browser, operating system and device type are derived. Your IP address is
          truncated beforehand, by the last byte for IPv4 and to the first 48 bits for IPv6. Umami does not receive the full IP address.
        </p>
        <p>
          From the truncated IP address, Umami derives the approximate location (country, region, city) and, together with the browser
          identifier and a key that changes monthly, creates a hash value in order to group page views into visits. The data is therefore
          pseudonymised. I do not combine it with other data and only evaluate it in aggregate. The statistics are stored for as long as they
          are needed for the evaluation.
        </p>
        <p>
          If your browser sends the “Do Not Track” or “Global Privacy Control” signal, no measurement takes place. The legal basis is Art. 6 (1)
          (f) GDPR. The legitimate interest lies in understanding how the website is used and improving it. You can object to this processing.
        </p>
      </LegalSection>

      <LegalSection label="Storage">
        <p>This website does not set cookies and does not store any entries in your browser’s storage.</p>
      </LegalSection>

      <LegalSection label="Fonts">
        <p>
          The fonts used are delivered by this website itself. When the site is visited, no connection is made to third-party servers, such as
          Google Fonts.
        </p>
      </LegalSection>

      <LegalSection label="Contact">
        <p>
          If you contact me by email, phone or WhatsApp, I process the data you share with me (for example your name, contact details and the
          content of your enquiry) in order to handle your enquiry. Emails are processed via Proton Mail by Proton AG, Switzerland. The
          European Commission has found that Switzerland provides an adequate level of data protection (Art. 45 GDPR).
        </p>
        <p>
          The legal basis is Art. 6 (1) (b) GDPR insofar as your enquiry relates to a contract or pre-contractual measures, and Art. 6 (1) (f)
          GDPR otherwise. The legitimate interest lies in answering your enquiry. I delete your enquiry as soon as it has been dealt with
          conclusively and no statutory retention obligations prevent this.
        </p>
        <p>
          WhatsApp is operated by WhatsApp Ireland Limited (Meta). Using it is voluntary. Data may also be transferred to the USA in the
          process. If you do not want this, please use email or phone.
        </p>
      </LegalSection>

      <LegalSection label="Links">
        <p>
          This website contains links to external services such as GitHub and LinkedIn. These are plain links without embedded content. No data
          is transmitted to these providers when you visit this website. Only when you click a link is the provider’s page loaded; their
          privacy policy applies there.
        </p>
      </LegalSection>

      <LegalSection label="Your rights">
        <p>
          You have the right of access to the data processed about you (Art. 15 GDPR), to rectification (Art. 16 GDPR), to erasure (Art. 17
          GDPR), to restriction of processing (Art. 18 GDPR) and to data portability (Art. 20 GDPR).
        </p>
        <p>
          Right to object: Where processing is based on Art. 6 (1) (f) GDPR, you can object to it at any time on grounds relating to your
          particular situation (Art. 21 GDPR).
        </p>
        <p>
          To exercise your rights, a message to <TextLink href={contactEmailHref}>{contactEmail}</TextLink> is sufficient.
        </p>
      </LegalSection>

      <LegalSection label="Complaint">
        <p>
          You have the right to lodge a complaint with a data protection supervisory authority (Art. 77 GDPR). The authority responsible for
          Tübingen is the State Commissioner for Data Protection and Freedom of Information Baden-Württemberg:{" "}
          <TextLink href={SUPERVISORY_AUTHORITY} className="text-link wrap-anywhere">
            {SUPERVISORY_AUTHORITY}
          </TextLink>
        </p>
      </LegalSection>
    </LegalPage>
  );
}
