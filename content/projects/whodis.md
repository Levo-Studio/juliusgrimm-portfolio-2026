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

whodis is a compact command-line tool that reveals where a domain is hosted, who operates its DNS and whether it sits behind a CDN. It is written in Node.js, has no dependencies and was largely written by hand.

## Problem

I check where websites and tools are hosted almost daily. Whenever something catches my eye, I want to know whose servers it runs on, who handles its DNS and whether it is concealed behind Cloudflare. Answering that used to require three separate commands every time: `dig`, `curl -I` and `openssl s_client`.

I wanted a single command that settles the question, and, admittedly, I simply wanted to write a small terminal program of my own.

## Decisions

I wrote whodis largely by hand. I rely on AI for most of my work, but for a project of this scale I wanted the satisfaction of programming it myself. AI was confined to code completion and the occasional tedious function, and I typed the bulk of the roughly 1,700 lines myself.

whodis substantiates its findings rather than merely asserting them. Proxy detection relies on a points system in which an IP address within a CDN's published range scores 5, a CDN header 3 and a matching server header 1. A total of five or more is reported as proxied, three or four as likely proxied, and the `--detailed` flag lists the reasoning behind each verdict. In the same spirit, whodis refrains from filling gaps with guesswork: if a registry such as DENIC does not publish registrar data, the section is simply omitted.

The tool has no dependencies whatsoever. The CDN address ranges and the list of RDAP servers ship as snapshots, so nothing is fetched at runtime and no build step is required.

whodis contacts exactly one external service, ipinfo.io, and discloses only the IP address to it, never the domain being looked up.

## Result

Since whodis is small and not security-critical, it is now in maintenance mode. I address issues as they arise, but no new features are planned. The code is public, and suggestions and pull requests are welcome.
