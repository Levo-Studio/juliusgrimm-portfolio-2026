---
title: A user ID is not a proof
date: 2026-11-29
summary: Why Velve Auth won't let my own code touch a user's data until it knows the request is really theirs.
---

Most auth bugs aren't fancy. Nobody breaks the crypto. Someone just forgets one check: is the person changing this actually the person it belongs to?

You load the session, grab the user ID from the request and never compare the two. Everything works. Just for the wrong person. I've seen that bug in plenty of security advisories, and I'm pretty sure I'd write it myself on a bad day.

So in Velve Auth I made it impossible to forget. Every function that touches a user's data wants an Actor, not a user ID. And you can't just turn an ID from a request into an Actor. You only get one from something that proves who's asking: a valid session, a used one-time link, a finished OAuth login, a used recovery code, or the app saying out loud "this is maintenance, I know what I'm doing".

If that proof isn't there, the code doesn't compile. It means a few extra types and a bit more typing in every route. Fine by me. I'd rather argue with the compiler than read an advisory with my name on it.
