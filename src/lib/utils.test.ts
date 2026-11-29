import { describe, expect, it } from "vitest";
import { cn } from "@/lib/utils";

describe("cn", () => {
  it("merges classes", () => {
    expect(cn("p-2", "p-4", "text-white")).toContain("p-4");
  });

  it("keeps a font size token next to a text colour", () => {
    expect(cn("text-body text-fg-body", "mt-14")).toBe("text-body text-fg-body mt-14");
    expect(cn("text-meta", "text-label")).toBe("text-label");
  });
});
