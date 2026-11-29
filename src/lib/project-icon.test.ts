import { describe, expect, it } from "vitest";
import { LINE_ICONS } from "@/lib/line-icons";
import { getLinkIcon, getProjectSiteUrl } from "@/lib/project-icon";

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

describe("getLinkIcon", () => {
  it("draws GitHub links as GitHub, npm packages as a package and everything else as a globe", () => {
    expect(getLinkIcon("https://github.com/velve-dev/velve-auth")).toBe(LINE_ICONS.github);
    expect(getLinkIcon("https://www.npmjs.com/package/@velve/auth")).toBe(LINE_ICONS.package);
    expect(getLinkIcon("https://velve.dev")).toBe(LINE_ICONS.globe);
    expect(getLinkIcon("https://gitlab.com/a/b")).toBe(LINE_ICONS.globe);
  });
});
