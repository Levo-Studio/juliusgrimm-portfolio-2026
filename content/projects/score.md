---
title: Score
subtitle: Abitur grade planner for iOS.
date: 2026-08
stack: [Swift, CloudKit, iOS]
links:
  - label: GitHub
    url: https://github.com/Levo-Studio/score
  - label: Website
    url: https://score.levo-studio.com
---

## Context

A grade planner for the Abitur on iOS. No account, optional iCloud sync with every field encrypted end to end, and the source code is public. The website is a single static page — not everything needs to be overbuilt.

## Problem

There was already an Abitur app. It didn't look good, which I could have lived with. What I couldn't live with was that everything ran through Firebase and none of the code was public. Grades are confidential, and I like knowing where confidential data ends up — with a closed app on someone else's backend, I simply had no way to check.

I wanted to work out my Abitur grade without handing my grades to anyone.

## Decisions

- **Before I designed anything, I wrote down what actually mattered to me.** The design came second, the code came last.
- **I wanted entering grades to be the whole job.** You type in a grade and that's it.
- **I put the projection on the first screen.** Score shows where your Abitur is heading at a glance, based on the grades you already have.
- **I made the calculation transparent, because a number you can't follow is a number you can't trust.** Score shows what counts, how much it counts and why. The hardest part was understanding the Baden-Württemberg formula in the first place. Which courses count, which count double and what gets divided by what took me longer to get right than any screen in the app.
- **I made iCloud sync optional, and every field is encrypted on the device before it goes anywhere.** If you turn sync on, Apple stores your grades but can't read them — and since the source is public, you can check that yourself instead of taking my word for it. Transparency isn't a feature here — it's the same idea twice: you can see how your grade is calculated, and you can see where your grades go.
