# Content

All content lives in `content/`. `pnpm content:check` validates it, and every build runs that check first, so a broken file never reaches the live site. Files whose name starts with `_`, like a `_template.md`, are never loaded, checked or routed.

## Case studies

One file per case study in `content/projects/`. The filename is the URL: `velve-spec.md` becomes `/projects/velve-spec`. Use lowercase letters, digits and hyphens.

```md
---
title: Velve
subtitle: A European cloud platform for apps, databases and storage.
description: A European cloud platform for apps, databases and storage. Push your code, pick your regions, done. Built from the kernel up so we can't secretly read your data.
status: in development
date: 2026-09
section: focus
lead: true
stack: [Caprock by Simon Vitzethum, Gabbro by Simon Vitzethum, Rust, TypeScript, PostgreSQL]
links:
  - label: Velve waitlist
    url: https://velve.dev
  - label: GitHub
    url: https://github.com/velve-dev
---

## Context

What it is. Blank lines separate paragraphs.

## Problem

Who has which problem and what it costs them today. Inline links work: [Velve](https://velve.dev).

## Decisions

One paragraph per decision: what I decided, why, and what it costs.

Another decision, separated by a blank line.

## What it does

- Optional. One bullet per feature.

## Result

Optional. Outcomes, numbers, status.

## In hindsight

Optional. What I'd do differently.
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `subtitle` | yes | One line. Shown under the title of the case study and in every row that lists the project. |
| `description` | no | Longer text for the homepage block of the lead project and of every founding project. Falls back to `subtitle`. |
| `status` | no | Lower case, like `in development`. The homepage shows "Currently in development." under the lead project and founding projects, the case study "Since 09 / 2026 · in development". |
| `role` | no | One line, like `Founder & Developer`. The homepage shows it as it is under the block of the lead project and of every founding project, after the status. The case study does not show it. |
| `parent` | no | File name of another project this one belongs to, like `velve`. The case study then links back to the parent, says "part of Velve" and is listed under the parent's Parts. The check fails on an unknown file name. |
| `date` | yes | `YYYY-MM`. The homepage lists projects newest first. |
| `stack` | yes | Shown as chips in the Stack section. |
| `links` | yes | `https` only. Shown as underlined text links in the Links section, labelled with `label`, in this order. |
| `section` | no | `focus`, `founding`, `maintained` (default) or `archived`. See [Homepage sections](#homepage-sections). |
| `lead` | no | `true` puts this focus project first, as the block at the top of Building. Only allowed with `section: focus`. |
| `visible` | no | `false` hides the case study from the site. |

| Section | Required | Content |
|---|---|---|
| `## Context` | yes | Paragraphs. |
| `## Problem` | yes | Paragraphs: who has which problem and what it costs them today. |
| `## Decisions` | yes | Paragraphs, one per decision. Bullet items fail the check. |
| `## What it does` | no | Bullet items. |
| `## Result` | no | Paragraphs: outcomes, numbers, status. |
| `## In hindsight` | no | Paragraphs: what I'd do differently. |

The case study shows the sections in this order, whatever the order in the file, each labelled with its heading. `## Why I built it` is no longer accepted; the check points to `## Problem` and `## Decisions` instead. Any other section or field fails the check. Inside a paragraph or item, `**strong**` and `` `inline code` `` work as well as links.

`visible: false` only hides a page from the site. The repository is public, so drafts belong on your machine until they are ready.

## Homepage sections

The homepage lists case studies in four groups, all newest first:

- **Building**: projects with `section: focus`. The one with `lead: true` comes first as a block with its title, `description`, `status` and `role`; the others follow as rows with title and subtitle. Exactly one visible focus project must have `lead: true`, or the check fails.
- **Founding**: projects with `section: founding`, each as a block like the lead, with its title, `description`, `status` and `role`. Left out when there is none.
- **Projects**: everything with `section: maintained`, as rows with title, subtitle and month (`09 / 2026`).
- **Archive**: projects with `section: archived`, as rows like Projects, at the very bottom just before Contact. Left out when there is none. Their case study says "09 / 2026 · archived" instead of the status and links back to Archive, or to its `parent` if it has one.

Every row links to the case study. Links, stack and body only appear on the case study.

## Notes

A small build log. One file per note in `content/notes/`; the filename is the URL: `first-week.md` becomes `/notes/first-week`. The folder may be missing or empty. The three newest notes appear on the homepage in the "Writing" section just before Projects, with a link to `/notes`, which lists every note grouped by year; dates show as `Nov 2026`. Without a published note, the homepage shows no Writing section and neither `/notes` nor any `/notes/…` page exists.

````md
---
title: First week of Velve
date: 2026-11-02
summary: One line for the homepage list and the meta description.
tags: [Velve, Scheduling]
projects: [velve]
draft: true
---

Paragraphs, separated by blank lines. Inline links work: [Velve](https://velve.dev), so do **strong** and `inline code`.

## A subheading

- A bullet list, one item per line.
- Indented lines continue the item above.

> Lines starting with > form one quote.

```ts
const fencedCode = "is shown as it is, without highlighting";
```
````

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `date` | yes | `YYYY-MM-DD`. The homepage lists notes newest first. |
| `summary` | yes | One line. |
| `tags` | no | Used as structured-data keywords; not shown on the page. |
| `projects` | no | File names of the projects the note is about, like `[velve]`. Default `[]`. The note then appears in the Writing section of each of those case studies; a case study no note names has no Writing section. The check fails on an unknown file name. |
| `draft` | no | `true` keeps the note off the live site. Default `false`. |

The body is paragraphs, `##` subheadings, bullet lists (`-` or `*`), quotes (consecutive lines starting with `>`) and fenced code blocks. The page shows the reading time, the words divided by 230 and rounded up. Paragraphs, list items and quotes may contain `https` links, `mailto:` links to a plain address (`[me@example.com](mailto:me@example.com)`), `**strong**` and `` `inline code` ``. A line that starts with `#` but is no heading, like `#1 lesson`, stays text. Other heading levels, empty subheadings, unclosed code blocks and other fields fail the check. Published notes appear in the sitemap and carry `BlogPosting` structured data.

### Write, preview, publish

1. **Write.** Copy `content/notes/_template.md` to `content/notes/<slug>.md`. It lists every field, most with a one-line hint (`projects` is explained in the table above), and starts as `draft: true`; delete the hints (everything after `#` on a frontmatter line) and the example body as you go.
2. **Preview.** Run `pnpm dev` and open http://localhost:3000. In development drafts render like published notes, on the homepage, in `/notes`, in the feed and at `/notes/<slug>`, with "Draft" next to the date. Run `pnpm content:check` to validate it; drafts are checked like any other note.
3. **Publish.** Remove `draft: true` (or set it to `false`), set `date` to the day it goes out and merge. Production builds (`pnpm build`, `pnpm start`, the live site) leave drafts out completely: no homepage entry, no feed entry, no sitemap entry, and `/notes/<slug>` answers 404.

The repository is public, so a committed draft can be read on GitHub before it is published.
