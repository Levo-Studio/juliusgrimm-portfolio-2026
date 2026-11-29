import { describe, expect, it } from "vitest";
import { readTime } from "@/lib/read-time";
import type { NoteBlock } from "@/types/project";

const words = (count: number): string => Array.from({ length: count }, () => "word").join(" ");

const paragraph = (text: string): NoteBlock => ({ kind: "paragraph", paragraph: [{ text, href: null }] });

describe("readTime", () => {
  it("rounds 230 words per minute up", () => {
    expect(readTime([paragraph(words(230))])).toBe("1 min read");
    expect(readTime([paragraph(words(231))])).toBe("2 min read");
  });

  it("counts headings, list items and code", () => {
    const blocks: NoteBlock[] = [
      { kind: "heading", text: words(100) },
      { kind: "list", items: [[{ text: words(100), href: null }]] },
      { kind: "code", code: words(31) }
    ];
    expect(readTime(blocks)).toBe("2 min read");
  });

  it("never shows zero minutes", () => {
    expect(readTime([paragraph("Short.")])).toBe("1 min read");
  });
});
