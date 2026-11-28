import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HighlightedParagraph } from "@/components/shared/highlighted-paragraph";
import { highlightWords } from "@/lib/text-highlight";
import { parseProjectFile } from "@/server/content/parse";

const render = (markup: React.JSX.Element): HTMLElement => {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(markup);
  return container;
};

const visibleText = (element: Element | null | undefined): string | undefined => {
  if (!element) return undefined;
  const clone = element.cloneNode(true) as Element;
  clone.querySelectorAll(".sr-only").forEach((hidden) => hidden.remove());
  return clone.textContent ?? "";
};

const whyBuiltOf = (paragraph: string) =>
  parseProjectFile(
    "x.md",
    `---\ntitle: X\nsubtitle: Y\ndate: 2026-01\nstack: []\nlinks: []\n---\n## Context\n\nC.\n\n## Why I built it\n\n${paragraph}\n`
  ).whyBuilt[0];

describe("HighlightedParagraph", () => {
  it("renders an inline Markdown link as one external anchor around its animated words", () => {
    const container = render(
      <HighlightedParagraph paragraph={whyBuiltOf("Read the [decision log here](https://example.com/log), all of it.")} />
    );

    const anchors = container.querySelectorAll("a");
    expect(anchors).toHaveLength(1);
    expect(anchors[0].getAttribute("href")).toBe("https://example.com/log");
    expect(anchors[0].getAttribute("target")).toBe("_blank");
    expect(anchors[0].getAttribute("rel")).toBe("noreferrer");
    expect(Array.from(anchors[0].querySelectorAll("[data-word]"), (word) => word.textContent)).toEqual([
      "decision",
      "log",
      "here"
    ]);
    expect(anchors[0].querySelector(".sr-only")?.textContent).toBe(" (opens in a new tab)");
    expect(visibleText(container)).toBe("Read the decision log here, all of it.");
    expect(container.querySelectorAll("[data-word]")).toHaveLength(9);
    const glued = anchors[0].parentElement;
    expect(glued?.className).toBe("whitespace-nowrap");
    expect(visibleText(glued)).toBe("decision log here,");
  });

  it("splits plain paragraphs into the same words and highlights as before", () => {
    const text = "Every workout app I tried felt like a CRM for gym bros, so I built one that stays out of the way.";
    const container = render(<HighlightedParagraph paragraph={whyBuiltOf(text)} />);

    const words = Array.from(container.querySelectorAll("[data-word]"));
    expect(words.map((word) => word.textContent)).toEqual(text.split(" "));
    expect(words.map((word) => word.classList.contains("text-accent"))).toEqual(highlightWords(text.split(" ")));
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toBe(text);
  });
});
