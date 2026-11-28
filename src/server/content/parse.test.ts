import { describe, expect, it } from "vitest";
import { ContentError, parseProjectFile, parseStackFile } from "@/server/content/parse";

const FRONTMATTER = `title: Reps
subtitle: A gym tracker.
date: 2026-08
stack: [Swift, iOS]
links:
  - label: Website
    url: https://reps.example.com`;

const BODY = `## Context

A minimalist tracker,
wrapped over two lines.

Second paragraph.

## Why I built it

Because [every app](https://example.com/apps) was a CRM.`;

const projectSource = (frontmatter = FRONTMATTER, body = BODY): string => `---\n${frontmatter}\n---\n\n${body}\n`;

const problemsOf = (run: () => unknown): string[] => {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error.problems;
    throw error;
  }
  throw new Error("expected a ContentError");
};

describe("parseProjectFile", () => {
  it("parses a valid file into a project", () => {
    const project = parseProjectFile("content/projects/reps.md", projectSource());

    expect(project).toMatchObject({
      slug: "reps",
      title: "Reps",
      subtitle: "A gym tracker.",
      date: "2026-08",
      visible: true,
      stack: ["Swift", "iOS"],
      links: [{ label: "Website", url: "https://reps.example.com" }]
    });
    expect(project.context).toEqual([
      [{ text: "A minimalist tracker, wrapped over two lines.", href: null }],
      [{ text: "Second paragraph.", href: null }]
    ]);
    expect(project.whyBuilt).toEqual([
      [
        { text: "Because ", href: null },
        { text: "every app", href: "https://example.com/apps" },
        { text: " was a CRM.", href: null }
      ]
    ]);
  });

  it("keeps visible: false", () => {
    expect(parseProjectFile("hidden.md", projectSource(`${FRONTMATTER}\nvisible: false`)).visible).toBe(false);
  });

  it("rejects a missing section", () => {
    const body = "## Context\n\nOnly context.";
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, body)))).toEqual([
      'missing section "## Why I built it"'
    ]);
  });

  it("rejects unknown sections, duplicates and text before the first heading", () => {
    const body = `Intro.\n\n${BODY}\n\n## Context\n\nAgain.\n\n## Roadmap\n\nLater.`;
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, body)))).toEqual([
      'section "## Context" appears more than once',
      'unknown section "## Roadmap", expected only "## Context" and "## Why I built it"',
      "text before the first ## heading"
    ]);
  });

  it("rejects unknown frontmatter keys", () => {
    const problems = problemsOf(() => parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nimage: x.png`)));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^frontmatter: .*"image"/);
  });

  it("rejects a date that is not YYYY-MM", () => {
    for (const date of ["2026-13", "2026-8", "2026-08-01", "August 2026"]) {
      const frontmatter = FRONTMATTER.replace("date: 2026-08", `date: ${date}`);
      expect(problemsOf(() => parseProjectFile("reps.md", projectSource(frontmatter)))).toEqual([
        "date: must be a month in the form YYYY-MM"
      ]);
    }
  });

  it("rejects links that are not https, in the frontmatter and in the body", () => {
    const frontmatter = FRONTMATTER.replace("https://reps.example.com", "http://reps.example.com");
    const body = BODY.replace("https://example.com/apps", "http://example.com/apps");
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(frontmatter, body)))).toEqual([
      "links.0.url: must be an https URL",
      '## Why I built it: link "http://example.com/apps" must be an https URL'
    ]);
  });

  it("rejects file names that are not valid slugs", () => {
    expect(problemsOf(() => parseProjectFile("Reps_App.md", projectSource()))).toEqual([
      'file name "Reps_App" must match ^[a-z0-9-]+$'
    ]);
  });

  it("rejects a file without frontmatter or with broken YAML", () => {
    expect(problemsOf(() => parseProjectFile("reps.md", BODY))).toEqual([
      "missing frontmatter block between --- lines at the top"
    ]);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource("title: [unclosed")))[0]).toMatch(
      /^frontmatter is not valid YAML/
    );
  });
});

describe("parseStackFile", () => {
  it("parses the groups in order", () => {
    const source = "groups:\n  - caption: Daily.\n    color: orange\n    tags: [Zed, Figma]\n";
    expect(parseStackFile("content/stack.yml", source)).toEqual([
      { caption: "Daily.", color: "orange", tags: ["Zed", "Figma"] }
    ]);
  });

  it("rejects unknown colors and keys", () => {
    const source = "groups:\n  - caption: Daily.\n    color: purple\n    tags: [Zed]\n    icon: x\n";
    const problems = problemsOf(() => parseStackFile("content/stack.yml", source));
    expect(problems).toHaveLength(2);
    expect(problems.join("\n")).toMatch(/groups\.0\.color/);
    expect(problems.join("\n")).toMatch(/"icon"/);
  });
});
