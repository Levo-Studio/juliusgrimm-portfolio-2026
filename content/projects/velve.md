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

Velve is a European cloud platform for apps, databases and storage: teams push their code, pick their regions and are done. Nearly every provider assures customers that their data stays where they put it, yet that assurance almost always rests on configuration rather than on the architecture itself, and configuration can drift without anyone noticing. Velve is therefore built from the kernel up, so that we are structurally unable to read our customers' data behind their backs. Its first published component will be velve-spec, which sets out how Velve is built and why.

## Problem

In October 2026 I migrated Levo Studio from my own servers to Scaleway, and the overhead was sobering. Even a modest website called for a GitHub Actions workflow, a container registry, a container, a domain, DNS records and certificates. An application backed by a database piled on a private network, database users, an IAM policy, a storage bucket, CORS rules and secrets. On Vercel and Supabase, the same application is live within roughly ten minutes, yet nobody can say with certainty who is able to read its data.

What I set out to build was the convenience of those platforms without that blind spot.

## Decisions

Regions are chosen by teams and never assigned by Velve. A region that nobody has selected holds no data of any kind, whether replicas, caches or logs. Velve designates the primary itself and relocates it when necessary, sparing teams from having to understand what a primary even is just to stay online.

I initially misjudged the customer. My working assumption was small software companies forfeiting deals over compliance, but a post to around a hundred founders yielded precisely two conversations, and both companies were perfectly content self-hosting with Docker. The people who genuinely need Velve are European startups that are determined to stay in Europe and not yet prepared to pay for DevOps.

Billing is anchored to the team rather than to individual containers. Per-container pricing penalizes teams the moment they break a project into separate services, so Velve pools limits across the entire organization instead.

A Postgres-only launch would have been easier to ship, and I ruled it out deliberately. Velve's value lies in the combination of apps, databases and storage, and a database in isolation would have reduced it to yet another database host.
