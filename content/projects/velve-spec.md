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

A repo describing how Velve will be built and why: the architecture, decisions and rules for Caprock, Gabbro and Basalt. Markdown only, no code, and the first part of Velve we'll publish.

## Why I built it

We built Velve Auth first: a complete authentication library for TypeScript and PostgreSQL, public on npm. Then we archived it. The code wasn't the problem. The problem was that the valuable part — which rules hold, and why — lived inside one implementation in one language, and would have gone down with it at the next rewrite.

velve-spec is where those rules are going instead. It describes how Velve is built: the architecture, the decisions and the rules for Caprock, Gabbro and Basalt, and the reasons behind each of them.

I deliberately kept code out of this repo. It's Markdown only, which makes it the blueprint and the memory every implementation gets checked against, whatever language that implementation ends up in.

It will be the first part of Velve we publish, because a promise you can't read isn't worth much. Once it's out, anyone can see what we're aiming for and review the rules instead of trusting us.

Basalt follows the same idea. It's the core of Velve's auth and only does what Velve actually needs — passkeys, not every login method ever invented — so that as much of it as possible can be checked with mathematical proofs.

A spec isn't documentation written after the fact — it's the part of the system that survives every rewrite.
