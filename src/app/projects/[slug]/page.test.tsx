import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { fixtureNote, fixtureProject, writeContentFixture } from "@/server/content/test-fixture";

const LINKS = `links:
  - label: GitHub
    url: https://github.com/velve-dev/velve-spec
  - label: "@velve/cli on npm"
    url: https://www.npmjs.com/package/@velve/cli`;

const withLinks = (source: string): string =>
  source.replace("links: []", LINKS).replace("stack: [TypeScript]", "stack: [TypeScript, PostgreSQL]");

const FEATURES = "\n## What it does\n\n- Passkeys\n- Sessions in your own database\n";
const OUTCOME = "\n## In hindsight\n\nI would split it sooner.\n\n## Result\n\nIn use by two teams.\n";

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "project-page-test-"));
  writeContentFixture(root, {
    "projects/velve.md": fixtureProject("Velve", "2026-09", "section: focus\nlead: true\nstatus: in development\n"),
    "projects/velve-spec.md": withLinks(fixtureProject("velve-spec", "2026-09", "section: focus\nparent: velve\n")) + FEATURES + OUTCOME,
    "projects/whodis.md": fixtureProject("whodis", "2026-09"),
    "projects/score.md": fixtureProject("Score", "2026-08"),
    "notes/actor.md": fixtureNote("Actor", "2026-11-02", "projects: [velve-spec]\n"),
    "notes/other.md": fixtureNote("Other", "2026-11-03")
  });
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.resetModules();
});

const renderProject = async (slug: string): Promise<Document> => {
  const { default: ProjectDetailPage } = await import("@/app/projects/[slug]/page");
  return renderToDocument(await ProjectDetailPage({ params: Promise.resolve({ slug }) }));
};

const labels = (document: Document): string[] => Array.from(document.querySelectorAll("main .section-label"), (node) => node.textContent ?? "");

const sectionOf = (document: Document, label: string): Element | null =>
  Array.from(document.querySelectorAll("main section")).find((section) => section.querySelector(".section-label")?.textContent === label) ?? null;

const rowHrefs = (section: Element | null): string[] => Array.from(section?.querySelectorAll("li a") ?? [], (link) => link.getAttribute("href") ?? "");

describe("case study page", () => {
  it("renders the header, every block the content has and the parent as the way back", async () => {
    const document = await renderProject("velve-spec");

    expect(labels(document)).toEqual([
      "Velve",
      "Context",
      "Problem",
      "Decisions",
      "What it does",
      "Result",
      "In hindsight",
      "Stack",
      "Writing",
      "Links",
      "Next"
    ]);
    expect(Array.from(document.querySelectorAll("h1"), (node) => node.textContent)).toEqual(["velve-spec"]);
    expect(document.querySelector("main .section-label a")?.getAttribute("href")).toBe("/projects/velve");
    expect(document.querySelector("main p.font-mono")?.textContent).toBe("09 / 2026 · part of Velve");
    expect(Array.from(sectionOf(document, "What it does")?.querySelectorAll("li") ?? [], (item) => item.textContent)).toEqual([
      "Passkeys",
      "Sessions in your own database"
    ]);
    expect(sectionOf(document, "Problem")?.querySelector("p")?.textContent).toBe("P.");
    expect(sectionOf(document, "Decisions")?.querySelector("p")?.textContent).toBe("D.");
    expect(sectionOf(document, "Result")?.querySelector("p")?.textContent).toBe("In use by two teams.");
    expect(sectionOf(document, "In hindsight")?.querySelector("p")?.textContent).toBe("I would split it sooner.");
    expect(Array.from(sectionOf(document, "Stack")?.querySelectorAll("li") ?? [], (chip) => chip.textContent)).toEqual(["TypeScript", "PostgreSQL"]);
    expect(Array.from(sectionOf(document, "Links")?.querySelectorAll("a") ?? [], (link) => link.textContent)).toEqual([
      "GitHub (opens in a new tab)",
      "@velve/cli on npm (opens in a new tab)"
    ]);
    expect(rowHrefs(sectionOf(document, "Next"))).toEqual(["/projects/velve", "/projects/whodis"]);
  });

  it("lists exactly the notes that name the project under Writing", async () => {
    const document = await renderProject("velve-spec");
    expect(rowHrefs(sectionOf(document, "Writing"))).toEqual(["/notes/actor"]);
  });

  it("leaves out Writing when no note names the project, and What it does, Result and In hindsight when the content has none", async () => {
    const document = await renderProject("whodis");

    expect(labels(document)).toEqual(["Projects", "Context", "Problem", "Decisions", "Stack", "Next"]);
    expect(document.querySelector("main .section-label a")?.getAttribute("href")).toBe("/#projects");
    expect(rowHrefs(sectionOf(document, "Next"))).toEqual(["/projects/score", "/projects/velve"]);
  });

  it("links a founding project back to Founding", async () => {
    writeContentFixture(root, { "projects/levo-studio.md": fixtureProject("Levo Studio", "2026-07", "section: founding\n") });
    const document = await renderProject("levo-studio");

    expect(labels(document)).toEqual(["Founding", "Context", "Problem", "Decisions", "Stack", "Next"]);
    expect(document.querySelector("main .section-label a")?.getAttribute("href")).toBe("/#founding");
    expect(rowHrefs(sectionOf(document, "Next"))).toEqual(["/projects/whodis", "/projects/score"]);
  });

  it("marks an archived project as archived and links it back to Archive", async () => {
    writeContentFixture(root, { "projects/old.md": fixtureProject("Old", "2026-03", "section: archived\nstatus: in development\n") });
    const document = await renderProject("old");

    expect(document.querySelector("main .section-label a")?.getAttribute("href")).toBe("/#archive");
    expect(document.querySelector("main .section-label a")?.textContent).toBe("Archive");
    expect(document.querySelector("main p.font-mono")?.textContent).toBe("03 / 2026 · archived");
    expect(rowHrefs(sectionOf(document, "Next"))).toEqual(["/projects/velve", "/projects/velve-spec"]);
  });

  it("puts archived projects last in Next and lets a parent win the way back", async () => {
    writeContentFixture(root, {
      "projects/old.md": fixtureProject("Old", "2026-03", "section: archived\n"),
      "projects/old-part.md": fixtureProject("Old part", "2026-04", "section: archived\nparent: old\n")
    });

    const score = await renderProject("score");
    expect(rowHrefs(sectionOf(score, "Next"))).toEqual(["/projects/old-part", "/projects/old"]);

    const part = await renderProject("old-part");
    expect(part.querySelector("main .section-label a")?.getAttribute("href")).toBe("/projects/old");
    expect(part.querySelector("main p.font-mono")?.textContent).toBe("04 / 2026 · archived · part of Old");
  });

  it("shows the lead project's status and parts, and no Next rows", async () => {
    const document = await renderProject("velve");

    expect(labels(document)).toEqual(["Building", "Context", "Problem", "Decisions", "Parts", "Stack"]);
    expect(document.querySelector("main .section-label a")?.getAttribute("href")).toBe("/#building");
    expect(document.querySelector("main p.font-mono")?.textContent).toBe("Since 09 / 2026 · in development");
    expect(rowHrefs(sectionOf(document, "Parts"))).toEqual(["/projects/velve-spec"]);
  });
});
