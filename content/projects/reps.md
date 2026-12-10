---
title: Reps
subtitle: Local-only workout tracker for iOS.
date: 2026-08
stack: [Swift, iOS]
links:
  - label: GitHub
    url: https://github.com/Levo-Studio/reps
  - label: Website
    url: https://reps.levo-studio.com
---

## Context

A minimalist iOS workout tracker built for logging sets, not fighting the UX. You get routines, reps, weight, a rest timer and sound cues. No account, no cloud, no keyboard permanently hogging half your screen. The website is a single static page — not everything needs to be overbuilt.

## Problem

I used Hevy for a long time, and honestly, it's a good app. But it's also a social network. My workouts didn't just sit on someone else's server, attached to an account; everyone who followed me could see them too. A workout log is a surprisingly detailed diary — when you're up, how often you show up, and when you quietly stop. On Hevy that diary had an audience, and the follower list on top of it made a neat little social graph.

So I moved to the notes app. One note per workout, a list of exercises, tick them off as you go. That covered almost everything except the two minutes between sets. Notes has no timer, so every rest meant leaving the note, opening the clock, starting a timer and finding my way back. Every set, every workout. It was, frankly, shit.

I wanted the notes app with a timer in it. Nothing more.

## Decisions

- **I built Reps to work like a notebook, not like a fitness platform.** You write down what you're doing and tick it off, and there's no feed, no profile and nothing to compare yourself against.
- **The rest timer lives right next to the sets.** Counting two minutes never means leaving the workout.
- **I deliberately built Reps without any cloud, accounts or followers.** Your workouts stay on your phone, which also means they don't sync anywhere, and that's exactly the trade I wanted in the first place. A workout log isn't a social network — it's a notebook that happens to know how long two minutes is.
