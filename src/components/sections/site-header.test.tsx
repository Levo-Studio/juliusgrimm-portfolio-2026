import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { fixtureNote, fixtureProject, writeContentFixture } from "@/server/content/test-fixture";

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "site-header-test-"));
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.resetModules();
});

const navLinks = async (): Promise<string[][]> => {
  const { SiteHeader } = await import("@/components/sections/site-header");
  const document = await renderToDocument(<SiteHeader />);
  return Array.from(document.querySelectorAll("header nav a"), (link) => [link.textContent ?? "", link.getAttribute("href") ?? ""]);
};

describe("SiteHeader", () => {
  it("links the homepage sections that exist, naming the focus link after the lead project", async () => {
    writeContentFixture(root, {
      "projects/velve.md": fixtureProject("Velve", "2026-09", "section: focus\nlead: true\n"),
      "projects/score.md": fixtureProject("Score", "2026-08"),
      "notes/first.md": fixtureNote("First", "2026-11-02")
    });

    expect(await navLinks()).toEqual([
      ["Velve", "/#focus"],
      ["Notes", "/#notes"],
      ["Projects", "/#projects"]
    ]);
  });

  it("leaves out the notes link without notes", async () => {
    writeContentFixture(root, {
      "projects/velve.md": fixtureProject("Velve", "2026-09", "section: focus\nlead: true\n"),
      "projects/score.md": fixtureProject("Score", "2026-08")
    });

    expect(await navLinks()).toEqual([
      ["Velve", "/#focus"],
      ["Projects", "/#projects"]
    ]);
  });

  it("links home through a text tile drawn in the theme colours", async () => {
    writeContentFixture(root, { "projects/score.md": fixtureProject("Score", "2026-08") });
    const { SiteHeader } = await import("@/components/sections/site-header");
    const document = await renderToDocument(<SiteHeader />);

    const home = document.querySelector('header a[href="/"]');
    expect(home?.getAttribute("aria-label")).toBe("Home");
    expect(home?.querySelector("img")).toBeNull();
    expect(home?.textContent?.trim()).toBe(">_");
    expect(home?.querySelector("span")?.className).toContain("bg-fg");
    expect(home?.querySelector("span")?.className).toContain("text-bg");
  });
});
