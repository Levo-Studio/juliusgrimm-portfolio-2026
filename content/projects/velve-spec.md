---
title: velve-spec
subtitle: How Velve is built and why.
status: not public yet
parent: velve
date: 2026-12
section: focus
stack: [Markdown, Caprock, Gabbro, Basalt]
links:
  - label: Velve waitlist
    url: https://velve.dev
---

## Context

velve-spec is a repository that sets out how Velve will be built and why, covering the architecture, the decisions and the rules governing Caprock, Gabbro and Basalt. It is written entirely in Markdown, contains no code and will be the first part of Velve to be made public.

## Problem

Before velve-spec, we built Velve Auth, a comprehensive authentication library for TypeScript and PostgreSQL that we published on npm and subsequently archived. The code was never the issue. The issue was that its most valuable asset, namely which rules hold and why, was locked inside a single implementation in a single language and would inevitably have been lost in the next rewrite.

## Decisions

The rules have therefore been lifted out of the code and into a dedicated specification. velve-spec documents the architecture, the decisions and the rules for Caprock, Gabbro and Basalt, alongside the rationale for each.

The repository is deliberately free of code. Because it consists solely of Markdown, it acts as the blueprint against which every implementation is measured, irrespective of the language that implementation is written in.

velve-spec will also be the first component of Velve we publish, since a promise nobody can scrutinize carries little weight. Once it is public, anyone can see what we are aiming for and examine the rules for themselves rather than taking us at our word.

Basalt, the core of Velve's authentication, follows the same principle of restraint. It implements only what Velve actually requires, which means passkeys rather than every conceivable login method, and that leanness allows as much of it as possible to be verified through mathematical proofs.
