---
title: Score
subtitle: Abitur planning without the 2009 Excel vibes or mandatory accounts.
date: 2026-08
stack: [Swift, CloudKit, iOS, Next.js, TypeScript, React, Tailwind, GSAP]
links:
  - label: Website
    url: https://score.levo-studio.com
  - label: GitHub (app)
    url: https://github.com/Levo-Studio/score
  - label: GitHub (website)
    url: https://github.com/Levo-Studio/score-website
---

## Context

A local-first iOS grade tracker that syncs through iCloud. No backend, no sign-up, just your data, encrypted and under your control. It calculates your Abitur score correctly, which is more than I managed for weeks.

## Why I built it

I wanted a grade tracker that didn't look like a spreadsheet or demand an account just to log a bad math grade. The real challenge turned out to be the Abitur formula: 42 courses, 40 counted, two doubled, divide by 48, multiply by 40. It took longer to debug than the iCloud sync, and that says something.
