# Testing

## Unit tests

```bash
pnpm test
```

Vitest with jsdom. Tests sit next to the code they cover (`*.test.ts`, `*.test.tsx`): content parsing and cross-references, analytics, CSP and headers, dates, reading time, and the homepage, case study, writing index and note page rendered from a temporary content fixture, with `NODE_ENV` stubbed where drafts matter (`src/server/content/test-fixture.ts`).

## End-to-end and accessibility tests

```bash
pnpm build
pnpm start
pnpm test:e2e
```

Playwright runs against `http://localhost:3000` (`playwright.config.ts`). The specs in `src/tests/`:

| Spec | Covers |
|---|---|
| `homepage.spec.ts` | homepage sections, Writing only when published notes exist, working note links and `/notes`, drafts and `_` files never published, 404 links that find their targets |
| `security.spec.ts` | CSP nonce on every page including case studies and notes, no CSP violations, security headers, local images only, sitemap, removed routes |
| `legal.spec.ts` | legal pages in English, their footer links, the VAT number, no stale storage facts in the privacy policy |
| `hover.spec.ts` | scrolling under a resting pointer leaves rows unhovered; moving the pointer hovers at once; a finger held on a row on a touch screen shows no hover or pressed state |
| `rows.spec.ts` | a click beside the title of the lead block, the founding block and a project row opens the case study, so does a tap on a touch screen; a block's title lights up only under the pointer; keyboard focus outlines a whole row, but only the title of a block |
| `accessibility.spec.ts` | axe (WCAG 2.1 A and AA) on every page, case study and note, desktop and mobile; landmarks, one `h1`, skip link; no sideways scrolling at 320 px, row dates on the title row, stack chips and the copyright on one line, rows of at least 44 px with one link named after the title, 44 px tap areas for small links |

Install the browser once with `pnpm exec playwright install chromium`.

## Accessibility rules

Every change keeps the site at WCAG 2.1 AA: one `h1` per page, no skipped heading levels, visible keyboard focus, text contrast of at least 4.5:1, usable at 320 px width and 200 % zoom, motion off with reduced motion. The axe spec fails the build otherwise. The public statement is at `/barrierefreiheit`.

## In CI

All of the above runs on every pull request that changes code. See [deployment.md](deployment.md).
