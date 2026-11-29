import { Section } from "@/components/shared/section";

type LegalSectionProps = {
  label?: string;
  children: React.ReactNode;
};

export const LegalSection = ({ label, children }: LegalSectionProps): React.JSX.Element => (
  <Section label={label} narrow>
    <div className="stack">{children}</div>
  </Section>
);
