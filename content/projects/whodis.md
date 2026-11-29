---
title: whodis
subtitle: Domain lookup that shows who is behind a domain, in one place.
date: 2026-09
stack: [Node.js, JavaScript, DNS, TLS, RDAP, npm]
links:
  - label: GitHub
    url: https://github.com/Levo-Studio/whodis
  - label: whodiskit on npm
    url: https://www.npmjs.com/package/whodiskit
---

## Context

A command-line tool that takes a domain and tells you where it actually lives: IP addresses, redirects, response time, the SSL certificate and how long it has left, the DNS provider, the hosting platform and whether a CDN sits in front. No dependencies, installed from npm as whodiskit.

## Why I built it

Every time someone asked where a website is really hosted, I ended up with four browser tabs, a dig command and a guess. whodis does the guessing for me, with a points system for spotting proxies, so "probably behind Cloudflare" turns into an answer with reasons.

It prints everything in color, because plain text is for people with no joy.
