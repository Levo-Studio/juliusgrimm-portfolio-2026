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

Every provider tells you your data stays where you put it. Almost nowhere is that a property of the system. It's configuration, and configuration can be wrong without anyone noticing.

We went at it from below.

velve-spec is the first piece we'll publish: how Velve is built and why, so nobody has to take our word for it.

## Problem

When I moved Levo Studio from my own servers to Scaleway in October 2026, a small website needed a GitHub Actions workflow, a registry, a container, a domain, DNS and certificates. An app with a database added a private network, database users, an IAM policy, a bucket, CORS and secrets. On Vercel and Supabase the same app is online in about ten minutes, and you still can't say who is able to read its data.

I wanted the ten minutes and an answer to that question.

## Decisions

- **Teams choose regions; Velve never assigns one.** A region nobody picked holds nothing: no copy, no cache, no log. The app picks the primary and moves it on its own, because nobody should have to learn what a primary is to stay online.
- **I had the customer wrong at first.** I started with small software companies losing deals over compliance. A post to around a hundred founders produced exactly two conversations, and both self-host with Docker happily. The people who actually need this are European startups that want to stay in Europe and don't want to pay for DevOps yet.
- **Billing follows the team, not the container.** Per-container pricing punishes you the moment you split a project into services, so limits are pooled across the whole organisation instead.
- **A Postgres-only first product would have been easier to ship and wrong.** The combination is the product; half of it is just another database host.
