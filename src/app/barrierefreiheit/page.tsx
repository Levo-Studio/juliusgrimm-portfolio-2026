import type { Metadata } from "next";
import { LegalPage, legalPageMetadata } from "@/components/legal/legal-page";
import { LegalSection } from "@/components/legal/legal-section";
import { TextLink } from "@/components/shared/text-link";
import { contactEmail, contactEmailHref } from "@/lib/contact";
import { AuditStatus } from "./audit-status";

const title = "Accessibility";
const description = "Accessibility statement (Erklärung zur Barrierefreiheit) for juliusgrimm.dev: target standard, measures in place and how to report barriers.";

export const metadata: Metadata = legalPageMetadata({ title, description, path: "/barrierefreiheit" });

export default function BarrierefreiheitPage(): React.JSX.Element {
  return (
    <LegalPage heading="Accessibility" intro="What is in place, and how to report barriers." updated="Nov 2026">
      <LegalSection label="Scope">
        <p>
          This statement applies to the website juliusgrimm.dev. It is a personal website that does not fall under the German Accessibility
          Strengthening Act (Barrierefreiheitsstärkungsgesetz, BFSG). This statement is made voluntarily.
        </p>
      </LegalSection>

      <LegalSection label="Standard">
        <p>The goal is conformance with the Web Content Accessibility Guidelines (WCAG) 2.1, conformance level AA.</p>
      </LegalSection>

      <LegalSection label="Measures">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>
            If the “Reduce motion” setting (prefers-reduced-motion) is active in your operating system or browser, fade-in animations are not
            played and transitions are switched off.
          </li>
          <li>All content is visible without JavaScript as well.</li>
          <li>All links are reachable with the keyboard and show a clearly visible focus outline when operated by keyboard.</li>
          <li>A link at the top of the page (“Skip to content”) becomes visible when using the keyboard and jumps straight to the main content.</li>
          <li>Header, main content and footer are marked up as separate page regions.</li>
          <li>Every page has exactly one main heading; longer pages are structured with subheadings.</li>
          <li>The language of the pages is declared in the HTML.</li>
          <li>Text reaches a contrast ratio of at least 4.5:1. Links in body text are also underlined.</li>
          <li>Links that open in a new tab announce this to screen readers.</li>
          <li>At 200 % zoom and at a width of 320 CSS pixels, the content adapts without horizontal scrolling.</li>
          <li>Purely decorative graphics are hidden from screen readers.</li>
        </ul>
      </LegalSection>

      <AuditStatus />

      <LegalSection label="Feedback">
        <p>
          If you notice barriers on this website, you can report them by email to <TextLink href={contactEmailHref}>{contactEmail}</TextLink>.
          Please describe on which page and with which content the problem occurs.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
