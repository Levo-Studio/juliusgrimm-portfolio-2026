import { LABEL_CLASS, ROW_CLASS, ROW_CONTENT_CLASS, ROW_LABEL_CLASS } from "@/components/shared/layout";
import { cn } from "@/lib/utils";

type PageHeadingProps = {
  label: string;
  heading: string;
  intro: string;
  labelClassName?: string;
  children?: React.ReactNode;
};

export const PageHeading = ({ label, heading, intro, labelClassName, children }: PageHeadingProps): React.JSX.Element => (
  <div className={cn(ROW_CLASS, "mt-8 gap-y-4 md:mt-12")}>
    <p className={cn(LABEL_CLASS, ROW_LABEL_CLASS, "md:pt-[22px]", labelClassName)}>{label}</p>
    <div className={ROW_CONTENT_CLASS}>
      <h1 className="m-0 text-title">{heading}</h1>
      <p className="m-0 mt-[18px] text-lead leading-[1.5] text-fg-muted">{intro}</p>
      {children}
    </div>
  </div>
);
