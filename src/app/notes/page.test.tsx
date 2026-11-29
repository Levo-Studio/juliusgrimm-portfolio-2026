import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { fixtureNote, writeContentFixture } from "@/server/content/test-fixture";

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "notes-page-test-"));
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("writing index", () => {
  it("groups the notes by year, newest first, under one h1 with the RSS feed", async () => {
    writeContentFixture(root, {
      "notes/old.md": fixtureNote("Old", "2025-12-30"),
      "notes/new.md": fixtureNote("New", "2026-11-02"),
      "notes/mid.md": fixtureNote("Mid", "2026-01-15")
    });
    const { default: NotesPage } = await import("@/app/notes/page");
    const document = await renderToDocument(<NotesPage />);

    expect(Array.from(document.querySelectorAll("h1"), (node) => node.textContent)).toEqual(["Writing"]);
    expect(document.querySelector('main a[href="/rss.xml"]')?.textContent).toBe("RSS feed");
    const years = Array.from(document.querySelectorAll("main h2"), (heading) => [
      heading.textContent,
      Array.from(heading.parentElement?.querySelectorAll("li a") ?? [], (link) => link.getAttribute("href"))
    ]);
    expect(years).toEqual([
      ["2026", ["/notes/new", "/notes/mid"]],
      ["2025", ["/notes/old"]]
    ]);
  });

  it("is not found without notes", async () => {
    writeContentFixture(root, {});
    const { default: NotesPage } = await import("@/app/notes/page");
    expect(() => NotesPage()).toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });
});
