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

Score is an iOS app for planning one's Abitur grade. It requires no account, iCloud sync is entirely optional, and when sync is enabled, every field is end-to-end encrypted. The source code is public, and the website is a single static page.

## Problem

When I started building Score, an Abitur app already existed. Its design was underwhelming, which I could have overlooked. What I could not overlook was that it ran entirely on Firebase and kept its code closed. Grades are sensitive data, and with a proprietary app on someone else's backend, nobody can verify where theirs end up.

My aim was an app that calculates the Abitur grade without surrendering anyone's grades to a third party.

## Decisions

Before designing a single screen, I set down the requirements that mattered most to me. The design was derived from that list, and the code came last.

Foremost among those requirements was that entering a grade should be the only effort asked of the user. A grade is typed in, and nothing further is needed.

Drawing on the grades entered so far, Score calculates a projected Abitur grade and surfaces it on the very first screen, so the overall trajectory is apparent at a glance.

The calculation itself is fully transparent. Score shows which courses count, how much weight they carry and why, because a result that cannot be traced is difficult to trust. Deciphering the Baden-Württemberg formula proved the most demanding part of the project, and establishing which courses count, which count double and what is divided by what took considerably longer than designing any screen.

iCloud sync remains optional. When it is enabled, every field is encrypted on the device before upload, so Apple stores the grades without being able to read them, and because the source code is public, anyone can verify this independently.
