import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import {
  FIXTURE_EARLIER,
  FIXTURE_STACK,
  fixtureNote,
  fixtureProject,
  writeContentFixture
} from "@/server/content/test-fixture";

vi.mock("@/server/github", () => ({ getLastMainCommit: async () => null }));

const BASE_CONTENT = {
  "stack.yml": FIXTURE_STACK,
  "earlier.yml": FIXTURE_EARLIER,
  "projects/velve.md": fixtureProject("Velve", "2026-09", "section: focus\nlead: true\n"),
  "projects/velve-auth.md": fixtureProject("Velve Auth", "2026-09", "section: focus\n"),
  "projects/score.md": fixtureProject("Score", "2026-08")
};

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "homepage-test-"));
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.resetModules();
});

const renderHomepage = async (): Promise<Document> => {
  const { Homepage } = await import("@/components/sections/homepage");
  return renderToDocument(<Homepage />);
};

const accessibleText = (node: Element): string => {
  const copy = node.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden]").forEach((hidden) => hidden.remove());
  return copy.textContent ?? "";
};

const mainHeadings = (document: Document): string[] =>
  Array.from(document.querySelectorAll("main h2, main h3, main h4")).map((node) => `${node.tagName} ${accessibleText(node)}`);

describe("Homepage", () => {
  it("shows the lead with its related project, then projects and earlier, and no notes without notes", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    expect(mainHeadings(document)).toEqual(["H2 Velve", "H3 Velve Auth", "H2 Projects", "H3 Score"]);
    expect(document.querySelector("#notes")).toBeNull();
    expect(document.querySelector('a[href^="/notes/"]')).toBeNull();
  });

  it("nests the other focus projects inside the lead entry and links every title to its case study", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const lead = document.querySelector("#project-velve")?.closest("article");
    expect(lead?.querySelector("#project-velve-auth h3 a")?.getAttribute("href")).toBe("/projects/velve-auth");
    expect(document.querySelector("#project-score h3 a")?.getAttribute("href")).toBe("/projects/score");
  });

  it("shows earlier projects as one line of GitHub links", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const earlier = document.querySelector("#earlier");
    expect(earlier?.tagName).toBe("P");
    expect(accessibleText(earlier as Element)).toBe("Earlier: Loop on GitHub (opens in a new tab)");
    expect(earlier?.querySelector("a")?.getAttribute("href")).toBe("https://github.com/example/loop");
  });

  it("links the profiles in the intro with accessible names", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const links = Array.from(document.querySelectorAll("header li a"), (link) => [accessibleText(link), link.getAttribute("href")]);
    expect(links).toEqual([
      ["GitHub (opens in a new tab)", "https://github.com/justthatrandomcoder"],
      ["LinkedIn (opens in a new tab)", "https://linkedin.com/in/julius-gr/"],
      ["Email", "mailto:me@juliusgrimm.dev"],
      ["WhatsApp (opens in a new tab)", "https://wa.me/4917661028522"],
      ["Levo Studio (opens in a new tab)", "https://levo-studio.com"]
    ]);
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("h1")?.textContent).toBe("Julius Grimm");
  });

  it("lists notes newest first as the build log under the lead", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "notes/older.md": fixtureNote("Older", "2026-10-01"),
      "notes/newer.md": fixtureNote("Newer", "2026-11-02")
    });
    const document = await renderHomepage();

    expect(mainHeadings(document).slice(2, 6)).toEqual(["H3 Building Velve", "H4 Newer", "H4 Older", "H2 Projects"]);
    expect(document.querySelector("#notes")?.closest("article")?.getAttribute("aria-labelledby")).toBe("project-velve-title");
    const firstNote = document.querySelector("#notes li");
    expect(firstNote?.querySelector("a")?.getAttribute("href")).toBe("/notes/newer");
    expect(firstNote?.querySelector("time")?.getAttribute("datetime")).toBe("2026-11-02");
    expect(firstNote?.querySelector("time")?.textContent).toBe("02 / 11 / 2026");
    expect(firstNote?.textContent).toContain("Summary of Newer.");
  });
});
