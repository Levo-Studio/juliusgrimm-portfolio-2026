---
title: velve-spec
subtitle: How Velve was to be built and why.
parent: velve
date: 2026-12
section: archived
stack: [Markdown, Caprock, Gabbro, Basalt]
links:
  - label: Velve waitlist
    url: https://velve.dev
---

## Context

velve-spec is a repository that sets out how Velve was to be built and why, covering the architecture, the decisions and the rules governing Caprock, Gabbro and Basalt. It is written entirely in Markdown, contains no code and was meant to be the first part of Velve to be made public.

## Problem

Before velve-spec, we built Velve Auth, a comprehensive authentication library for TypeScript and PostgreSQL that we published on npm and subsequently archived. The code was never the issue. The issue was that its most valuable asset, namely which rules hold and why, was locked inside a single implementation in a single language and would inevitably have been lost in the next rewrite.

## Decisions

The rules were therefore lifted out of the code and into a dedicated specification. velve-spec documents the architecture, the decisions and the rules for Caprock, Gabbro and Basalt, alongside the rationale for each.

The repository is deliberately free of code. Because it consists solely of Markdown, it was to act as the blueprint against which every implementation would be measured, irrespective of the language that implementation was written in.

velve-spec was also meant to be the first component of Velve we published, since a promise nobody can scrutinize carries little weight. Once public, it would have let anyone see what we were aiming for and examine the rules for themselves rather than taking us at our word.

Basalt, the core of Velve's authentication, followed the same principle of restraint. It was designed to implement only what Velve actually required, which meant passkeys rather than every conceivable login method, and that leanness would have allowed as much of it as possible to be verified through mathematical proofs.

## Result

velve-spec was archived together with Velve in December 2026, before it was ever published.
