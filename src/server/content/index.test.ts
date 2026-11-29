import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readContent } from "@/server/content/collect";

const STACK = "groups:\n  - caption: Daily.\n    color: green\n    tags: [Zed]\n";

const project = (title: string, date: string, extra = ""): string =>
  `---\ntitle: ${title}\nsubtitle: Sub.\ndate: ${date}\nstack: []\nlinks: []\n${extra}---\n\n## Context\n\nC.\n\n## Why I built it\n\nW.\n`;

let root = "";

const writeContent = (files: Record<string, string>): void => {
  mkdirSync(path.join(root, "content", "projects"), { recursive: true });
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
  });

  it("orders projects newest first, then by slug", () => {
    writeContent({
      "stack.yml": STACK,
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
      "projects/bad.md": project("Bad", "2026-1")
    });
    const snapshot = readContent(root);
    expect(snapshot.projects.map((entry) => entry.slug)).toEqual(["good"]);
    expect(snapshot.errors.map((error) => error.file)).toEqual([
      path.join("content", "projects", "bad.md"),
      path.join("content", "stack.yml")
    ]);
  });
});

describe("content getters", () => {
  it("hide invisible projects from the list and from slug lookups", async () => {
    writeContent({
      "stack.yml": STACK,
      "projects/shown.md": project("Shown", "2026-01"),
      "projects/hidden.md": project("Hidden", "2026-02", "visible: false\n")
    });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getProjectBySlug, getStackGroups, getVisibleProjects } = await import("@/server/content");

    expect(getVisibleProjects().map((entry) => entry.slug)).toEqual(["shown"]);
    expect(getProjectBySlug("hidden")).toBeNull();
    expect(getProjectBySlug("shown")?.title).toBe("Shown");
    expect(getStackGroups()).toEqual([{ caption: "Daily.", color: "green", tags: ["Zed"] }]);
  });

  it("throw a readable error when a file is invalid", async () => {
    writeContent({ "stack.yml": STACK, "projects/broken.md": project("Broken", "soon") });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getVisibleProjects } = await import("@/server/content");

    expect(() => getVisibleProjects()).toThrow(/content\/projects\/broken\.md\n {2}- date: must be a month/);
  });
});
