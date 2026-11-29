type SectionProps = {
  label?: React.ReactNode;
  labelAs?: "h2" | "p";
  id?: string;
  className?: string;
  bodyAs?: "div" | "article";
  narrow?: boolean;
  children: React.ReactNode;
};

export const Section = ({
  label,
  labelAs: Label = "h2",
  id,
  className = "",
  bodyAs: Body = "div",
  narrow = false,
  children
}: SectionProps): React.JSX.Element => (
  <section id={id} className={`section ${className}`}>
    {label ? <Label className="section-label">{label}</Label> : <div aria-hidden className="section-spacer" />}
    <Body className={narrow ? "section-body max-w-160" : "section-body"}>{children}</Body>
  </section>
);
