# juliusgrimm.dev

My portfolio. Next.js and TypeScript, case studies as Markdown files, hosted on Scaleway in Amsterdam.

Live at [juliusgrimm.dev](https://juliusgrimm.dev).

## Add or edit a case study

Create or edit a file in `content/projects/` and open a pull request. The homepage stack lives in `content/stack.yml`.

Format and examples: [docs/content.md](docs/content.md)

## Run locally

```bash
pnpm install
pnpm dev
```

## Checks

```bash
pnpm content:check
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e
```

Every pull request runs these in CI. A pull request that only changes content or docs runs the content check only. Merging requires the `ci-passed` check.

## Deploy

Every merge to `main` runs the full CI. When it passes, GitHub Actions builds a Docker image and deploys it to Scaleway Serverless Containers (nl-ams).

## Security

See [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
