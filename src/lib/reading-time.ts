import { paragraphPlainText } from "@/lib/paragraph-words";
import type { NoteBlock } from "@/types/project";

const WORDS_PER_MINUTE = 230;

const blockText = (block: NoteBlock): string => {
  if (block.kind === "heading") return block.text;
  if (block.kind === "code") return block.code;
  if (block.kind === "list") return block.items.map(paragraphPlainText).join(" ");
  return paragraphPlainText(block.paragraph);
};

const wordCount = (text: string): number => text.split(/\s+/).filter(Boolean).length;

export const readingMinutes = (blocks: NoteBlock[]): number =>
  Math.max(1, Math.ceil(wordCount(blocks.map(blockText).join(" ")) / WORDS_PER_MINUTE));
