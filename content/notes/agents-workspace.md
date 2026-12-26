---
title: Why I moved my AI setup to the Terminal
date: 2026-12-21
summary: Why I swapped AI desktop apps for my own terminal-based agent workspace.
tags: [Vendor lock-in, Independence, Privacy]
projects: []
---

If you want to skip reading all of this, here's everything from this note in a nutshell: I removed all AI desktop apps and migrated everything to a terminal-based workspace. This accelerates my workflows and keeps me independent from vendors.

## My problem, working with AI

I love working with AI. Ever since ChatGPT came out, I use it to accelerate my work and offload repeating and boring tasks. But the one thing that kept frustrating me was having my agent's memory, context, files and artefacts spread across different AI platforms. Mistral for confidential work, Claude for artefacts & coding and ChatGPT for the occasional random questions. This not only slowed me down, it also made me extremely dependent on those vendors. All of it lived only in their databases, so it didn't really belong to me.

## The solution, I came up with

The truth is, I've been putting this migration off for a long time. Moving every file, every artefact, every context into one new system is a lot of work, and I don't have much time between my obligations. But the risk of losing all my work was always there, so I did it anyway. I thought a lot about how to structure my workspace, with as few trade-offs as possible, but maximum flexibility and vendor-independence. So I listed the things I wouldn't want to lose and narrowed it down to four points:

- It needs a clear structure and cleanup routines, so old facts get thrown out quickly and everything stays up to date.
- It needs to be project focused, with clear separation of files, artefacts and context files.
- Artefacts & designs need to be as simple and fast as with Claude Artefacts.
- It needs to work with all kinds of different coding CLIs and model providers.

This list made it easy to find the right solution for each of them. It was clear to me that I want to use Obsidian with Obsidian Sync: to read files and docs, organize my workspace and sync everything to all my devices. Then I wondered how to handle versioning and iterate fast while having a safety net, so I set up git locally.

Structure-wise, I went for a simple but organized file system: one folder called `agents` with only a few root folders and files, plus one global `Agents.md`. This is the first file every agent reads. It describes the structure of my workspace, tells agents how to behave, and maps out which rules live in which folders and files.

Then there is the holy grail of rulesets: the `system` folder. To be independent of any provider, I built my own `tools`: artefacts, docs, brand kits and my exact git workflow. A `global.md` describes the `system` folder and tells agents when to use which tool. Every tool gets its own folder with guides and templates. For instance, my own little "Claude design": a program that shows agents how to draw designs using HTML and how to structure the files, and holds a default `canvas.html` that shows every design on a pretty canvas, just like Claude does.

And finally, the content heart of my workspace: one folder named `areas`, with one area per project, each with its own guidelines and structures. For example there's an area for my latest project [Gentleforms](https://juliusgrimm.dev/gentleforms). It holds all context files, all decisions and the whole brand kit of Gentleforms. Every time I work on Gentleforms, each decision is added to md files, one per topic; architecture, marketing, user experience, you get the idea. Not only does my work belong to me now, but I'm also independent from any single chat session: a session has no endless memory, an agent forgets once its context is full. Depending on the topic, agents only read the md file of that exact topic. Context stays short, and agents are actually smarter that way, because they won't forget things randomly.

## Learnings & outcome

I finally built the AI setup I wanted all along: I can work with artefacts, files and context independent from chat sessions, and use whatever AI provider suits the task best, without losing context or depending on a single provider. And one of the things I actually notice every day, but didn't talk about yet: agents don't connect random stuff to the wrong projects. I hate it when I talk about one thing with an agent and it randomly connects it to a different project that has nothing to do with my question. You might underestimate how often this happens, but I promise you, once you set up your own terminal-based agent workspace, you never want to go back.

And this taught me something important I might never have understood without building it. Independence may seem like missing out. A new update to your favourite provider's AI app is exciting, and I love great design myself, but a system that exactly fits your needs makes you so much more productive. Yes, you have to build the tools you need yourself, but that isn't missing out. If you see an exciting tool call you want to adapt (e.g. slides), just add another template along with an md and move on.

And don't get me wrong, if you use AI just for the occasional "how do I fix my Blender", this is absolutely overkill. This setup is just my approach as an AI power user: it does everything I need, but nothing more.

## Fun side effect

I can actually put work aside. When you always have an AI agent app on your phone and you're like me, you can't just relax. I kept working on my little projects in every small moment. But now, when I don't have my laptop with me, I actually can't. And for me this is great :)
