import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { fixtureNote, fixtureProject, writeContentFixture } from "@/server/content/test-fixture";

const BASE_CONTENT = {
  "projects/velve.md": fixtureProject("Velve", "2026-09", "section: focus\nlead: true\nstatus: in development\ndescription: The long Velve text.\n"),
  "projects/velve-spec.md": fixtureProject("velve-spec", "2026-09", "section: focus\n"),
  "projects/score.md": fixtureProject("Score", "2026-08")
};

const FOUNDING = {
  "projects/levo-studio.md": fixtureProject("Levo Studio", "2026-07", "section: founding\ndescription: The long Levo Studio text.\nrole: Founder & Developer\n")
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

const sectionLabels = (document: Document): string[] => Array.from(document.querySelectorAll("main h2"), (node) => node.textContent ?? "");

const rowLinks = (document: Document, section: string): string[][] =>
  Array.from(document.querySelectorAll(`#${section} li`), (row) => Array.from(row.querySelectorAll("a"), (link) => link.getAttribute("href") ?? ""));

describe("Homepage", () => {
  it("shows Building, Projects and Contact, and no Founding or Writing without founding projects or notes", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    expect(sectionLabels(document)).toEqual(["Building", "Projects", "Contact"]);
    expect(document.querySelector("#founding")).toBeNull();
    expect(document.querySelector("#writing")).toBeNull();
    expect(document.querySelector('a[href^="/notes"]')).toBeNull();
  });

  it("leads Building with the lead project's description and status, then links every other project as one row", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    const lead = document.querySelector("#building li");
    expect(lead?.querySelector("a")?.textContent).toBe("Velve");
    expect(Array.from(lead?.querySelectorAll("p") ?? [], (node) => node.textContent)).toEqual([
      "The long Velve text.",
      "Currently in development."
    ]);
    expect(lead?.querySelector("p")?.classList.contains("text-soft")).toBe(true);
    expect(rowLinks(document, "building")).toEqual([["/projects/velve"], ["/projects/velve-spec"]]);
    expect(rowLinks(document, "projects")).toEqual([["/projects/score"]]);
    expect(document.querySelector("#projects time")?.textContent).toBe("08 / 2026");
    expect(document.querySelector("#building li:nth-child(2) time")).toBeNull();
  });

  it("shows every founding project as a block like the lead with its role, between Building and Projects", async () => {
    writeContentFixture(root, { ...BASE_CONTENT, ...FOUNDING });
    const document = await renderHomepage();

    expect(sectionLabels(document)).toEqual(["Building", "Founding", "Projects", "Contact"]);
    const block = document.querySelector("#founding li");
    expect(block?.className).toBe(document.querySelector("#building li")?.className);
    expect(block?.querySelector("a")?.textContent).toBe("Levo Studio");
    const paragraphs = Array.from(block?.querySelectorAll("p") ?? []);
    expect(paragraphs.map((node) => node.textContent)).toEqual(["The long Levo Studio text.", "Founder & Developer"]);
    expect(paragraphs[0]?.classList.contains("text-soft")).toBe(true);
    expect(paragraphs[1]?.className).toBe(document.querySelector("#building li p:last-child")?.className);
    expect(rowLinks(document, "founding")).toEqual([["/projects/levo-studio"]]);
    expect(rowLinks(document, "building")).toEqual([["/projects/velve"], ["/projects/velve-spec"]]);
    expect(rowLinks(document, "projects")).toEqual([["/projects/score"]]);
  });

  it("shows the status before the role when a block has both", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "projects/levo-studio.md": fixtureProject("Levo Studio", "2026-07", "section: founding\nstatus: in development\nrole: Founder & Developer\n")
    });
    const document = await renderHomepage();

    expect(Array.from(document.querySelectorAll("#founding li p"), (node) => node.textContent)).toEqual([
      "Sub of Levo Studio.",
      "Currently in development.",
      "Founder & Developer"
    ]);
  });

  it("lists archived projects with their month in Archive, below Projects and above Contact", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "projects/old.md": fixtureProject("Old", "2026-03", "section: archived\nstatus: in development\n")
    });
    const document = await renderHomepage();

    expect(sectionLabels(document)).toEqual(["Building", "Projects", "Archive", "Contact"]);
    expect(rowLinks(document, "archive")).toEqual([["/projects/old"]]);
    expect(document.querySelector("#archive time")?.getAttribute("dateTime")).toBe("2026-03");
    expect(document.querySelector("#projects a[href='/projects/old']")).toBeNull();
  });

  it("lists an archived part right after its archived parent, even when the part is newer", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "projects/old.md": fixtureProject("Old", "2026-03", "section: archived\n"),
      "projects/newer.md": fixtureProject("Newer", "2026-05", "section: archived\n"),
      "projects/old-part.md": fixtureProject("Old part", "2026-06", "section: archived\nparent: old\n")
    });
    const document = await renderHomepage();

    expect(rowLinks(document, "archive")).toEqual([["/projects/newer"], ["/projects/old"], ["/projects/old-part"]]);
  });

  it("keeps nested archived parts and projects whose parents form a loop", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      "projects/old.md": fixtureProject("Old", "2026-03", "section: archived\n"),
      "projects/old-part.md": fixtureProject("Old part", "2026-04", "section: archived\nparent: old\n"),
      "projects/old-detail.md": fixtureProject("Old detail", "2026-05", "section: archived\nparent: old-part\n"),
      "projects/loop-a.md": fixtureProject("Loop A", "2026-02", "section: archived\nparent: loop-b\n"),
      "projects/loop-b.md": fixtureProject("Loop B", "2026-01", "section: archived\nparent: loop-a\n")
    });
    const document = await renderHomepage();

    expect(rowLinks(document, "archive")).toEqual([
      ["/projects/old"],
      ["/projects/old-part"],
      ["/projects/old-detail"],
      ["/projects/loop-a"],
      ["/projects/loop-b"]
    ]);
  });

  it("names the page with one h1 and links the profiles with accessible names", async () => {
    writeContentFixture(root, BASE_CONTENT);
    const document = await renderHomepage();

    expect(Array.from(document.querySelectorAll("h1"), (node) => node.textContent)).toEqual(["Julius Grimm"]);
    const links = Array.from(document.querySelectorAll('nav[aria-label="Elsewhere"] a'), (link) => [link.getAttribute("aria-label"), link.getAttribute("href")]);
    expect(links).toEqual([
      ["GitHub (opens in a new tab)", "https://github.com/justthatrandomcoder"],
      ["Email", "mailto:me@juliusgrimm.dev"],
      ["LinkedIn (opens in a new tab)", "https://www.linkedin.com/in/julius-gr"]
    ]);
    expect(document.querySelector('#contact a[href="https://levo-studio.com"]')?.textContent).toBe("Levo Studio (opens in a new tab)");
    expect(document.querySelector('#contact a[href="mailto:me@juliusgrimm.dev"]')?.textContent).toBe("me@juliusgrimm.dev");
  });

  it("lists at most three notes newest first between Founding and Projects, with a link to all writing", async () => {
    writeContentFixture(root, {
      ...BASE_CONTENT,
      ...FOUNDING,
      "notes/a.md": fixtureNote("A", "2026-08-01"),
      "notes/b.md": fixtureNote("B", "2026-09-01"),
      "notes/c.md": fixtureNote("C", "2026-10-01"),
      "notes/d.md": fixtureNote("D", "2026-11-02")
    });
    const document = await renderHomepage();

    expect(sectionLabels(document)).toEqual(["Building", "Founding", "Writing", "Projects", "Contact"]);
    expect(rowLinks(document, "writing")).toEqual([["/notes/d"], ["/notes/c"], ["/notes/b"]]);
    const first = document.querySelector("#writing li");
    expect(first?.querySelector("time")?.getAttribute("datetime")).toBe("2026-11-02");
    expect(first?.querySelector("time")?.textContent).toBe("Nov 2026");
    expect(first?.textContent).toContain("Summary of D.");
    expect(document.querySelector('#writing a[href="/notes"]')?.textContent).toBe("All writing");
  });

  it("renders no Writing section when every note is a draft", async () => {
    vi.stubEnv("NODE_ENV", "production");
    writeContentFixture(root, { ...BASE_CONTENT, "notes/draft.md": fixtureNote("Draft", "2026-11-02", "draft: true\n") });
    const document = await renderHomepage();

    expect(sectionLabels(document)).toEqual(["Building", "Projects", "Contact"]);
    expect(document.querySelector('a[href^="/notes"]')).toBeNull();
  });

  it("previews a draft marked as such in next dev", async () => {
    vi.stubEnv("NODE_ENV", "development");
    writeContentFixture(root, { ...BASE_CONTENT, "notes/draft.md": fixtureNote("Draft", "2026-11-02", "draft: true\n") });
    const document = await renderHomepage();

    expect(document.querySelector("#writing li .font-mono")?.textContent).toBe("Nov 2026 · Draft");
  });
});
