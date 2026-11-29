import { TextLink } from "@/components/shared/text-link";
import type { Paragraph } from "@/types/project";

const CODE_CLASS = "box-decoration-clone rounded border border-line bg-surface px-[5px] py-px font-mono text-sm";

const Segment = ({ segment }: { segment: Paragraph[number] }): React.JSX.Element => {
  if (segment.href) return <TextLink href={segment.href}>{segment.text}</TextLink>;
  if (segment.format === "code") return <code className={CODE_CLASS}>{segment.text}</code>;
  if (segment.format === "strong") return <strong className="font-medium">{segment.text}</strong>;
  return <>{segment.text}</>;
};

export const InlineText = ({ paragraph }: { paragraph: Paragraph }): React.JSX.Element => (
  <>
    {paragraph.map((segment, index) => (
      <Segment key={index} segment={segment} />
    ))}
  </>
);

export const Paragraphs = ({ paragraphs }: { paragraphs: Paragraph[] }): React.JSX.Element => (
  <div className="stack">
    {paragraphs.map((paragraph, index) => (
      <p key={index}>
        <InlineText paragraph={paragraph} />
      </p>
    ))}
  </div>
);

export const BulletList = ({ items }: { items: Paragraph[] }): React.JSX.Element => (
  <ul className="list-disc pl-5">
    {items.map((item, index) => (
      <li key={index}>
        <InlineText paragraph={item} />
      </li>
    ))}
  </ul>
);
