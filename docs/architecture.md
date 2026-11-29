# Architecture

A small Next.js app with no database. Content comes from files, every page is rendered on the server per request, and the browser talks to nobody but this site.

## Request flow

1. **Proxy** (`src/proxy.ts`) runs for every page request. It
   - creates a fresh CSP nonce and sets the Content Security Policy and the other security headers,
   - hands the nonce to the page through a request header,
   - counts the page view in the background (see [Analytics](#analytics)).
2. **Page** (`src/app/…`) renders on the server. It reads content through `src/server/content`, which parses and validates the files once per process in production and on every request in development.
3. **Response** goes out. Next.js puts the nonce on its own scripts; the only hand-written inline script is the theme script that runs before the first paint (`src/components/shared/pre-paint-script.tsx`).

Pages render per request because the nonce must be new for every response. Static pages would need `'unsafe-inline'` scripts.

## Routes

| Route | Source |
|---|---|
| `/` | `src/app/page.tsx` → `src/components/sections/homepage.tsx` |
| `/projects/[slug]` | `src/app/projects/[slug]/page.tsx` |
| `/notes/[slug]` | `src/app/notes/[slug]/page.tsx`, only answers for notes that exist |
| `/impressum`, `/datenschutz`, `/barrierefreiheit` | `src/app/…/page.tsx`, shared layout in `src/components/legal/` |
| `/api/health` | `src/app/api/health/route.ts`, used by uptime monitoring |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `src/app/robots.ts` |

## Homepage

Two columns from `lg` up, one column below (intro first). The left column is a short, sticky intro: logo and theme toggle, the name as the only `h1`, an `@levo-studio` link, a row of icon links (GitHub, LinkedIn, Email, WhatsApp, Levo Studio) and the about text. The icon paths and link targets live in `src/lib/profile-links.ts`; email and phone come from `src/lib/contact.ts`, which the legal pages use too.

The main column has no section captions. Top to bottom:

1. **Focus**: the `section: focus` project with `lead: true` as the large entry (month, icon, title, subtitle, links). The other focus projects sit beneath it as one compact line each (Velve Auth under Velve).
2. **Build log**: under the same rail, labelled "Building" plus the lead's title, every note newest first with date, title and summary. Rendered only when at least one note exists and a lead exists.
3. **Projects**: one compact row per `maintained` project: icon, title linking to the case study, subtitle, month and links.
4. **Earlier**: one line, "Earlier:" followed by the names from `content/earlier.yml`, each linking to its repository.

Rows share the `.row-link` hover in `src/app/globals.css`: each row sets its own `--row-pad`, and hover adds to it. Case studies and notes share the article header (`src/components/shared/article-header.tsx`), body typography and footer; the case study shows its stack as one muted line.

## Content

`src/server/content/parse.ts` turns one Markdown file into a project or a note, and `content/earlier.yml` into the earlier list: strict schemas (Zod), paragraphs and inline links. A project has exactly two sections; a note has paragraphs and optional `##` subheadings. `collect.ts` reads everything, collects errors per file and sorts projects and notes newest first; a missing `content/notes/` folder means no notes. `scripts/check-content.ts` runs the same code before every build. Format: [content.md](content.md).

## Security

- **CSP** (`src/lib/security-headers.ts`): `default-src 'self'`, scripts only with the nonce and `'strict-dynamic'`, images, fonts and connections only from the site itself, no framing.
- **Headers**: HSTS, `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy, camera, microphone and geolocation disabled. `X-Powered-By` is off.
- **No runtime fetching of third-party content.** Project icons are static files, downloaded by `scripts/sync-favicons.ts`, which only accepts real images and rejects SVGs with scripts or event handlers.
- **No secrets at runtime.** The app needs no environment variables.

## Privacy

- **No cookies.** The browser only stores the theme choice (`localStorage`) and, for one navigation, the scroll position on the homepage (`sessionStorage`).
- **Fonts** are bundled with the build, nothing is loaded from Google.
- **Analytics**: see below.

## Analytics

Page views go to a self-hosted [Umami](https://umami.is) instance, sent by the server, not the browser (`src/lib/analytics.ts`).

- Only real navigations on `juliusgrimm.dev` count. Prefetches, assets, `/api/*` and other hosts (local, CI) are ignored.
- Requests with Do Not Track or Global Privacy Control are not counted.
- Sent per view: path, referrer, language, user agent and the IP truncated to /24 (IPv4) or /48 (IPv6). The full IP never leaves the server.
- The request runs after the response, so it never slows a page down, and gives up after two seconds.

If every visit in Umami shows the same country, set `CLIENT_IP_HEADER=x-client-ip` on the Umami container.
