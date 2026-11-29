import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readContent } from "@/server/content/collect";

const STACK = "groups:\n  - caption: Daily.\n    color: green\n    tags: [Zed]\n";
const EARLIER = "items:\n  - name: Loop\n    description: Timer.\n    url: https://github.com/example/loop\n";

const project = (title: string, date: string, extra = ""): string =>
  `---\ntitle: ${title}\nsubtitle: Sub.\ndate: ${date}\nstack: []\nlinks: []\n${extra}---\n\n## Context\n\nC.\n\n## Why I built it\n\nW.\n`;

const note = (title: string, date: string): string => `---\ntitle: ${title}\ndate: ${date}\nsummary: Sum.\n---\n\nText.\n`;

let root = "";

const writeContent = (files: Record<string, string>): void => {
  mkdirSync(path.join(root, "content", "projects"), { recursive: true });
  if (Object.keys(files).some((name) => name.startsWith("notes/"))) mkdirSync(path.join(root, "content", "notes"));
  for (const [name, source] of Object.entries(files)) writeFileSync(path.join(root, "content", name), source);
};

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "content-test-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("readContent", () => {
  it("validates the repository's real content", () => {
    const snapshot = readContent(process.cwd());
    expect(snapshot.errors).toEqual([]);
    expect(snapshot.projects.length).toBeGreaterThan(0);
    expect(snapshot.stack.length).toBeGreaterThan(0);
    expect(snapshot.earlier.length).toBeGreaterThan(0);
  });

  it("reads no notes when the notes folder is missing or empty", () => {
    writeContent({ "stack.yml": STACK, "earlier.yml": EARLIER, "projects/reps.md": project("Reps", "2026-08") });
    const withoutFolder = readContent(root);
    expect(withoutFolder.errors).toEqual([]);
    expect(withoutFolder.notes).toEqual([]);

    mkdirSync(path.join(root, "content", "notes"));
    writeFileSync(path.join(root, "content", "notes", ".gitkeep"), "");
    const withEmptyFolder = readContent(root);
    expect(withEmptyFolder.errors).toEqual([]);
    expect(withEmptyFolder.notes).toEqual([]);
  });

  it("orders notes newest first, then by slug", () => {
    writeContent({
      "stack.yml": STACK,
      "earlier.yml": EARLIER,
      "notes/b.md": note("B", "2026-11-02"),
      "notes/a.md": note("A", "2026-11-02"),
      "notes/c.md": note("C", "2026-12-01")
    });
    expect(readContent(root).notes.map((entry) => entry.slug)).toEqual(["c", "a", "b"]);
  });

  it("orders projects newest first, then by slug", () => {
    writeContent({
      "stack.yml": STACK,
      "earlier.yml": EARLIER,
      "projects/velve-auth.md": project("B", "2026-09"),
      "projects/velve.md": project("A", "2026-09"),
      "projects/reps.md": project("C", "2026-08")
    });
    expect(readContent(root).projects.map((entry) => entry.slug)).toEqual(["velve", "velve-auth", "reps"]);
  });

  it("collects errors per file instead of stopping at the first", () => {
    writeContent({
      "stack.yml": "groups: nope\n",
      "projects/good.md": project("Good", "2026-01"),
      "projects/bad.md": project("Bad", "2026-1"),
      "notes/bad-note.md": note("Bad", "2026-11")
    });
    const snapshot = readContent(root);
    expect(snapshot.projects.map((entry) => entry.slug)).toEqual(["good"]);
    expect(snapshot.errors.map((error) => error.file)).toEqual([
      path.join("content", "projects", "bad.md"),
      path.join("content", "notes", "bad-note.md"),
      path.join("content", "stack.yml"),
      path.join("content", "earlier.yml")
    ]);
  });
});

describe("content getters", () => {
  it("hide invisible projects from the list and from slug lookups", async () => {
    writeContent({
      "stack.yml": STACK,
      "earlier.yml": EARLIER,
      "projects/shown.md": project("Shown", "2026-01"),
      "projects/hidden.md": project("Hidden", "2026-02", "visible: false\n"),
      "notes/first.md": note("First", "2026-11-02")
    });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getEarlierItems, getNoteBySlug, getNotes, getProjectBySlug, getStackGroups, getVisibleProjects } =
      await import("@/server/content");

    expect(getVisibleProjects().map((entry) => entry.slug)).toEqual(["shown"]);
    expect(getProjectBySlug("hidden")).toBeNull();
    expect(getProjectBySlug("shown")?.title).toBe("Shown");
    expect(getStackGroups()).toEqual([{ caption: "Daily.", color: "green", tags: ["Zed"] }]);
    expect(getEarlierItems()).toEqual([{ name: "Loop", description: "Timer.", url: "https://github.com/example/loop" }]);
    expect(getNotes().map((entry) => entry.slug)).toEqual(["first"]);
    expect(getNoteBySlug("first")?.title).toBe("First");
    expect(getNoteBySlug("missing")).toBeNull();
  });

  it("throw a readable error when a file is invalid", async () => {
    writeContent({ "stack.yml": STACK, "earlier.yml": EARLIER, "projects/broken.md": project("Broken", "soon") });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getVisibleProjects } = await import("@/server/content");

    expect(() => getVisibleProjects()).toThrow(/content\/projects\/broken\.md\n {2}- date: must be a month/);
  });
});
