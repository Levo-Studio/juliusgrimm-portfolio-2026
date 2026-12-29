---
title: Why I moved my AI setup to the Terminal
date: 2026-12-26
summary: Why I swapped AI desktop apps for my own terminal-based agent workspace.
tags: [Vendor lock-in, Independence, Privacy]
projects: []
---

I hate it when I talk to an agent about one thing and it randomly connects it to a completely different project. It kept happening because my context was spread across three AI apps. So I removed all AI desktop apps and moved everything into one workspace in my terminal. Now my agents stay on topic, and I'm independent of any single vendor.

## My problem with AI

I love working with AI. Ever since ChatGPT came out, I've used AI to work faster and offload boring, repetitive tasks. But one thing kept frustrating me: my agents' memory, context, files and artifacts were spread across different platforms. Mistral for confidential work, Claude for artifacts and coding, ChatGPT for random questions. This didn't just slow me down, it made me extremely dependent on those vendors. And all of it lived in their databases, so it never really belonged to me.

## The solution I came up with

The truth is, I'd been putting this off for a long time. Moving every file, every artifact and every piece of context into a new system is a lot of work, and I don't have much spare time. But the risk of losing everything was always there, so I did it anyway. Before I started, I wrote down what my new setup had to do:

- **Stay clean:** a clear structure and cleanup routines, so old facts get thrown out quickly.
- **Keep projects apart:** every project has its own files, artifacts and context.
- **Be fast:** creating artifacts and designs has to be as easy as with Claude Artifacts.
- **Work with any provider:** I want to use different coding CLIs and models.

That list made it easy to find the right solution for each point. I went with Obsidian and Obsidian Sync to read files and docs, organize my workspace and sync everything across my devices. For versioning and fast iteration with a safety net, I set up git locally.

I kept the structure simple: everything lives in one `agents` folder. At the top sits a global `Agents.md`, the first file every agent reads. It explains my workspace, sets the rules and tells agents where to find everything else.

```
agents/
├── Agents.md
├── system/
│   ├── global.md
│   └── tools/
└── areas/
    └── gentleforms/
        ├── artifacts/
        ├── brand/
        └── docs/
            ├── architecture.md
            ├── marketing.md
            └── user-experience.md
```

The holy grail is the `system` folder. It holds everything I'd otherwise need a provider for: my own tools, templates, brand kits and my exact git workflow. I even built my own little "Claude design", so agents can draw designs on a pretty canvas, just like Claude.

The heart of it all is the `areas` folder, with one area per project. The one for my latest project, [Gentleforms](https://juliusgrimm.dev/projects/gentleforms), holds the whole brand kit and every decision I make, one md file per topic: architecture, marketing, user experience, you get the idea. Agents only read the file they need, so the context stays short and they don't randomly forget things.

## How I moved everything

I had this one idea, and it just worked: I asked every important session to dump its whole context into one big md file. Then I let an agent set up the workspace, shorten everything and sort it into the right areas. I'd put this off forever, and in the end it took me maybe two afternoons.

## Learnings & outcome

I finally have the AI setup I'd wanted all along. My work belongs to me, not to a chat session or a vendor. I pick whichever AI fits the task, and my context comes with me. And my agents finally stay on topic. You only realize how often they mixed things up once it stops, and then you never want to go back.

It also taught me something I might never have understood otherwise: independence isn't missing out. New updates to your favorite AI app are exciting, and I love great design myself. But a system that fits you exactly makes you far more productive. And if you see a cool feature you want, like slides? Just add another template and move on.

And don't get me wrong: if you only open ChatGPT to make an angry email sound polite, this is absolute overkill. But if you work with AI every day like I do, it's worth every minute of those two afternoons.

## Fun side effect

I can finally put work aside. If you're like me and always have an AI agent app on your phone, you can't just relax, I kept tinkering with my little projects in every spare moment. Now, without my laptop, I actually can't. And for me that's great :)
