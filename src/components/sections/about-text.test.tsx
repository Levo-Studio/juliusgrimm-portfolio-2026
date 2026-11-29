import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AboutText } from "@/components/sections/about-text";

describe("AboutText highlighting", () => {
  it("highlights single *words* and *multi-word phrases* without the asterisks", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(
      <AboutText>{"I am a *professional overthinker* who *ships* things."}</AboutText>
    );

    const words = Array.from(container.querySelectorAll("[data-word]")).map((node) => [
      node.textContent,
      node.classList.contains("text-accent")
    ]);
    expect(words).toEqual([
      ["I", false],
      ["am", false],
      ["a", false],
      ["professional", true],
      ["overthinker", true],
      ["who", false],
      ["ships", true],
      ["things.", false]
    ]);
    expect(container.textContent).toBe("I am a professional overthinker who ships things.");
  });
});
