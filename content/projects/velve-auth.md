---
title: Velve Auth
subtitle: We wrote the operating system. The login was not going to be someone else's.
date: 2026-09
section: focus
stack: [TypeScript, PostgreSQL, Node.js, Argon2id, WebAuthn, "@noble/hashes", GitHub Actions]
links:
  - label: GitHub
    url: https://github.com/velve-dev/velve-auth
  - label: Velve waitlist
    url: https://velve.dev
  - label: "@velve/auth on npm"
    url: https://www.npmjs.com/package/@velve/auth
---

## Context

The authentication library for TypeScript and PostgreSQL behind Velve. It runs in your own process, keeps your users in your own database and answers one question: who is signed in. No roles, no organisations, no third-party service in the loop.

## Why I built it

Velve is built from the kernel up, and sign-in sits at its core. Borrowing an auth library was never really on the table, and the obvious candidate settled it on its own: password hashes without an algorithm marker, no way to rehash them, and since July 2026 owned by Vercel.

So Velve Auth verifies whatever hash you already have, from bcrypt to Firebase's modified scrypt, and quietly replaces it with Argon2id on the next sign-in. Every repository method on a user-bound table takes the acting user in its signature, because most auth advisories come down to that one missing check.

Every decision is written down in a decision log of almost 300 entries, wrong turns included. The reasons are the product; the code is the receipt.
