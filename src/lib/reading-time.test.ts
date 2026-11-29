import { describe, expect, it } from "vitest";
import { readingMinutes } from "@/lib/reading-time";
import type { NoteBlock } from "@/types/project";

const paragraph = (words: number): NoteBlock => ({
  kind: "paragraph",
  paragraph: [{ text: Array.from({ length: words }, () => "word").join(" "), href: null }]
});

describe("readingMinutes", () => {
  it("divides the words by 230 and rounds up", () => {
    expect(readingMinutes([paragraph(230)])).toBe(1);
    expect(readingMinutes([paragraph(231)])).toBe(2);
    expect(readingMinutes([paragraph(200), { kind: "list", items: [[{ text: "one two three", href: null }]] }, paragraph(30)])).toBe(2);
  });

  it("counts headings, quotes and code and never says zero", () => {
    expect(readingMinutes([{ kind: "heading", text: "Hi" }])).toBe(1);
    expect(readingMinutes([{ kind: "code", code: Array.from({ length: 461 }, () => "x").join("\n") }])).toBe(3);
    expect(readingMinutes([{ kind: "quote", paragraph: [{ text: "a b", href: null }] }])).toBe(1);
  });
});
