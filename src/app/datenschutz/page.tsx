import type { Metadata } from "next";
import Link from "next/link";
import { SectionShell } from "@/components/shared/section-shell";
import { SiteHeader } from "@/components/sections/site-header";
import { Reveal } from "@/components/sections/reveal";
import { MAIN_CONTENT_ID } from "@/components/shared/skip-link";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { LegalSection, legalLinkClass } from "./legal-section";
import { contactEmail, contactEmailHref, contactPhone, contactPhoneHref } from "./contact";

const title = "Privacy policy";
const description = "Privacy policy (Datenschutzerklärung) for juliusgrimm.dev: which personal data is processed, for what purpose, and which rights you have under the GDPR.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: "/datenschutz"
  },
  openGraph: {
    title: `${title} | Julius Grimm`,
    description,
    url: "/datenschutz",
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

const codeClass = "font-mono text-[13px] md:text-[14px]";

export default function DatenschutzPage(): React.JSX.Element {
  return (
    <div className="min-h-screen bg-bg text-fg">
      <Reveal />
      <SiteHeader back={{ label: "← Home", href: "/" }} />

      <main id={MAIN_CONTENT_ID}>
        <div className="grid grid-cols-1 gap-x-10 gap-y-4 px-[22px] pt-10 pb-8 md:grid-cols-[120px_minmax(0,640px)] md:px-14 md:pt-16 md:pb-12">
          <p className="font-mono text-[10px] font-medium uppercase leading-[1.6] tracking-[0.16em] text-fg-muted md:pt-[7px]">
            Privacy policy
          </p>
          <div>
            <h1 className="m-0 text-[30px] font-light leading-[1.16] tracking-[-0.022em] md:text-[42px] md:leading-[1.14] md:tracking-[-0.024em]">
              Privacy.
            </h1>
            <p className="m-0 mt-2.5 text-[15px] leading-[1.55] text-fg-muted md:mt-3 md:text-[17px] md:leading-[1.6]">
              What happens to your data on this site.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-7 px-[22px] pb-10 md:gap-[34px] md:px-14 md:pb-16 [&>section]:md:grid-cols-[120px_minmax(0,640px)]">
          <LegalSection label="Controller" heading="Verantwortlicher">
            <p className="m-0">
              Verantwortlich für die Verarbeitung personenbezogener Daten auf dieser Website im Sinne der
              Datenschutz-Grundverordnung (DSGVO) ist:
            </p>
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
          </LegalSection>

          <LegalSection label="Hosting" heading="Hosting und Zugriffsdaten">
            <p className="m-0">
              Diese Website wird bei der Scaleway SAS, Frankreich, betrieben (Dienst „Serverless Containers“,
              Rechenzentrumsregion Amsterdam, Niederlande). Mit Scaleway besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.
            </p>
            <p className="m-0">
              Bei jedem Aufruf der Website verarbeitet der Hosting-Anbieter technische Zugriffsdaten: IP-Adresse,
              Datum und Uhrzeit des Zugriffs, aufgerufene URL, Referrer (die zuvor besuchte Seite, sofern Ihr Browser
              sie übermittelt) und User-Agent (Angaben zu Browser und Betriebssystem). Diese Daten werden verarbeitet,
              um die Website auszuliefern und ihre Sicherheit zu gewährleisten.
            </p>
            <p className="m-0">
              Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse liegt in der sicheren und
              zuverlässigen Bereitstellung der Website.
            </p>
            <p className="m-0">Die Verbindung zu dieser Website ist per HTTPS (TLS) verschlüsselt.</p>
            <p className="m-0">
              Um im Seitenfuß das Datum der letzten Änderung anzuzeigen, ruft der Server dieser Website in
              regelmäßigen Abständen öffentliche Informationen über das Quellcode-Repository von der GitHub-API ab.
              Dabei werden keine Daten über Sie übermittelt.
            </p>
          </LegalSection>

          <LegalSection label="Analytics" heading="Reichweitenmessung mit Umami">
            <p className="m-0">
              Diese Website verwendet Umami, eine Software zur Reichweitenmessung. Das Skript wird von
              analytics.levo-studio.com geladen und sendet Angaben zum Seitenaufruf an diesen Server. Dabei wird
              technisch bedingt auch Ihre IP-Adresse an diesen Server übertragen.
            </p>
            <p className="m-0">
              Umami betreibe ich selbst auf Servern der Scaleway SAS in der EU, mit der ein Vertrag zur
              Auftragsverarbeitung nach Art. 28 DSGVO besteht. Die Daten werden nicht an Dritte weitergegeben.
            </p>
            <p className="m-0">
              Umami setzt keine Cookies und erstellt keine seitenübergreifenden Nutzerprofile. Ihre IP-Adresse wird
              nicht gespeichert. Erfasst werden nur anonymisierte Angaben, die keinen Rückschluss auf Ihre Person
              zulassen, etwa welche Seiten wie oft aufgerufen werden, von welchen Seiten Besucher kommen und welche
              Browser, Betriebssysteme und Gerätetypen verwendet werden.
            </p>
            <p className="m-0">
              Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse liegt darin, die Nutzung der
              Website zu verstehen und sie zu verbessern. Sie können dieser Verarbeitung widersprechen. Ist JavaScript
              deaktiviert oder wird das Skript durch einen Inhaltsblocker blockiert, findet keine Reichweitenmessung
              statt.
            </p>
          </LegalSection>

          <LegalSection label="Storage" heading="Speicherung im Browser">
            <p className="m-0">
              Diese Website setzt keine Cookies. Im Speicher Ihres Browsers werden nur folgende Einträge abgelegt:
            </p>
            <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
              <li>
                <span className={codeClass}>theme</span> (localStorage): Wählen Sie auf der Startseite ein Farbschema
                (hell, dunkel oder automatisch), wird diese Auswahl gespeichert, damit sie beim nächsten Aufruf
                erhalten bleibt. Der Eintrag bleibt bestehen, bis Sie ihn in Ihrem Browser löschen.
              </li>
              <li>
                <span className={codeClass}>scrollToHash:y</span>, <span className={codeClass}>scrollToHash:target</span>{" "}
                und <span className={codeClass}>scrollToHash:skipEntrance</span> (sessionStorage): Wenn Sie von der
                Startseite eine Projektseite öffnen und wieder zurückkehren, wird die vorherige Position auf der
                Startseite kurz zwischengespeichert, damit die Startseite an derselben Stelle fortgesetzt wird. Die
                Einträge werden bei der Rückkehr gelöscht, spätestens beim Schließen des Tabs.
              </li>
            </ul>
            <p className="m-0">
              Diese Einträge werden nicht an den Server übertragen. Ihre Speicherung ist unbedingt erforderlich, um
              eine von Ihnen ausdrücklich gewünschte Funktion bereitzustellen (§ 25 Abs. 2 Nr. 2 TDDDG). Eine
              Einwilligung ist dafür nicht erforderlich.
            </p>
          </LegalSection>

          <LegalSection label="Fonts" heading="Schriftarten">
            <p className="m-0">
              Die verwendeten Schriftarten werden von dieser Website selbst ausgeliefert. Beim Aufruf wird keine
              Verbindung zu Servern Dritter, etwa Google Fonts, hergestellt.
            </p>
          </LegalSection>

          <LegalSection label="Contact" heading="Kontaktaufnahme">
            <p className="m-0">
              Wenn Sie mich per E-Mail, Telefon oder WhatsApp kontaktieren, verarbeite ich die Daten, die Sie mir
              dabei mitteilen (zum Beispiel Name, Kontaktdaten und Inhalt der Anfrage), um Ihre Anfrage zu
              bearbeiten. E-Mails werden über Proton Mail der Proton AG, Schweiz, verarbeitet. Für die Schweiz hat die EU-Kommission ein angemessenes Datenschutzniveau festgestellt (Art. 45 DSGVO).
            </p>
            <p className="m-0">
              Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit Ihre Anfrage mit einem Vertrag oder
              vorvertraglichen Maßnahmen zusammenhängt, im Übrigen Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte
              Interesse liegt in der Beantwortung Ihrer Anfrage.
            </p>
            <p className="m-0">
              WhatsApp wird von der WhatsApp Ireland Limited (Meta) betrieben. Die Nutzung ist freiwillig. Dabei
              können Daten auch in die USA übermittelt werden. Wenn Sie das nicht möchten, nutzen Sie bitte E-Mail
              oder Telefon.
            </p>
          </LegalSection>

          <LegalSection label="Links" heading="Links zu anderen Websites">
            <p className="m-0">
              Diese Website enthält Links zu externen Angeboten wie GitHub, LinkedIn und Instagram. Es handelt sich um
              einfache Links ohne eingebettete Inhalte. Beim Aufruf dieser Website werden keine Daten an diese
              Anbieter übertragen. Erst wenn Sie einen Link anklicken, wird die Seite des jeweiligen Anbieters
              geladen; dort gelten dessen Datenschutzbestimmungen.
            </p>
          </LegalSection>

          <LegalSection label="Your rights" heading="Ihre Rechte">
            <p className="m-0">
              Sie haben das Recht auf Auskunft über die zu Ihrer Person verarbeiteten Daten (Art. 15 DSGVO), auf
              Berichtigung (Art. 16 DSGVO), auf Löschung (Art. 17 DSGVO), auf Einschränkung der Verarbeitung
              (Art. 18 DSGVO) und auf Datenübertragbarkeit (Art. 20 DSGVO).
            </p>
            <p className="m-0">
              Widerspruchsrecht: Soweit eine Verarbeitung auf Art. 6 Abs. 1 lit. f DSGVO beruht, können Sie ihr aus
              Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen (Art. 21 DSGVO).
            </p>
            <p className="m-0">
              Zur Ausübung Ihrer Rechte genügt eine Nachricht an{" "}
              <Link href={contactEmailHref} className={legalLinkClass}>
                {contactEmail}
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection label="Complaint" heading="Beschwerderecht">
            <p className="m-0">
              Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Für
              Tübingen zuständig ist der Landesbeauftragte für den Datenschutz und die Informationsfreiheit
              Baden-Württemberg:{" "}
              <Link
                href="https://www.baden-wuerttemberg.datenschutz.de"
                target="_blank"
                rel="noreferrer"
                className={`${legalLinkClass} wrap-anywhere`}
              >
                https://www.baden-wuerttemberg.datenschutz.de
                <NewTabHint locale="de" />
              </Link>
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
