import { NewTabHint } from "@/components/shared/new-tab-hint";
import type { Paragraph } from "@/types/project";

const LINK_CLASS = "text-accent underline decoration-accent/40 decoration-1 underline-offset-4 hover:decoration-accent";
const CODE_CLASS = "box-decoration-clone rounded-[5px] bg-surface px-1.5 py-0.5 font-mono text-code text-fg";

const Segment = ({ segment }: { segment: Paragraph[number] }): React.JSX.Element => {
  if (segment.href?.startsWith("mailto:")) {
    return (
      <a href={segment.href} className={LINK_CLASS}>
        {segment.text}
      </a>
    );
  }
  if (segment.href) {
    return (
      <a href={segment.href} target="_blank" rel="noreferrer" className={LINK_CLASS}>
        {segment.text}
        <NewTabHint />
      </a>
    );
  }
  if (segment.format === "code") return <code className={CODE_CLASS}>{segment.text}</code>;
  if (segment.format === "strong") return <strong className="font-medium text-fg">{segment.text}</strong>;
  return <>{segment.text}</>;
};

export const InlineText = ({ paragraph }: { paragraph: Paragraph }): React.JSX.Element => (
  <>
    {paragraph.map((segment, index) => (
      <Segment key={index} segment={segment} />
    ))}
  </>
);
