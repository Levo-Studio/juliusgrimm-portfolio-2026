---
title: Making "who is asking" a type in Velve Auth
date: 2026-11-29
summary: How Velve Auth uses a branded TypeScript type so that code can only act for a user after something has proved the request is theirs.
tags: [Velve Auth, TypeScript, Authorization]
projects: [velve-auth]
draft: true
---

I'm building [Velve Auth](https://github.com/velve-dev/velve-auth), the authentication library behind Velve. Most of it is the usual: password hashing, sessions, passkeys, OAuth. This post is about one small part I care about more than its size suggests: how the library decides whose data a piece of code is allowed to touch.

The bug I wanted to rule out is an old one. A route resolves the session, then reads a user ID from the request body and uses that ID to load or change data. If nobody compares the two, anyone with a valid session can act on someone else's account by sending a different ID. It shows up in security advisories of auth libraries again and again, and it is easy to write on a bad day.

## The Rule

Two requirements in the architecture spec cover it:

- **S-OWNER-1:** every repository method on a table with a `user_id` column takes an `actor`.
- **S-OWNER-7:** an actor comes only from a proof of ownership, never from a user ID in a request.

The first one is easy to enforce by review. The second one is the interesting part, because a reviewer can't see where a string came from. The type system can.

## An Actor Is a Branded String

At runtime an `Actor` is just the user's ID. At compile time it carries a brand that a plain string doesn't have:

```ts
declare const actorBrand: unique symbol;

export type Actor = string & { readonly [actorBrand]: "an owner some proof named" };
```

Nothing outside `src/core/db/actor.ts` can create that brand. The file exports five constructors, and each one takes a value that only some other part of the library can produce:

- `actorOfResolvedSession`: a session that session resolution has looked up
- `actorOfRedeemedOneTimeToken`: a one-time token (reset or magic link) that was consumed
- `actorOfConsumedOAuthFlow`: an OAuth flow row the callback has consumed
- `actorOfConsumedRecoveryCode`: a recovery code that was removed on use
- `actorOfMaintenance`: an explicit call where the application takes responsibility itself, for jobs that have no request at all

A repository method then simply asks for one:

```ts
listIdentitiesOwnedBy(input: { readonly actor: Actor }): Promise<Identity[]>;
```

If a route tries to pass `req.body.userId` there, it doesn't compile. The SQL still filters by `user_id`, so the database check is still there; the type just makes sure the value in that filter came from a proof.

## Where Actors Come From in a Route

In the routes the actor is derived from the session the request arrived with, and only from that:

```ts
function actorOf(services: RouteServices, session: Session | null): Actor {
  if (session === null) {
    throw new ConcealedError("cookie_absent");
  }
  const resolved = services.resolutions.get(session);
  if (resolved === undefined) {
    throw new VelveError("internal_error");
  }
  return actorOfResolvedSession(resolved);
}
```

No session, no actor. There is no code path that turns request data into one.

## The Hole I Left Open First

The first version wasn't as tight as it looks now. `actorOfResolvedSession` originally accepted any object with a `userId` field, because TypeScript types are structural. A review caught it: the brand stopped a bare string, but this compiled one line later anyway:

```ts
actorOfResolvedSession({ userId: req.body.userId });
```

At that point nothing in the library produced a real resolved session yet, so there was no proper type to require. I wrote the gap down in the decision log (E-93) instead of patching around it with a cast, together with what had to happen later. Once session resolution existed, `ResolvedSession` got its own brand that only session resolution sets, and the test that recorded the old behaviour was turned into a `@ts-expect-error`. Now that line is a compile error, which is the whole point.

## Logging In Without a Session

The rule got awkward with passkeys as a second factor. Listing, renaming and removing passkeys all take an `Actor`. During login, though, the user has typed a password but has no session yet; they are in a pending state. That state deliberately can't produce an `Actor`, so it has no path into owner-scoped methods.

Taking a plain `userId: string` for that case would have reopened exactly the door S-OWNER-7 is there to close. My first fix was to let the login code mint an `Actor` from the pending state, which needed a cast in a file that says, in a comment, that it does not mint actors on purpose. That was wrong. The passkey methods now accept an owner that is one of two proofs, a resolved session or a pending login, and a bare string satisfies neither. The wording of S-OWNER-1 no longer matches the code one hundred percent for those two methods, and the decision log (E-459) says so instead of hiding it.

## What It Doesn't Do

- It doesn't stop you from passing the wrong actor. If a route resolves the right session and then uses an actor for a different reason, the types are fine with that. It only guarantees that every actor started as a proof.
- It doesn't replace the `user_id` predicate in the SQL. Both stay.
- `actorOfMaintenance` is an escape hatch by design. It is meant for jobs without a request, and every use is visible in a search.

## Feedback

If you see a way to get an `Actor` out of request data, I'd really like to know: send me an email at [me@juliusgrimm.dev](mailto:me@juliusgrimm.dev). The type lives in [src/core/db/actor.ts](https://github.com/velve-dev/velve-auth/blob/main/src/core/db/actor.ts), and the reasoning behind each step is in the decision log in the same repository.
