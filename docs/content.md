# Content

All content lives in `content/`. `pnpm content:check` validates it, and every build runs that check first, so a broken file never reaches the live site. Files whose name starts with `_`, like a `_template.md`, are never loaded, checked or routed.

## Case studies

One file per case study in `content/projects/`. The filename is the URL: `velve-auth.md` becomes `/projects/velve-auth`. Use lowercase letters, digits and hyphens.

```md
---
title: Velve Auth
subtitle: One line under the title.
date: 2026-09
stack: [TypeScript, PostgreSQL, WebAuthn]
links:
  - label: GitHub
    url: https://github.com/velve-dev/velve-auth
  - label: Velve waitlist
    url: https://velve.dev
---

## Context

What it is. Blank lines separate paragraphs.

## Why I built it

Why it exists. Inline links work: [Velve](https://velve.dev).
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `subtitle` | yes | One line. |
| `date` | yes | `YYYY-MM`. The homepage lists projects newest first. |
| `stack` | yes | Shown as chips under the title of the case study. A chip never wraps inside; on a 320 px phone about 31 characters fit, longer entries are cut off with "…". |
| `links` | yes | `https` only. Shown on the case study as line icons in this order: GitHub for `github.com`, a package for `npmjs.com`, a globe for anything else; the label is the icon's accessible name. For a focus project, the first link that is not GitHub, GitLab or Bitbucket provides the project icon. |
| `section` | no | `focus` or `maintained` (default). See [Homepage sections](#homepage-sections). |
| `lead` | no | `true` puts this focus project first and names the header's focus link after it. Only allowed with `section: focus`. |
| `visible` | no | `false` hides the case study from the site. |

Both sections, `## Context` and `## Why I built it`, are required. Any other field fails the check. Inside a paragraph, `**strong**` and `` `inline code` `` work as well as links.

`visible: false` only hides a page from the site. The repository is public, so drafts belong on your machine until they are ready.

## Homepage sections

The homepage lists case studies in two groups, both newest first:

- **Focus**: projects with `section: focus`, the one with `lead: true` first. Today that is Velve, then Velve Auth. Exactly one visible focus project must have `lead: true`, or the check fails.
- **Projects**: everything with `section: maintained`.

Both sections use the same entry: title, month and subtitle, with hairlines between entries, and the whole entry links to the case study. Focus projects also show their 16 px project icon in front of the title, on the homepage and next to the date on the case study; other projects show no icon, but their titles keep the same indent. Links, stack and body only appear on the case study.

## Notes

A small build log. One file per note in `content/notes/`; the filename is the URL: `first-week.md` becomes `/notes/first-week`. The folder may be missing or empty. Notes appear on the homepage in their own "Notes" section between Focus and Projects, newest first; dates show as `02 / 11 / 2026`. Without a published note, the homepage shows no Notes section, the header has no "Notes" link and no `/notes/…` page exists.

````md
---
title: First week of Velve
date: 2026-11-02
summary: One line for the homepage list and the meta description.
tags: [Velve, Scheduling]
draft: true
---

Paragraphs, separated by blank lines. Inline links work: [Velve](https://velve.dev), so do **strong** and `inline code`.

## A subheading

- A bullet list, one item per line.
- Indented lines continue the item above.

```ts
const fencedCode = "is shown as it is, without highlighting";
```
````

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `date` | yes | `YYYY-MM-DD`. The homepage lists notes newest first. |
| `summary` | yes | One line. |
| `tags` | no | Shown under the title of the note. |
| `draft` | no | `true` keeps the note off the live site. Default `false`. |

The body is paragraphs, `##` subheadings, bullet lists (`-` or `*`) and fenced code blocks. Paragraphs and list items may contain `https` links, `mailto:` links to a plain address (`[me@example.com](mailto:me@example.com)`), `**strong**` and `` `inline code` ``. A line that starts with `#` but is no heading, like `#1 lesson`, stays text. Other heading levels, empty subheadings, unclosed code blocks and other fields fail the check. Published notes appear in the sitemap and carry `BlogPosting` structured data.

### Write, preview, publish

1. **Write.** Copy `content/notes/_template.md` to `content/notes/<slug>.md`. It lists every field with a one-line hint and starts as `draft: true`; delete the hints (everything after `#` on a frontmatter line) and the example body as you go.
2. **Preview.** Run `pnpm dev` and open http://localhost:3000. In development drafts render like published notes, on the homepage, in the header and at `/notes/<slug>`, with "Draft" next to the date. Run `pnpm content:check` to validate it; drafts are checked like any other note.
3. **Publish.** Remove `draft: true` (or set it to `false`), set `date` to the day it goes out and merge. Production builds (`pnpm build`, `pnpm start`, the live site) leave drafts out completely: no homepage entry, no header link, no sitemap entry, and `/notes/<slug>` answers 404.

The repository is public, so a committed draft can be read on GitHub before it is published.

## Icons

Project icons are static files in `public/favicons/`, one per focus project. After adding a focus project with a new website, run:

```bash
pnpm favicons
```

It downloads the icon of every visible focus project and removes files no focus project links to. A focus project without an icon file shows its first letter instead; `pnpm content:check` warns about it.
