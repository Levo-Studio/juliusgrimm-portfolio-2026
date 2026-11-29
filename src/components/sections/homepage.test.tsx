import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { fixtureNote, fixtureProject, writeContentFixture } from "@/server/content/test-fixture";

vi.mock("@/server/github", () => ({ getLastMainCommit: async () => null }));

const BASE_CONTENT = {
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
  vi.unstubAllEnvs();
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
  it("shows the lead with its related project, then the projects, and no notes without notes", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    expect(mainHeadings(document)).toEqual(["H2 Focus", "H3 Velve", "H3 Velve Auth", "H2 Projects", "H3 Score"]);
    expect(document.querySelector("#notes")).toBeNull();
    expect(document.querySelector("main")?.textContent).not.toContain("Earlier");
    expect(document.querySelector('a[href^="/notes/"]')).toBeNull();
  });

  it("lists the lead first in the focus section with the other focus projects after it and links every title to its case study", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const focus = Array.from(document.querySelectorAll("#focus article"), (entry) => entry.id);
    expect(focus).toEqual(["project-velve", "project-velve-auth"]);
    expect(document.querySelector("#project-velve h3 a")?.getAttribute("href")).toBe("/projects/velve");
    expect(document.querySelector("#project-velve-auth h3 a")?.getAttribute("href")).toBe("/projects/velve-auth");
    expect(document.querySelector("#project-score h3 a")?.getAttribute("href")).toBe("/projects/score");
    expect(document.querySelector("#project-score time")?.textContent).toBe("08 / 2026");
  });

  it("shows icons and line icon links only for the focus projects", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "projects/velve.md": fixtureProject("Velve", "2026-09", "section: focus\nlead: true\n").replace(
        "links: []",
        "links:\n  - label: GitHub\n    url: https://github.com/velve-dev\n  - label: \"@velve/auth on npm\"\n    url: https://www.npmjs.com/package/@velve/auth"
      )
    });
    const document = await renderHomepage();

    const links = Array.from(document.querySelectorAll("#project-velve li a"), (link) => [
      link.getAttribute("aria-label"),
      link.getAttribute("href"),
      link.textContent
    ]);
    expect(links).toEqual([
      ["GitHub (opens in a new tab)", "https://github.com/velve-dev", ""],
      ["@velve/auth on npm (opens in a new tab)", "https://www.npmjs.com/package/@velve/auth", ""]
    ]);
    expect(document.querySelectorAll("#focus h3 [aria-hidden]")).toHaveLength(2);
    expect(document.querySelectorAll("#projects [aria-hidden]")).toHaveLength(0);
  });

  it("links the profiles in the intro with accessible names", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const links = Array.from(document.querySelectorAll('section[aria-labelledby="name"] li a'), (link) => [
      link.getAttribute("aria-label"),
      link.getAttribute("href")
    ]);
    expect(links).toEqual([
      ["GitHub (opens in a new tab)", "https://github.com/justthatrandomcoder"],
      ["LinkedIn (opens in a new tab)", "https://linkedin.com/in/julius-gr/"],
      ["Email", "mailto:me@juliusgrimm.dev"],
      ["WhatsApp (opens in a new tab)", "https://wa.me/4917661028522"]
    ]);
    const handle = document.querySelector('section[aria-labelledby="name"] a:not(li a)');
    expect(handle?.textContent).toContain("@levo-studio");
    expect(handle?.getAttribute("href")).toBe("https://levo-studio.com");
    expect(document.querySelectorAll("h1")).toHaveLength(1);
    expect(document.querySelector("h1")?.textContent).toBe("Julius Grimm");
  });

  it("lists notes newest first in their own section between focus and projects", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "notes/older.md": fixtureNote("Older", "2026-10-01"),
      "notes/newer.md": fixtureNote("Newer", "2026-11-02")
    });
    const document = await renderHomepage();

    expect(mainHeadings(document).slice(3, 7)).toEqual(["H2 Notes", "H3 Newer", "H3 Older", "H2 Projects"]);
    expect(document.querySelector("#notes")?.closest("article")).toBeNull();
    const firstNote = document.querySelector("#notes article");
    expect(firstNote?.querySelector("h3 a")?.getAttribute("href")).toBe("/notes/newer");
    expect(firstNote?.querySelector("time")?.getAttribute("datetime")).toBe("2026-11-02");
    expect(firstNote?.querySelector("p")?.textContent).toBe("02 / 11 / 2026 · 1 min read");
    expect(firstNote?.textContent).toContain("Summary of Newer.");
    const readLink = Array.from(firstNote?.querySelectorAll("a") ?? []).at(-1);
    expect(readLink?.getAttribute("href")).toBe("/notes/newer");
    expect(accessibleText(readLink as Element)).toBe("Read the note: Newer");
  });

  it("renders no Notes section when every note is a draft", async () => {
    vi.stubEnv("NODE_ENV", "production");
    writeContentFixture(root, { ...BASE_CONTENT, "notes/draft.md": fixtureNote("Draft", "2026-11-02", "draft: true\n") });
    const document = await renderHomepage();

    expect(mainHeadings(document)).toEqual(["H2 Focus", "H3 Velve", "H3 Velve Auth", "H2 Projects", "H3 Score"]);
    expect(document.querySelector("#notes")).toBeNull();
    expect(document.querySelector('a[href^="/notes/"]')).toBeNull();
  });

  it("previews a draft marked as such in next dev", async () => {
    vi.stubEnv("NODE_ENV", "development");
    writeContentFixture(root, { ...BASE_CONTENT, "notes/draft.md": fixtureNote("Draft", "2026-11-02", "draft: true\n") });
    const document = await renderHomepage();

    expect(document.querySelector("#notes article p")?.textContent).toBe("02 / 11 / 2026 · 1 min read · Draft");
  });
});
