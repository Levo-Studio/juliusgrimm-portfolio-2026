import { cn } from "@/lib/utils";

type SectionShellProps = {
  label: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
  reveal?: boolean;
  labelAs?: "h2" | "p";
};

export const SectionShell = ({
  label,
  children,
  className,
  id,
  reveal = true,
  labelAs = "h2"
}: SectionShellProps): React.JSX.Element => {
  const Label = label && labelAs === "h2" ? "h2" : "p";

  return (
    <section
      id={id}
      {...(reveal ? { "data-reveal": "" } : {})}
      className={cn("grid grid-cols-1 gap-x-10 gap-y-3 lg:grid-cols-[136px_minmax(0,1fr)]", className)}
    >
      <Label className="m-0 font-mono text-[12px] font-medium uppercase leading-[1.6] tracking-[0.14em] text-fg-muted md:pt-[4px]">
        {label}
      </Label>
      <div className="min-w-0">{children}</div>
    </section>
  );
};
