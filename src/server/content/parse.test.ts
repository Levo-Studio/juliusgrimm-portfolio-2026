import { describe, expect, it } from "vitest";
import { ContentError, parseEarlierFile, parseNoteFile, parseProjectFile, parseStackFile } from "@/server/content/parse";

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

  it("puts a project in the maintained section unless it says otherwise", () => {
    expect(parseProjectFile("reps.md", projectSource()).section).toBe("maintained");
    expect(parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: focus`)).section).toBe("focus");
  });

  it("lets only a focus project lead", () => {
    expect(parseProjectFile("reps.md", projectSource()).lead).toBe(false);
    expect(parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: focus\nlead: true`)).lead).toBe(true);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nlead: true`)))).toEqual([
      "lead: only a project with section: focus can lead"
    ]);
  });

  it("rejects an unknown section", () => {
    const problems = problemsOf(() => parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: archive`)));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^section: /);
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

describe("parseEarlierFile", () => {
  const ITEM = "  - name: Steady\n    description: iOS weight tracker.\n    url: https://github.com/example/steady\n";

  it("parses the items in order", () => {
    const source = `items:\n${ITEM}  - name: Loop\n    description: iOS study timer.\n    url: https://github.com/example/loop\n`;
    expect(parseEarlierFile("content/earlier.yml", source)).toEqual([
      { name: "Steady", description: "iOS weight tracker.", url: "https://github.com/example/steady" },
      { name: "Loop", description: "iOS study timer.", url: "https://github.com/example/loop" }
    ]);
  });

  it("rejects links that are not https, missing fields and unknown keys", () => {
    const source = "items:\n  - name: Steady\n    url: http://github.com/example/steady\n    stars: 3\n";
    const problems = problemsOf(() => parseEarlierFile("content/earlier.yml", source)).join("\n");
    expect(problems).toMatch(/items\.0\.description/);
    expect(problems).toMatch(/items\.0\.url: must be an https URL/);
    expect(problems).toMatch(/"stars"/);
  });

  it("rejects a file without a list of items", () => {
    expect(problemsOf(() => parseEarlierFile("content/earlier.yml", ITEM))[0]).toMatch(/^earlier file: /);
  });
});

describe("parseNoteFile", () => {
  const NOTE_FRONTMATTER = "title: First week\ndate: 2026-11-02\nsummary: What broke first.";
  const NOTE_BODY = `The first paragraph,
over two lines.

## What broke

It was the [kernel](https://example.com/kernel).

Then the tests.`;

  const noteSource = (frontmatter = NOTE_FRONTMATTER, body = NOTE_BODY): string => `---\n${frontmatter}\n---\n\n${body}\n`;

  it("parses frontmatter, paragraphs, subheadings and inline links", () => {
    expect(parseNoteFile("content/notes/first-week.md", noteSource())).toEqual({
      slug: "first-week",
      title: "First week",
      date: "2026-11-02",
      summary: "What broke first.",
      body: [
        { kind: "paragraph", paragraph: [{ text: "The first paragraph, over two lines.", href: null }] },
        { kind: "heading", text: "What broke" },
        {
          kind: "paragraph",
          paragraph: [
            { text: "It was the ", href: null },
            { text: "kernel", href: "https://example.com/kernel" },
            { text: ".", href: null }
          ]
        },
        { kind: "paragraph", paragraph: [{ text: "Then the tests.", href: null }] }
      ]
    });
  });

  it("rejects dates that are not real days in the form YYYY-MM-DD", () => {
    for (const date of ["2026-11", "2026-02-30", "2026-1-02", "November 2, 2026"]) {
      const frontmatter = NOTE_FRONTMATTER.replace("date: 2026-11-02", `date: ${date}`);
      expect(problemsOf(() => parseNoteFile("first-week.md", noteSource(frontmatter)))).toEqual([
        "date: must be a date in the form YYYY-MM-DD"
      ]);
    }
  });

  it("rejects missing and unknown frontmatter keys", () => {
    const problems = problemsOf(() => parseNoteFile("first-week.md", noteSource("title: First week\ndate: 2026-11-02\ntags: [a]")));
    expect(problems.join("\n")).toMatch(/summary/);
    expect(problems.join("\n")).toMatch(/"tags"/);
  });

  it("rejects other heading levels, empty subheadings, http links and a bad file name", () => {
    const body = "# Title\n\nText with an [old link](http://example.com).\n\n### Deep\n\n## Empty";
    expect(problemsOf(() => parseNoteFile("First_Week.md", noteSource(NOTE_FRONTMATTER, body)))).toEqual([
      'file name "First_Week" must match ^[a-z0-9-]+$',
      '"# Title" is not allowed, use ## for subheadings',
      '"### Deep" is not allowed, use ## for subheadings',
      'subheading "## Empty" has no text under it',
      'body: link "http://example.com" must be an https URL'
    ]);
  });

  it("keeps lines that only start with a hash sign as text", () => {
    const note = parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "#1 lesson: ship it.\n\n#hashtag stays text."));
    expect(note.body.map((block) => (block.kind === "paragraph" ? block.paragraph[0].text : block.text))).toEqual([
      "#1 lesson: ship it.",
      "#hashtag stays text."
    ]);
  });

  it("rejects a note without text", () => {
    expect(problemsOf(() => parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "")))).toEqual(["the note has no text"]);
  });
});
