---
title: Why I moved my AI setup to the Terminal
date: 2026-12-26
summary: Why I swapped AI desktop apps for my own terminal-based agent workspace.
tags: [Vendor lock-in, Independence, Privacy]
projects: []
---

If you want to skip the details, here's this note in a nutshell: I removed all AI desktop apps and migrated everything to a terminal-based workspace. This accelerates my workflows and keeps me independent from vendors.

## My problem, working with AI

I love working with AI. Ever since ChatGPT came out, I've used it to accelerate my work and offload boring, repetitive tasks. But one thing kept frustrating me: my agent's memory, context, files and artefacts were spread across different AI platforms, Mistral for confidential work, Claude for artefacts & coding, ChatGPT for random questions. This didn't just slow me down, it made me extremely dependent on those vendors. And all of it lived in their databases, so it never really belonged to me.

## The solution, I came up with

The truth is, I'd been putting this migration off for a long time. Moving every file, every artefact, every piece of context into one new system is a lot of work, and I don't have much time between my obligations. But the risk of losing all my work was always there, so I did it anyway. I thought long and hard about how to structure my workspace, with as few trade-offs as possible, but maximum flexibility and vendor-independence. So I listed what I couldn't afford to lose and narrowed it down to four points:

- It needs a clear structure and cleanup routines, so old facts get thrown out quickly and everything stays up to date.
- It needs to be project focused, with clear separation of files, artefacts and context files.
- Artefacts & designs need to be as simple and fast as with Claude Artefacts.
- It needs to work with all kinds of different coding CLIs and model providers.

That list made it easy to find the right solution for each point. I went with Obsidian and Obsidian Sync to read files and docs, organize my workspace and sync everything across my devices. For versioning and fast iteration with a safety net, I set up git locally.

Structure-wise, I kept it simple but organized: one `agents` folder with a few root folders and files, plus one global `Agents.md`, the first file every agent reads. It describes my workspace, tells agents how to behave, and maps out which rules live in which folders and files.

Then comes the holy grail of rulesets: the `system` folder. To stay independent of any provider, I built my own `tools`, artefacts, docs, brand kits and my exact git workflow. A `global.md` describes the folder and tells agents when to use which tool. Every tool gets its own folder with guides and templates. Take my little "Claude design", for instance: a program that shows agents how to draw designs in HTML and structure the files, with a default `canvas.html` that presents every design on a pretty canvas, just like Claude.

And finally, the heart of it all: an `areas` folder with one area per project, each with its own guidelines and structures, like the area for my latest project [Gentleforms](https://juliusgrimm.dev/projects/gentleforms). It holds every context file, every decision and the whole brand kit of [Gentleforms](https://juliusgrimm.dev/projects/gentleforms). Each decision I make while working on [Gentleforms](https://juliusgrimm.dev/projects/gentleforms) lands in md files, one per topic, architecture, marketing, user experience, you get the idea. My work belongs to me now, and I'm independent from any single chat session, because a session has no endless memory, an agent forgets once its context is full. Depending on the topic, agents only read the md file for exactly that topic. Context stays short, which actually makes agents smarter, because they won't forget things randomly.

## Learnings & outcome

I finally built the AI setup I'd wanted all along: artefacts, files and context that work independent from chat sessions, and any AI provider I like for the task at hand, without losing context or depending on a single vendor. And one thing I notice every day, but never mentioned before: agents don't connect random stuff to the wrong projects. I hate it when I talk about one thing with an agent and it randomly connects it to a different project that has nothing to do with my question. You might underestimate how often this happens, but once you've set up your own terminal-based agent workspace, you never want to go back.

And it taught me something I might never have understood otherwise: independence isn't missing out. New updates to your favourite provider's AI app are exciting, and I love great design myself, but a system that fits your needs exactly makes you far more productive. Sure, you have to build the tools you need yourself, but that isn't missing out either. See an exciting tool call you want to adapt, like slides? Just add another template along with an md and move on.

And don't get me wrong: if you only use AI for the occasional "how do I fix my Blender", this is absolutely overkill. It's just my approach as an AI power user: it does everything I need, but nothing more.

## Fun side effect

I can finally put work aside. If you're like me and always have an AI agent app on your phone, you can't just relax, I kept tinkering with my little projects in every spare moment. Now, without my laptop, I actually can't. And for me that's great :)
