import { LegalSection } from "@/components/legal/legal-section";

export const AuditStatus = (): React.JSX.Element => (
  <LegalSection label="Status">
    <p>
      This website fully conforms to the Web Content Accessibility Guidelines (WCAG) 2.1, conformance level AA. There are currently no known
      barriers.
    </p>
    <p>
      This is based on a self-assessment from November 2026, which covered every page of the website: the homepage, all project pages, the
      legal notice, the privacy policy, this statement and the error page.
    </p>
    <ul className="flex list-disc flex-col gap-2 pl-5">
      <li>
        Automated testing with axe against the WCAG 2.1 criteria of levels A and AA, in desktop and mobile widths. This test runs
        automatically with every change to the code, and a new version only goes online if it passes.
      </li>
      <li>
        Manual testing of operation with the keyboard alone: order, visible focus on every control, no keyboard traps and the link to the
        main content.
      </li>
      <li>
        Manual review of the HTML that screen readers rely on: page regions, heading structure, language attributes, link purposes, text
        alternatives and the name and state of buttons.
      </li>
      <li>
        Zoom to 200 %, display at a width of 320 CSS pixels without horizontal scrolling, increased line, word and letter spacing, the
        “Reduce motion” setting and the colour contrasts.
      </li>
    </ul>
    <p>
      Testing was done in the Chromium browser. Screen readers themselves, such as VoiceOver or NVDA, were not tested; what was reviewed is
      the code these programs evaluate.
    </p>
  </LegalSection>
);
