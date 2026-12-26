---
title: Why I moved my AI setup to the Terminal
date: 2026-12-21
summary: Why I don't use AI desktop apps anymore and instead built my own terminal-based workspace for agents, using git and Obsidian.
tags: [Vendor lock-in, Independence, Privacy]
projects: []
---

If you want to skip reading all of this, here's everything from this note in a nutshell: I removed all AI desktop apps from my workflow and instead migrated everything to a terminal-based workspace. This accelerates my workflows and keeps me independent from vendors.

## My problem, working with AI

I love working with AI. Ever since the release of ChatGPT I use AI as a tool to accelerate my work and to offload repeating and boring tasks. But the one thing that kept frustrating me was having my agent's memory, context, files and artefacts spread across different AI platforms. Mistral for confidential work, Claude for artefacts & coding and ChatGPT for the occasional random questions. This didn't only slow down my working pace, but it also made me extremely dependent on those different vendors. My work, context files and artefacts were stored only in their databases and therefore didn't belong to me.

## The solution, I came up with

The truth is, I've been putting this migration off for a long time. Migrating every file, every artefact, every context to a different system is a lot of work and I am not the person who has a lot of time between all of my different obligations. But since the risk of losing all my work was inevitably there, I chose to do it anyway. I thought a lot about how to structure my workspace, with as little trade-offs as possible, while having the most flexibility and vendor-independence as possible. So I started by listing all the things I wouldn't want to lose at all and narrowed it down to four major points:

1. My agent workspace needs a clear structure and cleanup routines, so old facts get thrown out quickly and everything stays up to date.
2. My agent workspace needs to be project focused, with clear separation of files, artefacts and context files.
3. Artefacts & designs need to be as simple and fast as with Claude Artefacts.
4. My agent workspace needs to work with all kinds of different coding CLIs and model providers.

This list made it incredibly easy for me to find the optimal solution for all of them. It was clear I want to use Obsidian with Obsidian Sync to read files and docs, organize my workspace and sync it to all my devices. Then I wondered how to work with versioning and how to iterate fast, while having a safety net, so I set up git locally.

Structure wise, I went for a simple but organized file system. There is one folder called `agents`, and in there I have only a few root folders and files, plus one global `Agents.md`. This is the first file every agent reads. It describes the whole structure of my workspace and tells agents how to behave. It maps out all folders and which rules live in which folders and files.

Then there is the holy grail of rulesets: the `system` folder. Because I want to be independent of different providers, I had to build my own `tools`: artefacts, docs, brand kits and my exact git workflow for my workspace. A `global.md` describes the structure of the `system` folder and tells agents when to use which tool. Every tool gets its own folder, with exact guides on how to use it and templates. For instance, I created my own little "Claude design" with a template. It is a program that shows agents how to draw designs using HTML, how to structure the files in folders, and it holds a default `canvas.html` that shows every design on a pretty canvas, just like Claude does.

And finally there is the content heart of my workspace: one folder named `areas`. In it, my different projects. Every project gets its own area, with its own guidelines and structures. For example there's an area for my latest project [Gentleforms](https://juliusgrimm.dev/gentleforms). It holds every context file, every decision and the whole brand kit of Gentleforms. Every time I continue working on Gentleforms, every decision I make is added to md files, one for each topic; architecture, marketing, user experience, you get the idea. Not only does the work I do belong to me, but it also makes me independent from any single chat session. There is no endless memory in one session, an agent forgets when its context gets full. Depending on the topic I'm working on, agents only read the md file of that exact topic. Context stays short, and agents are actually smarter that way, because they won't forget things randomly.

## Learnings & outcome

I finally built the AI setup I wanted all along. I can work with artefacts, files and context, independent from chat sessions. I can use whatever AI provider suits the task best, without losing context or depending on a single provider. And one of the things I actually notice every day, but didn't talk about yet: agents don't connect random stuff to the wrong projects. I hate it when I talk about one thing with an agent and it randomly connects it to a different project that has nothing to do with the question I asked. You might underestimate how often you notice this, but I promise you, once you set up your own terminal-based agent workspace, you never want to go back.

And this tells me something very important that I might never have understood without actually building it. Independence may seem like missing out on everything. A new update to your favourite provider's AI app is exciting. I love great design myself, but having a system that exactly fits your needs makes you so much more productive. Yes, you have to build all the tools you might need yourself, and that may seem like missing out, but it isn't. Actually, if you see an exciting tool call you want to adapt (e.g. slides), you can just add another template along with an md and move on with your day.

And don't get me wrong, if you use AI just for the occasional "how do I fix my Blender", this is absolutely overkill. This setup is just my approach as an AI power user. And it does everything I need, but nothing more.

## Fun side effect

I can actually put work aside. When you always have an AI agent app on your phone and you're like me, you can't just relax. In every small moment I kept working on my little projects. But now, when I don't have my laptop with me, I actually can't. And for me this is great :)
