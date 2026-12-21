---
title: Why I put Velve on hold to build Gentleforms
date: 2026-12-21
summary: Why we stopped work on Velve this month, what remains of it, and what I am building instead.
tags: [Velve, Gentleforms, Privacy]
projects: [velve, gentleforms]
---

This month we stopped working on Velve, because it was not feasible for the two of us, at least for now. My time now goes into a new project, Gentleforms.

## What Velve was meant to be

Since September 2026, Velve had been our attempt at a European cloud platform for apps, databases and storage. Teams would push their code, pick their regions and be done. Nearly every provider assures customers that their data stays where they put it, yet that assurance almost always rests on configuration rather than on the architecture itself, and configuration can drift without anyone noticing. Velve was therefore built from the kernel up, on Caprock and Gabbro by Simon Vitzethum, so that we would be structurally unable to read our customers' data.

The need was real. When I moved Levo Studio from my own servers to Scaleway in October 2026, even a modest website called for a GitHub Actions workflow, a registry, a container, a domain, DNS records and certificates, and an application with a database added a private network, database users, an IAM policy, a bucket, CORS rules and secrets. On Vercel and Supabase the same application is live in roughly ten minutes, yet nobody can say with certainty who is able to read its data. Velve was supposed to offer that convenience without the blind spot.

Along the way, we made a number of decisions. Data would only ever live in regions a team had chosen. Billing would follow the team rather than the container. And I deliberately ruled out a Postgres-only launch, because the value lay in the combination of apps, databases and storage. I also learned that I had misjudged the customer at first: a post to around a hundred founders produced exactly two conversations, and both companies were perfectly content self-hosting with Docker.

## Why we stopped

Velve was not feasible for the two of us, at least for now. Its case study stays on this site, in the Archive at the bottom of the homepage, together with velve-spec, the specification that was meant to be the first part of Velve we published.

## What stays

What remains is the mission behind everything on this site: building alternatives that respect people's privacy, rather than complaining about the ones that do not. I now pursue it with Gentleforms, because my time is better invested there. With Gentleforms I can show something real fairly quickly, rather than merely promise it.

## What comes next: Gentleforms

Gentleforms is a form builder whose responses are end-to-end encrypted.

Most online forms still hand their responses to the provider in readable form. The major players, Google Forms and Microsoft Forms, and even European services such as Tally and Typeform, are excellent products and easy to use, yet none of them encrypts responses end to end. That is a serious shortcoming wherever information calls for encryption: in schools and the public sector, in finance and in healthcare.

It is particularly acute for companies with 50 or more employees, which in the EU are required to provide a whistleblowing channel through which staff can report misconduct, ideally anonymously. Most of them either buy expensive specialist software or fall back on Microsoft Forms and cheaper alternatives, frequently plain email. Gentleforms is meant for all of them.

Responses are encrypted end to end, because readable responses on the provider's servers are precisely the problem. The builder is meant to be as easy to use as the tools people already know. Gentleforms is hosted in Europe, and the entire project will be open source.

The domain is registered, but there is no website yet. The code will be published in the [Gentleforms organization on GitHub](https://github.com/gentleforms), and a website will follow. Until then, you can follow Gentleforms on Bluesky at [@gentleforms.com](https://bsky.app/profile/gentleforms.com).
