import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { fixtureProject, writeContentFixture } from "@/server/content/test-fixture";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() })
}));

const LINKS = `links:
  - label: GitHub
    url: https://github.com/velve-dev/velve-auth
  - label: Velve waitlist
    url: https://velve.dev
  - label: "@velve/auth on npm"
    url: https://www.npmjs.com/package/@velve/auth`;

const withLinks = (source: string): string =>
  source.replace("links: []", LINKS).replace("stack: [TypeScript]", "stack: [TypeScript, PostgreSQL]");

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "project-page-test-"));
  writeContentFixture(root, {
    "projects/velve-auth.md": withLinks(fixtureProject("Velve Auth", "2026-09", "section: focus\nlead: true\n")),
    "projects/score.md": withLinks(fixtureProject("Score", "2026-08"))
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

const accessibleText = (node: Element): string => {
  const copy = node.cloneNode(true) as Element;
  copy.querySelectorAll("[aria-hidden]").forEach((hidden) => hidden.remove());
  return copy.textContent ?? "";
};

describe("case study page", () => {
  it("renders the title, month, link icons, stack and both sections", async () => {
    const document = await renderProject("velve-auth");

    const headings = Array.from(document.querySelectorAll("h1, h2, h3"), (node) => [node.tagName, accessibleText(node)]);
    expect(headings).toEqual([
      ["H1", "Velve Auth"],
      ["H2", "Context"],
      ["H2", "Why I built it"]
    ]);
    expect(document.querySelector("main time")?.textContent).toBe("09 / 2026");
    expect(document.querySelector('main a[href="/#project-velve-auth"]')?.textContent).toBe("← Home");

    const links = Array.from(document.querySelectorAll("main li a"), (link) => [link.getAttribute("aria-label"), link.textContent]);
    expect(links).toEqual([
      ["GitHub (opens in a new tab)", ""],
      ["Velve waitlist (opens in a new tab)", ""],
      ["@velve/auth on npm (opens in a new tab)", ""]
    ]);
    expect(Array.from(document.querySelectorAll('ul[aria-label="Stack"] li'), (chip) => chip.textContent)).toEqual([
      "TypeScript",
      "PostgreSQL"
    ]);
  });

  it("puts the date above the title and the project icon next to it only for focus projects", async () => {
    const focus = await renderProject("velve-auth");
    expect(focus.querySelector("main p:has(> time) + h1")).not.toBeNull();
    expect(focus.querySelector("main p:has(> time) > [aria-hidden]")).not.toBeNull();
    expect(focus.querySelector("h1 [aria-hidden]")).toBeNull();
    expect((await renderProject("score")).querySelector("main p:has(> time) > [aria-hidden]")).toBeNull();
  });
});
