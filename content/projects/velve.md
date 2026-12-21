---
title: Velve
subtitle: A European cloud platform for apps, databases and storage.
date: 2026-09
section: archived
stack: [Caprock by Simon Vitzethum, Gabbro by Simon Vitzethum, Rust, TypeScript, PostgreSQL]
links: []
---

## Context

Velve was a European cloud platform for apps, databases and storage, designed so that teams could push their code, pick their regions and be done. Nearly every provider assures customers that their data stays where they put it, yet that assurance almost always rests on configuration rather than on the architecture itself, and configuration can drift without anyone noticing. Velve was therefore built from the kernel up, so that we would be structurally unable to read our customers' data behind their backs. Its first published component was to be velve-spec, which sets out how Velve was to be built and why.

## Problem

In October 2026 I migrated Levo Studio from my own servers to Scaleway, and the overhead was sobering. Even a modest website called for a GitHub Actions workflow, a container registry, a container, a domain, DNS records and certificates. An application backed by a database piled on a private network, database users, an IAM policy, a storage bucket, CORS rules and secrets. On Vercel and Supabase, the same application is live within roughly ten minutes, yet nobody can say with certainty who is able to read its data.

What I set out to build was the convenience of those platforms without that blind spot.

## Decisions

Regions were to be chosen by teams and never assigned by Velve. A region that nobody had selected would hold no data of any kind, whether replicas, caches or logs. Velve would designate the primary itself and relocate it when necessary, sparing teams from having to understand what a primary even is just to stay online.

I initially misjudged the customer. My working assumption was small software companies forfeiting deals over compliance, but a post to around a hundred founders yielded precisely two conversations, and both companies were perfectly content self-hosting with Docker. The people who genuinely needed Velve were European startups determined to stay in Europe and not yet prepared to pay for DevOps.

Billing was anchored to the team rather than to individual containers. Per-container pricing penalizes teams the moment they break a project into separate services, so Velve would pool limits across the entire organization instead.

A Postgres-only launch would have been easier to ship, and I ruled it out deliberately. Velve's value lay in the combination of apps, databases and storage, and a database in isolation would have reduced it to yet another database host.

## Result

In December 2026 we stopped working on Velve, because it was not feasible for the two of us, at least for now. My mission, building alternatives that respect people's privacy, continues with Gentleforms, because my time is better invested there: with Gentleforms I can show something real fairly quickly rather than merely promise it.
