import { SectionShell } from "@/components/shared/section-shell";

type LegalSectionProps = {
  label: string;
  heading: string;
  children: React.ReactNode;
};

export const legalLinkClass = "text-accent underline decoration-accent/40 decoration-1 underline-offset-4 hover:decoration-accent";

export const LegalSection = ({ label, heading, children }: LegalSectionProps): React.JSX.Element => (
  <SectionShell label={label} labelAs="p">
    <div lang="de" className="flex flex-col gap-[18px]">
      <h2 className="m-0 text-heading text-fg">{heading}</h2>
      {children}
    </div>
  </SectionShell>
);
