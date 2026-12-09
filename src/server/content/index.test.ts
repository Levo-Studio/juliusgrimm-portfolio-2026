import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readContent } from "@/server/content/collect";
import { parseNoteFile } from "@/server/content/parse";
import { fixtureNote as note, fixtureProject as project, writeContentFixture } from "@/server/content/test-fixture";

let root = "";

const writeContent = (files: Record<string, string>): void => writeContentFixture(root, files);

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "content-test-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("readContent", () => {
  it("validates the repository's real content", () => {
    const snapshot = readContent(process.cwd());
    expect(snapshot.errors).toEqual([]);
    expect(snapshot.projects.length).toBeGreaterThan(0);
  });

  it("keeps the note template valid and marked as a draft", () => {
    const source = readFileSync(path.join(process.cwd(), "content", "notes", "_template.md"), "utf8");
    const template = parseNoteFile("content/notes/template.md", source);
    expect(template.draft).toBe(true);
    expect(template.tags.length).toBeGreaterThan(0);
    expect(template.body.map((block) => block.kind)).toEqual(expect.arrayContaining(["paragraph", "heading", "list", "quote", "code"]));
  });

  it("reads no notes when the notes folder is missing or empty", () => {
    writeContent({ "projects/reps.md": project("Reps", "2026-08") });
    const withoutFolder = readContent(root);
    expect(withoutFolder.errors).toEqual([]);
    expect(withoutFolder.notes).toEqual([]);

    mkdirSync(path.join(root, "content", "notes"));
    writeFileSync(path.join(root, "content", "notes", ".gitkeep"), "");
    const withEmptyFolder = readContent(root);
    expect(withEmptyFolder.errors).toEqual([]);
    expect(withEmptyFolder.notes).toEqual([]);
  });

  it("never loads files whose name starts with an underscore", () => {
    writeContent({
      "projects/_template.md": "not a project",
      "projects/reps.md": project("Reps", "2026-08"),
      "notes/_template.md": "not a note",
      "notes/first.md": note("First", "2026-11-02")
    });
    const snapshot = readContent(root);
    expect(snapshot.errors).toEqual([]);
    expect(snapshot.projects.map((entry) => entry.slug)).toEqual(["reps"]);
    expect(snapshot.notes.map((entry) => entry.slug)).toEqual(["first"]);
  });

  it("orders notes newest first, then by slug", () => {
    writeContent({
      "notes/b.md": note("B", "2026-11-02"),
      "notes/a.md": note("A", "2026-11-02"),
      "notes/c.md": note("C", "2026-12-01")
    });
    expect(readContent(root).notes.map((entry) => entry.slug)).toEqual(["c", "a", "b"]);
  });

  it("orders projects newest first, then by slug", () => {
    writeContent({
      "projects/velve-spec.md": project("B", "2026-09"),
      "projects/velve.md": project("A", "2026-09"),
      "projects/reps.md": project("C", "2026-08")
    });
    expect(readContent(root).projects.map((entry) => entry.slug)).toEqual(["velve", "velve-spec", "reps"]);
  });

  it("needs exactly one visible lead among the focus projects", () => {
    const leadErrors = (files: Record<string, string>): string[] => {
      rmSync(path.join(root, "content"), { recursive: true, force: true });
      writeContent(files);
      return readContent(root).errors.flatMap((error) => error.problems);
    };
    const focus = "section: focus\n";
    const lead = "section: focus\nlead: true\n";

    expect(leadErrors({ "projects/reps.md": project("Reps", "2026-08") })).toEqual([]);
    expect(leadErrors({ "projects/a.md": project("A", "2026-09", lead), "projects/b.md": project("B", "2026-09", focus) })).toEqual([]);
    expect(leadErrors({ "projects/a.md": project("A", "2026-09", focus) })).toEqual([
      "exactly one visible focus project needs lead: true, none has it"
    ]);
    expect(leadErrors({ "projects/a.md": project("A", "2026-09", lead), "projects/b.md": project("B", "2026-09", lead) })).toEqual([
      "exactly one visible focus project needs lead: true, a, b all have it"
    ]);
    expect(
      leadErrors({ "projects/a.md": project("A", "2026-09", `${lead}visible: false\n`), "projects/b.md": project("B", "2026-09", focus) })
    ).toEqual(["exactly one visible focus project needs lead: true, none has it"]);
  });

  it("rejects a parent or a note project that names no project", () => {
    writeContent({
      "projects/velve.md": project("Velve", "2026-09"),
      "projects/auth.md": project("Auth", "2026-09", "parent: nowhere\n"),
      "notes/first.md": note("First", "2026-11-02", "projects: [velve, missing]\n")
    });
    const errors = readContent(root).errors.map((error) => [error.file, error.problems]);
    expect(errors).toEqual([
      [path.join("content", "projects", "auth.md"), ['parent: no project "nowhere"']],
      [path.join("content", "notes", "first.md"), ['projects: no project "missing"']]
    ]);
  });

  it("collects errors per file instead of stopping at the first", () => {
    writeContent({
      "projects/good.md": project("Good", "2026-01"),
      "projects/bad.md": project("Bad", "2026-1"),
      "notes/bad-note.md": note("Bad", "2026-11")
    });
    const snapshot = readContent(root);
    expect(snapshot.projects.map((entry) => entry.slug)).toEqual(["good"]);
    expect(snapshot.errors.map((error) => error.file)).toEqual([
      path.join("content", "projects", "bad.md"),
      path.join("content", "notes", "bad-note.md")
    ]);
  });
});

