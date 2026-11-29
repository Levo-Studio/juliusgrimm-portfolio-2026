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
  it("shows focus, maintained and earlier, and no notes section without notes", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    expect(mainHeadings(document)).toEqual(["H2 Focus", "H3 Velve", "H4 Velve Auth", "H2 Maintained", "H3 Score", "H2 Earlier"]);
    expect(document.querySelector("#notes")).toBeNull();
    expect(document.querySelector('a[href^="/notes/"]')).toBeNull();
  });

  it("nests the other focus projects inside the lead entry", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const lead = document.querySelector("#project-velve")?.closest("article");
    expect(lead?.querySelector("#project-velve-auth h4 a")?.getAttribute("href")).toBe("/projects/velve-auth");
    expect(document.querySelector("#project-score h3 a")?.getAttribute("href")).toBe("/projects/score");
  });

  it("lists earlier projects with a GitHub link", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const link = document.querySelector<HTMLAnchorElement>('#earlier a[href="https://github.com/example/loop"]');
    expect(link?.textContent).toBe("GitHub: Loop (opens in a new tab)");
    expect(document.querySelector("#earlier li")?.textContent).toContain("Timer.");
  });

  it("lists notes newest first between focus and maintained", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "notes/older.md": fixtureNote("Older", "2026-10-01"),
      "notes/newer.md": fixtureNote("Newer", "2026-11-02")
    });
    const document = await renderHomepage();

    expect(mainHeadings(document).slice(3, 6)).toEqual(["H2 Notes", "H3 Newer", "H3 Older"]);
    const firstNote = document.querySelector("#notes li");
    expect(firstNote?.querySelector("a")?.getAttribute("href")).toBe("/notes/newer");
    expect(firstNote?.querySelector("time")?.getAttribute("datetime")).toBe("2026-11-02");
    expect(firstNote?.querySelector("time")?.textContent).toBe("02 / 11 / 2026");
    expect(firstNote?.textContent).toContain("Summary of Newer.");
  });
});
