import { LegalSection } from "@/app/datenschutz/legal-section";

export const AuditStatus = (): React.JSX.Element => (
  <LegalSection label="Status" heading="Stand der Vereinbarkeit">
    <p className="m-0">
      Diese Website wird derzeit auf Barrierefreiheit geprüft. Nach Abschluss der Prüfung werden hier das Ergebnis
      gemessen an WCAG 2.1 Stufe AA, bekannte Einschränkungen sowie Datum und Methode der Prüfung veröffentlicht.
    </p>
  </LegalSection>
);