describe("content getters", () => {
  it("hide invisible projects from the list and from slug lookups", async () => {
    writeContent({
      "projects/shown.md": project("Shown", "2026-01"),
      "projects/hidden.md": project("Hidden", "2026-02", "visible: false\n"),
      "notes/first.md": note("First", "2026-11-02")
    });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getHomepageSections, getNoteBySlug, getNotes, getProjectBySlug, getVisibleProjects } =
      await import("@/server/content");

    expect(getVisibleProjects().map((entry) => entry.slug)).toEqual(["shown"]);
    expect(getProjectBySlug("hidden")).toBeNull();
    expect(getProjectBySlug("shown")?.title).toBe("Shown");
    expect(getHomepageSections().maintained.map((entry) => entry.slug)).toEqual(["shown"]);
    expect(getNotes().map((entry) => entry.slug)).toEqual(["first"]);
    expect(getNoteBySlug("first")?.title).toBe("First");
    expect(getNoteBySlug("missing")).toBeNull();
  });

  it("group the homepage into the focus lead, related focus projects, founding projects, notes and maintained projects", async () => {
    writeContent({
      "projects/lead.md": project("Lead", "2026-09", "section: focus\nlead: true\n"),
      "projects/related.md": project("Related", "2026-08", "section: focus\n"),
      "projects/company.md": project("Company", "2026-05", "section: founding\n"),
      "projects/studio.md": project("Studio", "2026-07", "section: founding\n"),
      "projects/kept.md": project("Kept", "2026-07"),
      "projects/hidden.md": project("Hidden", "2026-06", "visible: false\n")
    });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getHomepageSections } = await import("@/server/content");

    const sections = getHomepageSections();
    expect(sections.lead?.slug).toBe("lead");
    expect(sections.related.map((entry) => entry.slug)).toEqual(["related"]);
    expect(sections.founding.map((entry) => entry.slug)).toEqual(["studio", "company"]);
    expect(sections.maintained.map((entry) => entry.slug)).toEqual(["kept"]);
    expect(sections.notes).toEqual([]);
  });

  it("find the notes that name a project, the parts of a project and the next projects", async () => {
    writeContent({
      "projects/lead.md": project("Lead", "2026-09", "section: focus\nlead: true\n"),
      "projects/part.md": project("Part", "2026-08", "section: focus\nparent: lead\n"),
      "projects/studio.md": project("Studio", "2026-05", "section: founding\n"),
      "projects/kept.md": project("Kept", "2026-07"),
      "projects/old.md": project("Old", "2026-06"),
      "notes/about-part.md": note("About part", "2026-11-02", "projects: [part]\n"),
      "notes/general.md": note("General", "2026-11-03")
    });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getNextProjects, getNotesAbout, getParts, getProjectBySlug } = await import("@/server/content");
    const bySlug = (slug: string) => getProjectBySlug(slug)!;
    const slugs = (entries: { slug: string }[]): string[] => entries.map((entry) => entry.slug);

    expect(slugs(getNotesAbout("part"))).toEqual(["about-part"]);
    expect(getNotesAbout("kept")).toEqual([]);
    expect(slugs(getParts(bySlug("lead")))).toEqual(["part"]);
    expect(getNextProjects(bySlug("lead"))).toEqual([]);
    expect(slugs(getNextProjects(bySlug("part")))).toEqual(["lead", "studio"]);
    expect(slugs(getNextProjects(bySlug("studio")))).toEqual(["kept", "old"]);
    expect(slugs(getNextProjects(bySlug("old")))).toEqual(["lead", "part"]);
  });

  it("hide draft notes everywhere except in next dev", async () => {
    writeContent({
      "projects/kept.md": project("Kept", "2026-07"),
      "notes/published.md": note("Published", "2026-11-02"),
      "notes/draft.md": note("Draft", "2026-11-03", "draft: true\n")
    });
    vi.spyOn(process, "cwd").mockReturnValue(root);

    for (const env of ["production", "test"]) {
      vi.stubEnv("NODE_ENV", env);
      vi.resetModules();
      const { getHomepageSections, getNoteBySlug, getNotes } = await import("@/server/content");
      expect(getNotes().map((entry) => entry.slug), env).toEqual(["published"]);
      expect(getHomepageSections().notes.map((entry) => entry.slug), env).toEqual(["published"]);
      expect(getNoteBySlug("draft"), env).toBeNull();
    }

    vi.stubEnv("NODE_ENV", "development");
    vi.resetModules();
    const { getNoteBySlug, getNotes } = await import("@/server/content");
    expect(getNotes().map((entry) => entry.slug)).toEqual(["draft", "published"]);
    expect(getNoteBySlug("draft")?.draft).toBe(true);
  });

  it("throw a readable error when a file is invalid", async () => {
    writeContent({ "projects/broken.md": project("Broken", "soon") });
    vi.spyOn(process, "cwd").mockReturnValue(root);
    const { getVisibleProjects } = await import("@/server/content");

    expect(() => getVisibleProjects()).toThrow(/content\/projects\/broken\.md\n {2}- date: must be a month/);
  });
});
