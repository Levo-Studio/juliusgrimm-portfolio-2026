# juliusgrimm.dev

[![CI](https://github.com/Levo-Studio/juliusgrimm-portfolio-2026/actions/workflows/ci.yml/badge.svg)](https://github.com/Levo-Studio/juliusgrimm-portfolio-2026/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

The source of my portfolio at [juliusgrimm.dev](https://juliusgrimm.dev): case studies of the things I build, written in Markdown and rendered with Next.js.

![Homepage of juliusgrimm.dev](docs/images/homepage.webp)

## Highlights

- **A quiet homepage.** A short intro with profile links on the left; the current focus, its build log, the projects and one line of earlier work on the right.
- **Content as files.** Every case study and note is a Markdown file in `content/`. No database, no admin panel, nothing to log into.
- **Validated before every build.** A broken case study fails the build instead of reaching the live site.
- **No cookies, no tracking scripts.** Page views are counted on the server with truncated IP addresses.
- **Strict security headers.** A per-request CSP nonce, no third-party origins, HSTS.
- **Accessible.** WCAG 2.1 AA, checked with axe on every page in CI.
- **Hosted in Europe.** Docker image on Scaleway Serverless Containers in Amsterdam.

## Tech stack

Next.js 16, React 19, TypeScript, Tailwind CSS 4, Zod. Tested with Vitest, Playwright and axe. Built and deployed with GitHub Actions.

## Getting started

Requires Node.js 26 and pnpm 12.

```bash
git clone https://github.com/Levo-Studio/juliusgrimm-portfolio-2026.git
cd juliusgrimm-portfolio-2026
pnpm install
pnpm dev
```

The site runs at http://localhost:3000. No environment variables are needed.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Development server |
| `pnpm build` | Validates content, then builds for production |
| `pnpm start` | Serves the production build |
| `pnpm content:check` | Validates all case studies, notes and the earlier list |
| `pnpm favicons` | Downloads project icons into `public/favicons/` |
| `pnpm lint` / `pnpm typecheck` | ESLint and TypeScript |
| `pnpm test` | Unit tests |
| `pnpm test:e2e` | End-to-end and accessibility tests against a running server |

## Project structure

```
content/          case studies and notes (Markdown), the earlier list (YAML)
docs/             documentation
public/           static files, including project icons
scripts/          content check and favicon download
src/app/          routes: home, case studies, notes, legal pages, health check
src/components/   page sections and shared UI
src/lib/          helpers without server access (analytics, CSP, contact and profile links, formatting)
src/server/       content loading, favicon lookup, GitHub API
src/tests/        Playwright end-to-end and accessibility tests
```

## Documentation

- [Architecture](docs/architecture.md): how a request is handled, rendering, security and privacy
- [Content](docs/content.md): adding and editing case studies, notes and the earlier list
- [Testing](docs/testing.md): unit, end-to-end and accessibility tests
- [Deployment](docs/deployment.md): CI, the merge gate and the path to Scaleway

## Security

Please report vulnerabilities privately, see [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE) © Julius Grimm
