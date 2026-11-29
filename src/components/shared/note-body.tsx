import { BulletList, InlineText } from "@/components/shared/inline-text";
import type { NoteBlock } from "@/types/project";

const Block = ({ block }: { block: NoteBlock }): React.JSX.Element => {
  if (block.kind === "heading") return <h2 className="text-base font-medium">{block.text}</h2>;
  if (block.kind === "list") return <BulletList items={block.items} />;
  if (block.kind === "code") {
    return (
      <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-line bg-surface px-4 py-3.5 font-mono text-sm leading-[22px]">
        <code>{block.code}</code>
      </pre>
    );
  }
  if (block.kind === "quote") {
    return (
      <blockquote className="border-l-2 border-accent pl-4">
        <InlineText paragraph={block.paragraph} />
      </blockquote>
    );
  }
  return (
    <p>
      <InlineText paragraph={block.paragraph} />
    </p>
  );
};

export const NoteBody = ({ blocks }: { blocks: NoteBlock[] }): React.JSX.Element => (
  <div className="prose mt-8">
    {blocks.map((block, index) => (
      <Block key={index} block={block} />
    ))}
  </div>
);
