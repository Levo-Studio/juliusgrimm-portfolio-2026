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

Reps is a minimalist iOS app for logging workouts. It lets users build routines and record sets, repetitions and weight, while a rest timer with audio cues bridges the gap between sets. It requires neither an account nor a cloud, and the keyboard never monopolizes half the screen mid-workout. The accompanying website is a single static page.

## Problem

Hevy is a polished app, but at its core it is also a social network. Workouts sit on its servers, tied to an account, and are visible to followers. A training log is a surprisingly revealing record of when someone gets up, how consistently they train and when they quietly give up, so it discloses far more than most people bargain for.

The notes app is the obvious alternative: one note per workout, ticking off exercises along the way. It covers almost everything, with one conspicuous exception: the rest between sets. The notes app has no timer, so every break means leaving the note, starting a timer in the clock app and then navigating back to the workout.

What I wanted, in short, was the notes app with a rest timer built in.

## Decisions

Reps is conceived as a notebook rather than a fitness platform. Users enter their exercises and tick off their sets, and the app deliberately omits feeds, profiles and any form of comparison with others.

The rest timer sits directly beside the sets. This addresses precisely the shortcoming that made the notes app impractical, as starting a break no longer requires leaving the workout.

Reps dispenses with accounts, cloud storage and followers altogether. Every workout remains on the phone and is never synced, a trade-off I made deliberately: the data stays private, but it exists on that one device alone.
