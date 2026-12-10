---
title: whodis
subtitle: Terminal tool that shows who is behind a domain.
date: 2026-09
stack: [Node.js, JavaScript, DNS, TLS, RDAP, npm]
links:
  - label: GitHub
    url: https://github.com/Levo-Studio/whodis
  - label: whodiskit on npm
    url: https://www.npmjs.com/package/whodiskit
---

## Context

A small terminal tool that shows where a domain is hosted, who runs its DNS and whether it sits behind a CDN. Node.js, zero dependencies, written mostly by hand.

## Problem

I check where things are hosted almost every day. When a tool catches my eye, I want to know whose servers it runs on, who runs its DNS and whether it hides behind Cloudflare. That meant `dig`, `curl -I` and `openssl s_client` for one question, every single time — three commands too many.

I wanted one command that answers it, and I wanted to write a small terminal program, mostly because I felt like it.

## Decisions

- **I wrote whodis myself, on purpose.** AI is great and I use it for most of my work, but for something this small I wanted the fun of writing it. AI stayed a tool — code completion and the odd tedious function — and the rest of the roughly 1,700 lines I typed myself.
- **I made whodis show its working instead of just guessing.** Proxy detection is a points system: an IP inside a CDN's published range is worth 5, a CDN header 3, a matching server header 1. Five or more means proxied, three or four means likely proxied, and `--detailed` lists the reasons. When a registry like DENIC doesn't publish registrar data, whodis leaves the section out rather than making something up.
- **I kept it at zero dependencies.** The CDN ranges and the RDAP server list ship as snapshots, so nothing gets downloaded at runtime and there's no build step.
- **The only outside service it talks to is ipinfo.io, and that only gets the IP address, never the domain you're looking up.** A lookup tool you can't check is just another black box — this one prints its reasons and lists every server it talks to.

## Result

whodis is small and nothing about it is security-critical, so it's in maintenance mode: I fix things now and then, but no new features are planned. The code is public, so if you want something, write to me or open a pull request.
