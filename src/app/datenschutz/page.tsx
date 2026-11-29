import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { SectionShell } from "@/components/shared/section-shell";
import { NewTabHint } from "@/components/shared/new-tab-hint";
import { LegalSection, legalLinkClass } from "@/components/legal/legal-section";
import { contactEmail, contactEmailHref, contactPhone, contactPhoneHref } from "@/components/legal/contact";

const title = "Privacy policy";
const description = "Privacy policy (Datenschutzerklärung) for juliusgrimm.dev: which personal data is processed, for what purpose, and which rights you have under the GDPR.";

export const metadata: Metadata = legalPageMetadata({ title, description, path: "/datenschutz" });

const codeClass = "font-mono text-[13px] md:text-[14px]";

export default function DatenschutzPage(): React.JSX.Element {
  return (
    <LegalPage label="Privacy policy" heading="Privacy." intro="What happens to your data on this site.">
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
          Rechenzentrumsregion Amsterdam, Niederlande). Mit Scaleway besteht ein Vertrag zur Auftragsverarbeitung
          nach Art. 28 DSGVO.
        </p>
        <p className="m-0">
          Bei jedem Aufruf der Website verarbeitet der Hosting-Anbieter technische Zugriffsdaten: IP-Adresse,
          Datum und Uhrzeit des Zugriffs, aufgerufene URL, Referrer (die zuvor besuchte Seite, sofern Ihr Browser
          sie übermittelt) und User-Agent (Angaben zu Browser und Betriebssystem). Diese Daten werden verarbeitet,
          um die Website auszuliefern und ihre Sicherheit zu gewährleisten. Sie werden nur so lange gespeichert, wie es dafür erforderlich ist.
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
          Um zu erfahren, welche Seiten wie oft aufgerufen werden, nutze ich Umami. Umami betreibe ich selbst auf
          Servern der Scaleway SAS in der EU, mit der ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO besteht.
          Die Daten werden nicht an Dritte weitergegeben.
        </p>
        <p className="m-0">
          Die Messung findet ausschließlich auf dem Server statt. In Ihrem Browser wird dafür kein Skript geladen, es
          werden keine Cookies gesetzt und keine Informationen auf Ihrem Gerät gespeichert oder ausgelesen.
        </p>
        <p className="m-0">
          Bei jedem Seitenaufruf übermittelt der Server dieser Website an Umami die aufgerufene Seite, die zuvor
          besuchte Seite, Ihre Spracheinstellung und die Browserkennung (User-Agent), aus der Browser, Betriebssystem
          und Gerätetyp abgeleitet werden. Ihre IP-Adresse wird vorher gekürzt, bei IPv4 um das letzte Byte und bei IPv6
          auf die ersten 48 Bit. Die vollständige IP-Adresse erhält Umami nicht.
        </p>
        <p className="m-0">
          Aus der gekürzten IP-Adresse leitet Umami den ungefähren Standort ab (Land, Region, Stadt) und bildet zusammen
          mit der Browserkennung und einem monatlich wechselnden Schlüssel einen Hashwert, um Seitenaufrufe zu Besuchen
          zusammenzufassen. Die Daten sind damit pseudonymisiert. Ich führe sie nicht mit anderen Daten zusammen und
          werte sie nur zusammengefasst aus. Die Statistikdaten werden gespeichert, solange sie für die Auswertung
          erforderlich sind.
        </p>
        <p className="m-0">
          Sendet Ihr Browser das Signal „Do Not Track“ oder „Global Privacy Control“, findet keine Messung statt.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte Interesse liegt darin, die Nutzung der Website
          zu verstehen und sie zu verbessern. Sie können dieser Verarbeitung widersprechen.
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
          bearbeiten. E-Mails werden über Proton Mail der Proton AG, Schweiz, verarbeitet. Für die Schweiz hat die
          EU-Kommission ein angemessenes Datenschutzniveau festgestellt (Art. 45 DSGVO).
        </p>
        <p className="m-0">
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit Ihre Anfrage mit einem Vertrag oder
          vorvertraglichen Maßnahmen zusammenhängt, im Übrigen Art. 6 Abs. 1 lit. f DSGVO. Das berechtigte
          Interesse liegt in der Beantwortung Ihrer Anfrage. Ihre Anfrage lösche ich, sobald sie abschließend bearbeitet ist und keine gesetzlichen Aufbewahrungspflichten entgegenstehen.
        </p>
        <p className="m-0">
          WhatsApp wird von der WhatsApp Ireland Limited (Meta) betrieben. Die Nutzung ist freiwillig. Dabei
          können Daten auch in die USA übermittelt werden. Wenn Sie das nicht möchten, nutzen Sie bitte E-Mail
          oder Telefon.
        </p>
      </LegalSection>

      <LegalSection label="Links" heading="Links zu anderen Websites">
        <p className="m-0">
          Diese Website enthält Links zu externen Angeboten wie GitHub und LinkedIn. Es handelt sich um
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
    </LegalPage>
  );
}
