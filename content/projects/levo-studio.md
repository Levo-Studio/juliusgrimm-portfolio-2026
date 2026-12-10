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

Levo Studio designs and builds software and websites for practices, restaurants, clubs and founders. The work is developed in Tübingen, hosted in Amsterdam and actively maintained long after launch.

## Problem

For every client project, I want to be able to answer three questions with confidence: where the data resides, who can access it and what happens if I am no longer around. A remarkable amount of software is built without anyone being able to answer a single one of them.

I set out to build software with a sound answer to all three, for practices, restaurants, clubs and founders who have no IT department to turn to.

## Decisions

Clients deal with me directly. Every engagement begins with a conversation and a written proposal before any work commences, and clients can explore a working version of their software well ahead of launch.

All client software, including the application, the database and the files, runs on European managed providers only. I previously operated my own server cluster, but I was the only person able to run it, which is precisely the risk I want to spare my clients. Managed databases, backups and network isolation are also more reliable and more secure at a provider than anything I could maintain on my own, and the time I used to spend patching servers now goes into the software itself. I remain responsible for hosting, updates, backups and monitoring, and the status page is public so that clients can verify uptime for themselves.

Clients can make routine changes entirely on their own. Software that cannot be adjusted without calling me is, in my view, unfinished, because it binds the client to me.

Clients are also free to leave at any time. They receive the source code, a database dump, the files and an operations manual, enabling another team to pick up where I left off. Should I ever stop, the application continues to run on Scaleway and is transferred to the client's own account or another EU host. The genuine risk for a client is not that Levo Studio is small, but that only one person is capable of running their software.
