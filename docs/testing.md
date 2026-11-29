# Testing

## Unit tests

```bash
pnpm test
```

Vitest with jsdom. Tests sit next to the code they cover (`*.test.ts`, `*.test.tsx`): content parsing, analytics, CSP and headers, favicon lookup, highlighting, formatting, and the homepage, header, case study and note page rendered from a temporary content fixture, with `NODE_ENV` stubbed where drafts matter (`src/server/content/test-fixture.ts`).

## End-to-end and accessibility tests

```bash
pnpm build
pnpm start
pnpm test:e2e
```

Playwright runs against `http://localhost:3000` (`playwright.config.ts`). The specs in `src/tests/`:

| Spec | Covers |
|---|---|
| `homepage.spec.ts` | homepage sections, Notes section and header link only when published notes exist, working note links, drafts and `_` files never published, 404 links that find their targets |
| `security.spec.ts` | CSP nonce on every page including case studies and notes, no CSP violations, security headers, project icons, the two-button theme toggle following the system until a choice is stored, sitemap, removed routes |
| `legal.spec.ts` | legal pages and their footer links |
| `accessibility.spec.ts` | axe (WCAG 2.1 A and AA) on every page, case study and note in light and dark mode, desktop and mobile; landmarks, one `h1`, skip link; no sideways scrolling at 320 px, homepage entries as single tap targets of at least 44 px; at 320 px a one-row header without section links, entry dates on the title row and titles on the label's left edge, stack chips and footer phrases on one line |

Install the browser once with `pnpm exec playwright install chromium`.

## Accessibility rules

Every change keeps the site at WCAG 2.1 AA: one `h1` per page, no skipped heading levels, visible keyboard focus, text contrast of at least 4.5:1, usable at 320 px width and 200 % zoom, motion off with reduced motion. The axe spec fails the build otherwise. The public statement is at `/barrierefreiheit`.

## In CI

All of the above runs on every pull request that changes code. See [deployment.md](deployment.md).
