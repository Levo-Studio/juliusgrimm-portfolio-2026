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
| `date` | yes | `YYYY-MM`. The homepage lists projects oldest first. |
| `stack` | yes | Shown as tags on the case study. |
| `links` | yes | `https` only. The first link is highlighted. The first link that is not GitHub, GitLab or Bitbucket provides the icon. |
| `visible` | no | `false` hides the case study from the site. |

Both sections, `## Context` and `## Why I built it`, are required. Any other field fails the check.

`visible: false` only hides a page from the site. The repository is public, so drafts belong on your machine until they are ready.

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
