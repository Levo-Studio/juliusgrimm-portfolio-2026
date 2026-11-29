import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToDocument } from "@/lib/test-render";
import { writeContentFixture } from "@/server/content/test-fixture";

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn() })
}));

const NOTE = `---
title: First week of Velve
date: 2026-11-02
summary: What broke first, and why it was the scheduler.
tags: [Velve, Scheduling]
---

The first paragraph links to [Velve](https://velve.dev).

## What broke

The scheduler, twice. Questions go to [me@example.com](mailto:me@example.com).

- **First:** the \`tick\` loop.
- Then the clock.

\`\`\`ts
const tick = 1;
\`\`\`
`;

let root = "";

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), "note-page-test-"));
  writeContentFixture(root, { "notes/first-week.md": NOTE });
  vi.spyOn(process, "cwd").mockReturnValue(root);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.resetModules();
});

const params = (slug: string): { params: Promise<{ slug: string }> } => ({ params: Promise.resolve({ slug }) });

describe("note page", () => {
  it("renders the note with the date above one h1, its subheadings, links, tags and a way back", async () => {
    const { default: NotePage } = await import("@/app/notes/[slug]/page");
    const document = await renderToDocument(await NotePage(params("first-week")));

    const headings = Array.from(document.querySelectorAll("h1, h2, h3")).map((node) => [node.tagName, node.textContent]);
    expect(headings).toEqual([
      ["H1", "First week of Velve"],
      ["H2", "What broke"]
    ]);
    expect(document.querySelector("main time")?.getAttribute("datetime")).toBe("2026-11-02");
    expect(document.querySelector("main time")?.textContent).toBe("02 / 11 / 2026");
    expect(Array.from(document.querySelectorAll("main article > p:first-child > :not([aria-hidden])"), (node) => node.textContent)).toEqual([
      "02 / 11 / 2026"
    ]);
    expect(document.querySelector("main article > p:first-child + h1")).not.toBeNull();
    expect(document.querySelector("main")?.textContent).not.toContain("min read");
    expect(document.querySelector("main")?.textContent).toContain("Velve · Scheduling");
    expect(document.querySelector("main")?.textContent).toContain("The scheduler, twice.");
    expect(Array.from(document.querySelectorAll("main li"), (item) => item.textContent)).toEqual(["First: the tick loop.", "Then the clock."]);
    expect(document.querySelector("main li strong")?.textContent).toBe("First:");
    expect(document.querySelector("main li code")?.textContent).toBe("tick");
    expect(document.querySelector("main pre code")?.textContent).toBe("const tick = 1;");
    expect(document.querySelector("main pre")?.getAttribute("tabindex")).toBe("0");

    const link = document.querySelector<HTMLAnchorElement>('main a[href="https://velve.dev"]');
    expect(link?.target).toBe("_blank");
    expect(link?.rel).toBe("noreferrer");

    const mail = document.querySelector<HTMLAnchorElement>('main a[href="mailto:me@example.com"]');
    expect(mail?.textContent).toBe("me@example.com");
    expect(mail?.hasAttribute("target")).toBe(false);

    expect(document.querySelector('main a[href="/#note-first-week"]')?.textContent).toBe("← Home");
  });

  it("describes the note as a BlogPosting", async () => {
    const { default: NotePage } = await import("@/app/notes/[slug]/page");
    const document = await renderToDocument(await NotePage(params("first-week")));

    expect(JSON.parse(document.querySelector('script[type="application/ld+json"]')?.textContent ?? "")).toMatchObject({
      "@type": "BlogPosting",
      headline: "First week of Velve",
      description: "What broke first, and why it was the scheduler.",
      datePublished: "2026-11-02",
      url: "https://juliusgrimm.dev/notes/first-week",
      author: { "@type": "Person", name: "Julius Grimm" }
    });
  });

  it("has article metadata with a canonical URL", async () => {
    const { generateMetadata } = await import("@/app/notes/[slug]/page");
    expect(await generateMetadata(params("first-week"))).toMatchObject({
      title: "First week of Velve",
      description: "What broke first, and why it was the scheduler.",
      alternates: { canonical: "/notes/first-week" },
      openGraph: { type: "article", url: "/notes/first-week", publishedTime: "2026-11-02" }
    });
    expect(await generateMetadata(params("missing"))).toEqual({});
  });

  it("is not found for an unknown slug", async () => {
    const { default: NotePage } = await import("@/app/notes/[slug]/page");
    await expect(NotePage(params("missing"))).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it("is not found and not in the sitemap as a draft, except in next dev where it is marked", async () => {
    writeContentFixture(root, { "notes/draft-week.md": NOTE.replace("tags:", "draft: true\ntags:") });
    vi.stubEnv("NODE_ENV", "production");
    const { default: NotePage } = await import("@/app/notes/[slug]/page");
    const { default: sitemap } = await import("@/app/sitemap");
    await expect(NotePage(params("draft-week"))).rejects.toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
    expect(sitemap().map((entry) => entry.url)).not.toContain("https://juliusgrimm.dev/notes/draft-week");

    vi.stubEnv("NODE_ENV", "development");
    vi.resetModules();
    const { default: DevNotePage } = await import("@/app/notes/[slug]/page");
    const document = await renderToDocument(await DevNotePage(params("draft-week")));
    expect(document.querySelector("h1")?.textContent).toBe("First week of Velve");
    expect(Array.from(document.querySelectorAll("main article > p:first-child > :not([aria-hidden])"), (node) => node.textContent)).toEqual([
      "02 / 11 / 2026",
      "Draft"
    ]);
  });

  it("is listed in the sitemap", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    expect(sitemap()).toContainEqual(
      expect.objectContaining({
        url: "https://juliusgrimm.dev/notes/first-week",
        lastModified: new Date("2026-11-02T00:00:00Z")
      })
    );
  });
});
