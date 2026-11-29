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
| `/notes/[slug]` | `src/app/notes/[slug]/page.tsx`, only answers for published notes (drafts too in `next dev`) |
| `/impressum`, `/datenschutz`, `/barrierefreiheit` | `src/app/…/page.tsx`, shared layout in `src/components/legal/` |
| `/api/health` | `src/app/api/health/route.ts`, used by uptime monitoring |
| `/sitemap.xml`, `/robots.txt` | `src/app/sitemap.ts`, `src/app/robots.ts` |

## Layout

One container holds the header, every page body and the footer: at most 1000 px of content with 24 px gutters (`CONTAINER_CLASS` in `src/components/shared/layout.ts`), so every page's edges line up with the header. The header renders once in the root layout: the logo, links to the homepage sections that exist (the focus link is named after the lead project) and the theme toggle. The toggle has two buttons, light and dark, drawn as line icons. Until the visitor picks one, the site follows the system colour scheme and the matching button shows as pressed; a choice is stored in `localStorage` and applied by the pre-paint script, with no way back to following the system. Below the `md` breakpoint (768 px) the section links are hidden and the logo and the toggle share one row. The footer holds the legal links, the source link and the date of the last commit on `main`.

Homepage sections, legal pages and the 404 page are built from one row: a 160 px label column, a 40 px gap and the content column, which wraps below the label below the `md` breakpoint (768 px). Case studies and notes span the full container instead.

Every font size lives as a named token in `src/app/globals.css` (`text-display`, `text-title`, `text-body`, `text-label` and so on), together with its line height and tracking, and `src/lib/utils.ts` tells the class merger about them. Sizes that are one step smaller on phones use `clamp()` and reach their desktop size at 768 px; on desktop the name is 60 px, case study and note titles 44 px, body text 19 px, entry titles 17 px. Spacing stays on the 4 px scale. Colours are tokens there too, one set for dark and one for light. Every control and every homepage entry keeps a tap area of at least 44 px.

## Homepage

The intro opens the page at full width: the name as the only `h1`, the `@levo-studio` link to Levo Studio, a row of icon links (GitHub, LinkedIn, Email, WhatsApp) and the about text. The icon paths live in `src/lib/line-icons.ts`, the profile links in `src/lib/profile-links.ts`; email and phone come from `src/lib/contact.ts`, which the legal pages use too.

Below follow labelled rows, each with a small mono label as its `h2` and every entry title as an `h3`:

1. **Focus**: the `section: focus` project with `lead: true` first, then the other focus projects (Velve, then Velve Auth).
2. **Notes**: every published note newest first, as entries like the ones below with the date in place of the month and the summary in place of the subtitle. Rendered only when at least one published note exists; notes with `draft: true` only show in `next dev`, marked "Draft".
3. **Projects**: one entry per `maintained` project.

Focus, Notes and Projects share one entry: title with the month at the right of the same row, then the subtitle, separated by hairlines. The title link stretches over the whole entry, so the entry is the tap target and takes the `.row-link` hover from `src/app/globals.css` (tint, accent edge, an 8 px indent). The list pulls the entries' padding outwards, so titles and subtitles start on the label's left edge, months end on the container's right edge and only the hover tint reaches past them; the visible gap between intro, Focus and Projects is the same (64 px on desktop, 48 px on phones). Focus entries show their 16 px project icon in front of the title.

## Motion

Motion is CSS only, in `src/app/globals.css`, with no animation library and no client script. On load the children of `.enter` (the homepage's intro and sections, and the parts of a case study or note) fade in and rise 16 px one after another, 80 ms apart for at most five steps. Inside the homepage sections, entries below the first screen rise in as they scroll into view through a scroll-driven animation (`animation-timeline: view()`); browsers without it show them straight away. Timings and the easing curve are tokens on `:root`. With reduced motion nothing animates, and without the animations nothing is hidden.

## Case studies and notes

Both share one article layout (`src/components/shared/article.tsx`) across the full container width: "← Home" above it, then one mono meta line with the date (a focus project's icon in front of it, a note's "Draft" marker after it in `next dev`), the title as `h1`, the subtitle (case study) or tags (note), link icons and stack chips (case study) and the body with `h2` subheadings. Link icons start at the text edge and keep a 44 px tap area. Note bodies add bullet lists, inline code and fenced code blocks, which scroll sideways on their own instead of widening the page. "← Home" returns to the entry the visitor came from.

The 404 page keeps the `.row-link` hover from `src/app/globals.css` for its destination rows.

## Content

`src/server/content/parse.ts` turns one Markdown file into a project or a note: strict schemas (Zod), paragraphs with inline links, strong text and inline code. A project has exactly two sections; a note has paragraphs, optional `##` subheadings, bullet lists and fenced code blocks, parsed by the same small hand-written parser, without a Markdown library. `collect.ts` reads everything except files starting with `_`, collects errors per file and sorts projects and notes newest first; a missing `content/notes/` folder means no notes. `index.ts` drops draft notes unless `NODE_ENV` is `development`, so every page, the header and the sitemap see the same set. `scripts/check-content.ts` runs the same code before every build. Format: [content.md](content.md).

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
