---
title: Levo Studio
subtitle: Software and websites that keep running after the invoice.
description: Software and websites for practices, restaurants, clubs and founders — built in Tübingen, hosted in Amsterdam and kept running afterwards.
role: Founder & Developer
date: 2026-07
section: founding
stack: [TypeScript, Next.js, PostgreSQL, Swift, GitHub Actions, Scaleway]
links:
  - label: levo-studio.com
    url: https://levo-studio.com
---

## Context

Software and websites for practices, restaurants, clubs and founders — built in Tübingen, hosted in Amsterdam and kept running afterwards.

## Problem

The questions I care about answering for clients are where their data lives, who can read it and what happens if I'm gone. A lot of software gets built without anyone being able to answer any of them.

I wanted to build software with a good answer to all three, for practices, restaurants, clubs and founders who don't have an IT department to ask.

## Decisions

- **Clients work with me directly.** There's a conversation, then a written offer before any work starts, and a running version they can click through long before launch.
- **The app, the database and the files run on Scaleway in Amsterdam, and I take care of hosting, updates, backups and monitoring on top.** I used to run my own server cluster. The status page is public, so nobody has to take my word for uptime.
- **Whatever a client needs to change regularly, they can change themselves.** Software you can't touch without calling me isn't finished, it's a dependency.
- **Clients can always leave.** They get the source code, a database dump, the files and an operations manual, so another team can pick up where I stopped. If I ever stop, the application keeps running on Scaleway and moves to the client's own account or another EU host. Being small isn't the risk — being the only one who can run your software is.
