import { describe, expect, it } from "vitest";
import { getProjectSiteUrl } from "@/lib/project-icon";

const link = (url: string) => ({ label: "x", url });

describe("getProjectSiteUrl", () => {
  it("takes the first link that is not a repository host", () => {
    expect(getProjectSiteUrl([link("https://github.com/a/b"), link("https://velve.dev"), link("https://www.npmjs.com/x")]))
      .toBe("https://velve.dev");
  });

  it("returns null when every link is a repository", () => {
    expect(getProjectSiteUrl([link("https://github.com/a/b"), link("https://gitlab.com/a/b")])).toBeNull();
  });

  it("returns null without links", () => {
    expect(getProjectSiteUrl([])).toBeNull();
  });
});
