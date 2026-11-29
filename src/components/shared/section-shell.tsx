import { cn } from "@/lib/utils";
import { LABEL_CLASS, ROW_CLASS, ROW_CONTENT_CLASS, ROW_LABEL_CLASS } from "@/components/shared/layout";

type SectionShellProps = {
  label: string;
  children: React.ReactNode;
  labelAs?: "h2" | "p";
};

export const SectionShell = ({ label, children, labelAs = "h2" }: SectionShellProps): React.JSX.Element => {
  const Label = label && labelAs === "h2" ? "h2" : "p";

  return (
    <section className={cn(ROW_CLASS, "gap-y-3")}>
      <Label className={cn(LABEL_CLASS, ROW_LABEL_CLASS, "md:pt-[19px]")}>{label}</Label>
      <div className={cn(ROW_CONTENT_CLASS, "text-sub leading-[1.7] text-fg-body text-pretty")}>{children}</div>
    </section>
  );
};
