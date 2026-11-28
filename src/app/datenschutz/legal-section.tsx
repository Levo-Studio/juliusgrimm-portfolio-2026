import { SectionShell } from "@/components/shared/section-shell";

type LegalSectionProps = {
  label: string;
  heading: string;
  children: React.ReactNode;
};

export const legalLinkClass =
  "text-accent underline decoration-accent/40 decoration-1 underline-offset-[3px] transition-colors hover:decoration-accent";

export const LegalSection = ({ label, heading, children }: LegalSectionProps): React.JSX.Element => (
  <SectionShell label={label} labelAs="p">
    <div lang="de" className="flex flex-col gap-[18px] text-[15px] leading-[1.68] text-fg-body text-pretty md:text-[16px]">
      <h2 className="m-0 text-[15px] font-medium leading-[1.5] text-fg md:text-[16px]">{heading}</h2>
      {children}
    </div>
  </SectionShell>
);
