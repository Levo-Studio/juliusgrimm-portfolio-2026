import { paragraphPlainText } from "@/lib/paragraph-words";
import type { NoteBlock } from "@/types/project";

const WORDS_PER_MINUTE = 230;

const blockText = (block: NoteBlock): string => {
  if (block.kind === "heading") return block.text;
  if (block.kind === "paragraph") return paragraphPlainText(block.paragraph);
  if (block.kind === "list") return block.items.map(paragraphPlainText).join(" ");
  return block.code;
};

const wordCount = (blocks: NoteBlock[]): number => blocks.map(blockText).join(" ").split(/\s+/).filter(Boolean).length;

export const readTime = (blocks: NoteBlock[]): string => `${Math.max(1, Math.ceil(wordCount(blocks) / WORDS_PER_MINUTE))} min read`;
