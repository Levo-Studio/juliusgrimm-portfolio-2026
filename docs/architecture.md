# Architecture

A small Next.js app with no database. Content comes from files, every page is rendered on the server per request, and the browser talks to nobody but this site.

## Request flow

1. **Proxy** (`src/proxy.ts`) runs for every page request. It
   - creates a fresh CSP nonce and sets the Content Security Policy and the other security headers,
   - hands the nonce to the page through a request header,
   - counts the page view in the background (see [Analytics](#analytics)).
2. **Page** (`src/app/…`) renders on the server. It reads content through `src/server/content`, which parses and validates the files once per process in production and on every request in development.
3. **Response** goes out. Next.js puts the nonce on its own scripts; there is no hand-written inline script.

Pages render per request because the nonce must be new for every response; the root layout calls `connection()` so that no page is prerendered. Static pages would need `'unsafe-inline'` scripts.

## Routes

| Route | Source |
|---|---|
| `/` | `src/app/page.tsx` → `src/components/sections/homepage.tsx` |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` |
| `/notes` | `src/app/notes/page.tsx`, every published note grouped by year; 404 without notes |
| `/notes/[slug]` | `src/app/notes/[slug]/page.tsx`, only answers for published notes (drafts too in `next dev`) |
| `/impressum`, `/datenschutz`, `/barrierefreiheit` | `src/app/…/page.tsx`, shared layout in `src/components/legal/` |
| `/api/health` | `src/app/api/health/route.ts`, used by uptime monitoring |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `src/app/robots.ts` |

## Layout

One column, one typeface (Inter, self-hosted through `next/font` with its optical-size axis; monospace text uses the system `ui-monospace` stack), dark only. The root layout holds a container of at most 960 px of content with 32 px gutters (20 px below 640 px) around every page and the footer. The footer holds the copyright and links to the source code and the legal pages.

Every page is a stack of sections (`src/components/shared/section.tsx`): a 160 px label column in muted 14 px text and a content column with a flexible basis of 560 px, so the label moves above the content once the container is narrower than 720 px. Sections have 40 px of padding above and 48 px below. Case studies, notes, the writing index and the legal pages cap the content column at 640 px.

Every page starts with the identity block (`src/components/shared/site-header.tsx`) inside the `header` landmark: the logo (`public/jg_logo.png`, 40 px in a circle with a hairline border), the name and "Privacy advocate". On the homepage the name is the page's `h1`; everywhere else it links home.

Lists of projects and notes use one row (`src/components/shared/rows.tsx`): title in 500 weight, subtitle in muted 14 px text, and on the right the date in 12 px monospace (`Nov 2026` for notes, `09 / 2026` for maintained and archived projects), separated by hairlines. The title is the row's only link; a pseudo-element stretches it over the whole row (`.stretched-link`), so the whole row is the tap target while the link's name stays the title. The lead and founding blocks on the homepage are clickable on their whole area the same way, but look and hover like before: only the title lights up, and only under the pointer.

Design tokens live in `src/app/globals.css`: colours (`bg` #070708, `fg` #EDEDED, `muted` #8F8F8F, `soft` #BEBEBE, `hairline` #1A1A1C, `line` #232325, `surface` #0F0F10, `raised` #111113, `accent` #5BE38B, `underline` #3A3A3D), four text sizes with their line heights (12/20, 14/20, 16/28, 20/28, plus 13/20 for stack chips) and the default transition (200 ms, `ease`). Small links that are not part of running text get the `.hit` class, which extends their tap area to at least 44 × 44 px without changing the layout; a block title keeps it, so the title lights up in the same band as before. Focus is a 2 px accent outline; a focused row draws it around the whole row, a focused block around its title.

## Hover and touch

Every hover style uses the custom `hover` variant from `src/app/globals.css`:

- Hover follows the input, not the device. `src/components/shared/scroll-hover-guard.tsx`, the only client component, sets `data-pointer` on `<html>` on the first `pointermove` from a mouse, trackpad or pen (an iPad with a trackpad included) and removes it on a touch `pointerdown`. Hover styles apply only while `data-pointer` is set and `data-scrolling` is not.
- The guard sets `data-scrolling` on `scroll` and removes it on the next `pointermove` that really changes the pointer position, and 150 ms after the scroll ends if the pointer moved in between. Content sliding under a resting cursor never lights up a row, and the first real movement shows the hover at once. There is no hover delay.
- Touch input gets no hover and no pressed state, so a tap goes straight to the page without a flash, and `-webkit-tap-highlight-color` is transparent.

A row's hover is a `#111113` tint, a 2 px accent edge, an accent title and a 12 px shift of its text (`.row-shift`; the date stays); the lead and founding blocks have no row hover, only their title turns accent under the pointer; icon buttons get a surface background and a border; links get an accent underline.

## Homepage

`src/components/sections/homepage.tsx`, in this order:

1. **Intro**: three paragraphs, the middle one in the `soft` tone, and the icon links GitHub, Email and LinkedIn as 36 px buttons. The copy and the contact sentence live in `src/components/sections/about-text.tsx`; the profile links in `src/lib/profile-links.ts`, email and phone in `src/lib/contact.ts`.
2. **Building**: the lead focus project as a block (title link, `description`, "Currently {status}.", `role`), then the other focus projects as rows without a date.
3. **Founding**: every `founding` project as a block like the lead. Left out when there is none.
4. **Writing**: the three newest published notes and a link to `/notes`. Left out when there is no published note.
5. **Projects**: one row per `maintained` project.
6. **Archive**: one row per `archived` project, with its month. Left out when there is none.
7. **Contact**: one sentence with links to email, GitHub, LinkedIn and Levo Studio.

## Motion

Motion is CSS only, in `src/app/globals.css`, with no animation library. On load the sections inside `main` fade in and rise 16 px one after another, 80 ms apart for at most five steps. Hover and press states ease over 200 ms. With reduced motion nothing animates, transitions are off and rows do not shift.

## Case studies and notes

A case study (`src/app/projects/[slug]/page.tsx`) is one labelled section per block: the header (back link to Building, Founding, Projects, Archive or the parent project; `h1`; subtitle; a monospace line such as "Since 09 / 2026 · in development", "09 / 2026 · archived" or "09 / 2026 · part of Velve"), Context, Problem, Decisions, What it does, Result and In hindsight (the optional ones only when the file has them), Parts (projects whose `parent` is this one), Stack as chips, Writing (published notes that name the project in `projects`; left out when none does), Links as underlined text links and Next (the parent first, then the projects that follow in homepage order, two at most; not on the lead project).

A note (`src/app/notes/[slug]/page.tsx`) has a back link to the writing index, the title as `h1`, a monospace line with month, "Draft" in `next dev` and the reading time (words divided by 230, rounded up, `src/lib/reading-time.ts`), the body (`src/components/shared/note-body.tsx`) and "More writing" rows for the other notes. Body spacing: 24 px between blocks, 40 px above a subheading, 8 px below it. Code blocks scroll sideways on their own instead of widening the page.

The 404 page and the legal pages use the same sections. The legal pages are in English.

## Content

`src/server/content/parse.ts` turns one Markdown file into a project or a note: strict schemas (Zod), paragraphs with inline links, strong text and inline code. A project has the sections Context, Problem and Decisions (paragraphs, one per decision) and the optional What it does list and Result and In hindsight sections; a note has paragraphs, optional `##` subheadings, bullet lists, quotes and fenced code blocks, parsed by the same small hand-written parser, without a Markdown library. `collect.ts` reads everything except files starting with `_`, collects errors per file and checks that every `parent` and every project a note names exists, and sorts projects and notes newest first; a missing `content/notes/` folder means no notes. `index.ts` drops draft notes unless `NODE_ENV` is `development`, so every page and the sitemap see the same set. `scripts/check-content.ts` runs the same code before every build. Format: [content.md](content.md).

## Security

- **CSP** (`src/lib/security-headers.ts`): `default-src 'self'`, scripts only with the nonce and `'strict-dynamic'`, images, fonts and connections only from the site itself, no framing.
- **Headers**: HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy, camera, microphone and geolocation disabled. `X-Powered-By` is off.
- **No runtime fetching of third-party content.** The server only talks to the self-hosted analytics instance.
- **No secrets at runtime.** The app needs no environment variables.

## Privacy

- **No cookies and no browser storage.** The site writes nothing to `localStorage`, `sessionStorage` or cookies. The only client script sets `data-pointer` and `data-scrolling` attributes on the page.
- **Fonts** are bundled with the build, nothing is loaded from Google.
- **Analytics**: see below.

## Analytics

Page views go to a self-hosted [Umami](https://umami.is) instance, sent by the server, not the browser (`src/lib/analytics.ts`).

- Only real navigations on `juliusgrimm.dev` count. Prefetches, assets, `/api/*` and other hosts (local, CI) are ignored.
- Requests with Do Not Track or Global Privacy Control are not counted.
- Sent per view: path, referrer, language, user agent and the IP truncated to /24 (IPv4) or /48 (IPv6). The full IP never leaves the server.
- The request runs after the response, so it never slows a page down, and gives up after two seconds.

If every visit in Umami shows the same country, set `CLIENT_IP_HEADER=x-client-ip` on the Umami container.
