---
title: A user ID is not a proof
date: 2026-11-29
summary: Velve Auth can only act for a user once it has proof the request is theirs, and the compiler enforces it.
---

The most common bug in auth code isn't broken crypto. It's one missing line: the check that the user changing something is the user it belongs to. You resolve the session, take a user ID from the request and forget to compare the two, once. Nothing crashes. It just works for the wrong person.

In Velve Auth, every repository method on a user-bound table takes an Actor. An actor looks like a string, but TypeScript won't accept a plain user ID where one is expected. There are exactly five ways to get one, and each starts from a proof: a resolved session, a redeemed one-time token, a consumed OAuth flow, a consumed recovery code, or an explicit maintenance call from the application itself.

So the check can't be forgotten anymore. Without the proof, the code doesn't compile. You can still pass the wrong actor, but you can't skip the question of who is acting.

It costs a handful of extra types and a bit of ceremony in every route. I'll take that trade every time.
