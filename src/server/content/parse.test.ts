import { describe, expect, it } from "vitest";
import { ContentError, parseNoteFile, parseProjectFile } from "@/server/content/parse";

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

## Problem

Because [every app](https://example.com/apps) was a CRM.

## Decisions

- **I log sets, not workouts.** A set is what you remember.`;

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
    expect(project.problem).toEqual([
      [
        { text: "Because ", href: null },
        { text: "every app", href: "https://example.com/apps" },
        { text: " was a CRM.", href: null }
      ]
    ]);
    expect(project.decisions).toEqual([
      [
        { text: "I log sets, not workouts.", href: null, format: "strong" },
        { text: " A set is what you remember.", href: null }
      ]
    ]);
    expect(project.result).toEqual([]);
    expect(project.hindsight).toEqual([]);
  });

  it("puts a project in the maintained section unless it says otherwise", () => {
    expect(parseProjectFile("reps.md", projectSource()).section).toBe("maintained");
    expect(parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: focus`)).section).toBe("focus");
    expect(parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: founding`)).section).toBe("founding");
  });

  it("lets only a focus project lead", () => {
    expect(parseProjectFile("reps.md", projectSource()).lead).toBe(false);
    expect(parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: focus\nlead: true`)).lead).toBe(true);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nlead: true`)))).toEqual([
      "lead: only a project with section: focus can lead"
    ]);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nsection: founding\nlead: true`)))).toEqual([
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

  it("reads the optional description, status, role and parent", () => {
    const project = parseProjectFile(
      "auth.md",
      projectSource(`${FRONTMATTER}\ndescription: Longer text.\nstatus: in development\nrole: Founder & Developer\nparent: velve`)
    );
    expect(project).toMatchObject({ description: "Longer text.", status: "in development", role: "Founder & Developer", parent: "velve" });
    expect(parseProjectFile("reps.md", projectSource()).role).toBeUndefined();
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(`${FRONTMATTER}\nrole: "  "`)))).toEqual(["role: must not be empty"]);
    expect(problemsOf(() => parseProjectFile("velve.md", projectSource(`${FRONTMATTER}\nparent: velve`)))).toEqual([
      "parent: a project cannot be its own parent"
    ]);
  });

  it("reads an optional What it does section as bullet items", () => {
    expect(parseProjectFile("reps.md", projectSource()).features).toEqual([]);
    const body = `${BODY}\n\n## What it does\n\n- Logs sets\n- Times rests,\n  with sound cues`;
    expect(parseProjectFile("reps.md", projectSource(FRONTMATTER, body)).features).toEqual([
      [{ text: "Logs sets", href: null }],
      [{ text: "Times rests, with sound cues", href: null }]
    ]);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, `${BODY}\n\n## What it does\n\nA paragraph.`)))).toEqual([
      'section "## What it does" is empty',
      '## What it does: "A paragraph." is not a bullet item'
    ]);
  });

  it("reads optional Result and In hindsight sections as paragraphs", () => {
    const body = `${BODY}\n\n## Result\n\nShipped in **May**.\n\nStill in use.\n\n## In hindsight\n\nI would start with \`SQLite\`.`;
    const project = parseProjectFile("reps.md", projectSource(FRONTMATTER, body));
    expect(project.result).toEqual([
      [
        { text: "Shipped in ", href: null },
        { text: "May", href: null, format: "strong" },
        { text: ".", href: null }
      ],
      [{ text: "Still in use.", href: null }]
    ]);
    expect(project.hindsight).toEqual([
      [
        { text: "I would start with ", href: null },
        { text: "SQLite", href: null, format: "code" },
        { text: ".", href: null }
      ]
    ]);
  });

  it("rejects an empty Result or In hindsight section", () => {
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, `${BODY}\n\n## Result\n`)))).toEqual([
      'section "## Result" is empty'
    ]);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, `${BODY}\n\n## In hindsight\n\n   \n`)))).toEqual([
      'section "## In hindsight" is empty'
    ]);
  });

  it("rejects a missing section", () => {
    const body = "## Context\n\nOnly context.";
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, body)))).toEqual([
      'missing section "## Problem"',
      'missing section "## Decisions"'
    ]);
  });

  it("requires Problem and Decisions on their own", () => {
    const withoutProblem = BODY.replace("## Problem\n\nBecause [every app](https://example.com/apps) was a CRM.\n\n", "");
    const withoutDecisions = BODY.replace(/\n\n## Decisions[\s\S]*$/, "");
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, withoutProblem)))).toEqual([
      'missing section "## Problem"'
    ]);
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, withoutDecisions)))).toEqual([
      'missing section "## Decisions"'
    ]);
  });

  it("points a Why I built it section to Problem and Decisions", () => {
    const body = `${BODY}\n\n## Why I built it\n\nBecause.`;
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, body)))).toEqual([
      'section "## Why I built it" was replaced by "## Problem" and "## Decisions"'
    ]);
  });

  it("rejects unknown sections, duplicates and text before the first heading", () => {
    const body = `Intro.\n\n${BODY}\n\n## Context\n\nAgain.\n\n## Roadmap\n\nLater.`;
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, body)))).toEqual([
      'section "## Context" appears more than once',
      'unknown section "## Roadmap", expected only "## Context", "## Problem", "## Decisions", "## What it does", "## Result", "## In hindsight"',
      "text before the first ## heading"
    ]);
  });

  describe("Decisions", () => {
    const BEFORE_DECISIONS = BODY.replace(/\n\n## Decisions[\s\S]*$/, "");
    const decisionsOf = (items: string): string => `${BEFORE_DECISIONS}\n\n## Decisions\n\n${items}`;
    const decisionProblemsOf = (items: string): string[] =>
      problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, decisionsOf(items))));

    it("reads items over several lines, with links and code in the reasoning", () => {
      const items = [
        "* **I kept it at zero dependencies.** Every package",
        "  is one more thing to [audit](https://example.com/audit).",
        "- **Config lives in one file.** `reps.json`, nothing else."
      ].join("\n");
      expect(parseProjectFile("reps.md", projectSource(FRONTMATTER, decisionsOf(items))).decisions).toEqual([
        [
          { text: "I kept it at zero dependencies.", href: null, format: "strong" },
          { text: " Every package is one more thing to ", href: null },
          { text: "audit", href: "https://example.com/audit" },
          { text: ".", href: null }
        ],
        [
          { text: "Config lives in one file.", href: null, format: "strong" },
          { text: " ", href: null },
          { text: "reps.json", href: null, format: "code" },
          { text: ", nothing else.", href: null }
        ]
      ]);
    });

    it("accepts reasoning that is only a link", () => {
      const source = projectSource(FRONTMATTER, decisionsOf("- **It is open source.**[Code](https://example.com/code)"));
      expect(parseProjectFile("reps.md", source).decisions[0]).toEqual([
        { text: "It is open source.", href: null, format: "strong" },
        { text: "Code", href: "https://example.com/code" }
      ]);
    });

    it("rejects an item that does not start with a claim", () => {
      expect(decisionProblemsOf("- I kept it at **zero dependencies.** Fewer packages.")).toEqual([
        '## Decisions: "I kept it at **zero dependencies.** Fewe…" must start with a **claim**'
      ]);
      expect(decisionProblemsOf("- `reps.json` is **the config.** One.")).toEqual([
        '## Decisions: "`reps.json` is **the config.** One." must start with a **claim**'
      ]);
    });

    it("rejects a claim without a full stop", () => {
      expect(decisionProblemsOf("- **Zero dependencies** because every package is risk.")).toEqual([
        '## Decisions: claim "Zero dependencies" must end with a full stop'
      ]);
      expect(decisionProblemsOf("- **Zero dependencies**. Every package is risk.")).toEqual([
        '## Decisions: claim "Zero dependencies" must end with a full stop'
      ]);
    });

    it("rejects a claim without reasoning after it", () => {
      expect(decisionProblemsOf("- **I kept it at zero dependencies.**\n- **No accounts.**   ")).toEqual([
        '## Decisions: claim "I kept it at zero dependencies." needs reasoning after it',
        '## Decisions: claim "No accounts." needs reasoning after it'
      ]);
      expect(decisionProblemsOf("- **No accounts**")).toEqual([
        '## Decisions: claim "No accounts" must end with a full stop',
        '## Decisions: claim "No accounts" needs reasoning after it'
      ]);
    });

    it("rejects text that is not a bullet item", () => {
      expect(decisionProblemsOf("- **No accounts.** Nothing to leak.\n\nA paragraph.")).toEqual([
        '## Decisions: "A paragraph." is not a bullet item'
      ]);
    });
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
      '## Problem: link "http://example.com/apps" must be an https URL'
    ]);
  });

  it("rejects mailto: links in a case study, which only allows https", () => {
    const body = BODY.replace("https://example.com/apps", "mailto:me@example.com");
    expect(problemsOf(() => parseProjectFile("reps.md", projectSource(FRONTMATTER, body)))).toEqual([
      '## Problem: link "mailto:me@example.com" must be an https URL'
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
      tags: [],
      projects: [],
      draft: false,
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
    const problems = problemsOf(() => parseNoteFile("first-week.md", noteSource("title: First week\ndate: 2026-11-02\nauthor: me")));
    expect(problems.join("\n")).toMatch(/summary/);
    expect(problems.join("\n")).toMatch(/"author"/);
  });

  it("rejects other heading levels, empty subheadings, http links and a bad file name", () => {
    const body = "# Title\n\nText with an [old link](http://example.com).\n\n### Deep\n\n## Empty";
    expect(problemsOf(() => parseNoteFile("First_Week.md", noteSource(NOTE_FRONTMATTER, body)))).toEqual([
      'file name "First_Week" must match ^[a-z0-9-]+$',
      '"# Title" is not allowed, use ## for subheadings',
      '"### Deep" is not allowed, use ## for subheadings',
      'subheading "## Empty" has no text under it',
      'body: link "http://example.com" must be an https URL or a mailto: address'
    ]);
  });

  it("keeps lines that only start with a hash sign as text", () => {
    const note = parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "#1 lesson: ship it.\n\n#hashtag stays text."));
    expect(note.body).toEqual([
      { kind: "paragraph", paragraph: [{ text: "#1 lesson: ship it.", href: null }] },
      { kind: "paragraph", paragraph: [{ text: "#hashtag stays text.", href: null }] }
    ]);
  });

  it("reads draft: true and rejects a draft flag that is not a boolean", () => {
    expect(parseNoteFile("first-week.md", noteSource(`${NOTE_FRONTMATTER}\ndraft: true`)).draft).toBe(true);
    const problems = problemsOf(() => parseNoteFile("first-week.md", noteSource(`${NOTE_FRONTMATTER}\ndraft: maybe`)));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^draft: /);
  });

  it("reads the projects a note names", () => {
    expect(parseNoteFile("first-week.md", noteSource(`${NOTE_FRONTMATTER}\nprojects: [velve-spec]`)).projects).toEqual(["velve-spec"]);
    const problems = problemsOf(() => parseNoteFile("first-week.md", noteSource(`${NOTE_FRONTMATTER}\nprojects: [Velve Spec]`)));
    expect(problems).toEqual(["projects.0: must be project file names"]);
  });

  it("joins consecutive > lines into one quote", () => {
    const note = parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "Before.\n> Trust has to be\n> **earned**.\nAfter."));
    expect(note.body).toEqual([
      { kind: "paragraph", paragraph: [{ text: "Before.", href: null }] },
      {
        kind: "quote",
        paragraph: [
          { text: "Trust has to be ", href: null },
          { text: "earned", href: null, format: "strong" },
          { text: ".", href: null }
        ]
      },
      { kind: "paragraph", paragraph: [{ text: "After.", href: null }] }
    ]);
  });

  it("reads tags", () => {
    expect(parseNoteFile("first-week.md", noteSource(`${NOTE_FRONTMATTER}\ntags: [Velve Spec, TypeScript]`)).tags).toEqual([
      "Velve Spec",
      "TypeScript"
    ]);
  });

  it("parses bullet lists, strong text, inline code and fenced code blocks", () => {
    const body = [
      "## Rules",
      "",
      "- **S-1:** takes an `actor`.",
      "- wraps over",
      "  two lines",
      "",
      "* starts with a star",
      "",
      "```ts",
      "const a = 1;",
      "",
      "## not a heading",
      "```",
      "",
      "After the code."
    ].join("\n");

    expect(parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, body)).body).toEqual([
      { kind: "heading", text: "Rules" },
      {
        kind: "list",
        items: [
          [
            { text: "S-1:", href: null, format: "strong" },
            { text: " takes an ", href: null },
            { text: "actor", href: null, format: "code" },
            { text: ".", href: null }
          ],
          [{ text: "wraps over two lines", href: null }],
          [{ text: "starts with a star", href: null }]
        ]
      },
      { kind: "code", code: "const a = 1;\n\n## not a heading" },
      { kind: "paragraph", paragraph: [{ text: "After the code.", href: null }] }
    ]);
  });

  it("ends a list at the first line that is neither an item nor indented", () => {
    const note = parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "- one\nAfter."));
    expect(note.body.map((block) => block.kind)).toEqual(["list", "paragraph"]);
  });

  it("keeps the content of an inline code span as it is", () => {
    const note = parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "Call `[a](b)` and **c**."));
    expect(note.body[0]).toEqual({
      kind: "paragraph",
      paragraph: [
        { text: "Call ", href: null },
        { text: "[a](b)", href: null, format: "code" },
        { text: " and ", href: null },
        { text: "c", href: null, format: "strong" },
        { text: ".", href: null }
      ]
    });
  });

  it("accepts mailto: links next to https links, and nothing else", () => {
    const note = parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "Write to [me@example.com](mailto:me@example.com)."));
    expect(note.body).toEqual([
      {
        kind: "paragraph",
        paragraph: [
          { text: "Write to ", href: null },
          { text: "me@example.com", href: "mailto:me@example.com" },
          { text: ".", href: null }
        ]
      }
    ]);

    const body = "[a](mailto:nobody) [b](mailto:me@example.com?subject=x) [c](javascript:alert(1)) [d](tel:+49123)";
    expect(problemsOf(() => parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, body)))).toEqual([
      'body: link "mailto:nobody" must be an https URL or a mailto: address',
      'body: link "mailto:me@example.com?subject=x" must be an https URL or a mailto: address',
      'body: link "javascript:alert(1" must be an https URL or a mailto: address',
      'body: link "tel:+49123" must be an https URL or a mailto: address'
    ]);
  });

  it("rejects an unclosed code block and http links in list items", () => {
    const body = "Text.\n\n- [old](http://example.com)\n\n```\ncode";
    expect(problemsOf(() => parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, body)))).toEqual([
      "a code block is not closed with ```",
      'body: link "http://example.com" must be an https URL or a mailto: address'
    ]);
  });

  it("rejects a note without text", () => {
    expect(problemsOf(() => parseNoteFile("first-week.md", noteSource(NOTE_FRONTMATTER, "")))).toEqual(["the note has no text"]);
  });
});
