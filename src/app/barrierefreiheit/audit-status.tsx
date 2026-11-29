import { LegalSection } from "@/components/legal/legal-section";

export const AuditStatus = (): React.JSX.Element => (
  <LegalSection label="Status" heading="Stand der Vereinbarkeit">
    <p className="m-0">
      Diese Website ist mit den Web Content Accessibility Guidelines (WCAG) 2.1, Konformitätsstufe AA, vollständig
      vereinbar. Bekannte Barrieren gibt es derzeit nicht.
    </p>
    <p className="m-0">
      Grundlage ist eine Selbstbewertung vom November 2026. Dabei wurden alle Seiten der Website geprüft: die
      Startseite, alle Projektseiten, Impressum, Datenschutzerklärung, diese Erklärung und die Fehlerseite.
    </p>
    <ul className="m-0 flex list-disc flex-col gap-2 pl-5">
      <li>
        Automatisierte Prüfung mit axe gegen die WCAG-2.1-Kriterien der Stufen A und AA, jeweils im hellen und im
        dunklen Farbschema, in Desktop- und Mobilbreite. Diese Prüfung läuft bei jeder Änderung am Code
        automatisch, und eine neue Version geht nur online, wenn sie bestanden ist.
      </li>
      <li>
        Manuelle Prüfung der Bedienung allein mit der Tastatur: Reihenfolge, sichtbarer Fokus auf jedem
        Bedienelement, keine Tastaturfallen und der Link zum Hauptinhalt.
      </li>
      <li>
        Manuelle Prüfung des für Screenreader maßgeblichen HTML-Codes: Seitenbereiche, Überschriftenstruktur,
        Sprachangaben, Linkzwecke, Textalternativen sowie Name und Zustand der Schaltflächen.
      </li>
      <li>
        Vergrößerung auf 200 %, Darstellung bei 320 CSS-Pixeln Breite ohne horizontales Scrollen, erhöhte Zeilen-,
        Wort- und Zeichenabstände, die Einstellung „Bewegung reduzieren“ sowie die Farbkontraste in beiden
        Farbschemata.
      </li>
    </ul>
    <p className="m-0">
      Geprüft wurde im Browser Chromium. Ein Test mit Screenreadern selbst, etwa VoiceOver oder NVDA, hat nicht
      stattgefunden; geprüft wurde der Code, den diese Programme auswerten.
    </p>
    <p className="m-0">
      Die Zeichengrafik im Kopfbereich der Startseite hat bewusst einen geringen Kontrast. Sie ist rein dekorativ,
      enthält keine Information, ist für Screenreader ausgeblendet und deshalb von der Kontrastanforderung
      ausgenommen.
    </p>
  </LegalSection>
);
