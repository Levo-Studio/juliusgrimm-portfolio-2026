# Content

All content lives in `content/`. `pnpm content:check` validates it, and every build runs that check first, so a broken file never reaches the live site.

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
| `stack` | yes | Shown as tags on the case study. |
| `links` | yes | `https` only. The first link is highlighted. The first link that is not GitHub, GitLab or Bitbucket provides the icon. |
| `section` | no | `focus` or `maintained` (default). See [Homepage sections](#homepage-sections). |
| `lead` | no | `true` makes this focus project the large lead entry. Only allowed with `section: focus`. |
| `visible` | no | `false` hides the case study from the site. |

Both sections, `## Context` and `## Why I built it`, are required. Any other field fails the check.

`visible: false` only hides a page from the site. The repository is public, so drafts belong on your machine until they are ready.

## Homepage sections

The homepage lists case studies in two sections, both newest first:

- **Focus**: projects with `section: focus`. The one with `lead: true` leads as a large entry; the others sit beneath it as sub-entries of the same block. Today that is Velve with Velve Auth under it. Exactly one visible focus project must have `lead: true`, or the check fails.
- **Maintained**: everything else, as compact entries.

## Notes

A small build log. One file per note in `content/notes/`; the filename is the URL: `first-week.md` becomes `/notes/first-week`. The folder may be missing or empty. Without a note, the homepage shows no Notes section and no `/notes/…` page exists.

```md
---
title: First week of Velve
date: 2026-11-02
summary: One line for the homepage list and the meta description.
---

Paragraphs, separated by blank lines. Inline links work: [Velve](https://velve.dev).

## A subheading

More paragraphs.
```

| Field | Required | Notes |
|---|---|---|
| `title` | yes | |
| `date` | yes | `YYYY-MM-DD`. The homepage lists notes newest first. |
| `summary` | yes | One line. |

The body is paragraphs with inline `https` links and optional `##` subheadings. Other heading levels, empty subheadings and other fields fail the check. Notes appear in the sitemap and carry `BlogPosting` structured data.

## Icons

Project icons are static files in `public/favicons/`. After adding a project with a new website, run:

```bash
pnpm favicons
```

Without an icon the project shows its first letter instead.

## Stack

`content/stack.yml` holds the stack section of the homepage: a list of groups, each with a caption, a color (`green`, `orange`, `red`, `blue`) and its tags.

```yaml
groups:
  - caption: Things causing compile errors.
    color: green
    tags: [React, TypeScript, Next.js]
```

## Earlier

`content/earlier.yml` holds the Earlier list at the bottom of the homepage: older projects with a name, one line and an `https` link to the repository.

```yaml
items:
  - name: Steady
    description: iOS weight tracker. Data stays in Apple Health.
    url: https://github.com/Levo-Studio/steady
```
