import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AboutText } from "@/components/sections/about-text";

describe("AboutText highlighting", () => {
  it("highlights single *words* and *multi-word phrases* without the asterisks", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(
      <AboutText>{"I am a *professional overthinker* who *ships* things."}</AboutText>
    );

    const highlighted = Array.from(container.querySelectorAll(".text-accent"), (node) => node.textContent);
    expect(highlighted).toEqual(["professional", "overthinker", "ships"]);
    expect(container.textContent).toBe("I am a professional overthinker who ships things.");
  });
});
