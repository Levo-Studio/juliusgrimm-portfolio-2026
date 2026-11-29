# Deployment

Everything runs in one workflow, `.github/workflows/ci.yml`.

## Pull requests

| Job | Runs when |
|---|---|
| Detect changes | always |
| Content check | always |
| Lint, typecheck, test, build | code changed |
| Dependency audit | code changed |
| End-to-end tests | code changed |
| Docker image build | code changed |
| **ci-passed** | always: green when every job succeeded or was skipped |

A pull request that only touches `content/projects/*.md`, `content/stack.yml`, `docs/*.md`, root Markdown files or `LICENSE` runs the content check only. Anything else runs everything.

`ci-passed` is the single required check for merging into `main`.

## Merging to main

A push to `main` runs every job, then **Deploy to Scaleway**, only if `ci-passed` is green:

1. Build the Docker image (layer cache in GitHub Actions, base image always pulled fresh).
2. Push it to the Scaleway Container Registry (`rg.nl-ams.scw.cloud`) as `build-<run>`, `main-<sha>` and `latest`, and verify the digests.
3. Point the Serverless Container at `build-<run>` and wait until it reports `ready`.

Deploys run one at a time and never cancel each other. A failed deploy leaves the previous version online. A manual run (`workflow_dispatch`) deploys the current `main`.

## Configuration

| Name | Where | Purpose |
|---|---|---|
| `SCW_SECRET_KEY` | secret in the `production` environment | registry login and container update |
| `SCW_CONTAINER_ID` | repository variable | the Serverless Container to update; deploy is skipped while empty |

The app itself needs no environment variables.

## Container

`Dockerfile`: Node.js 26 on Alpine, pinned by digest. pnpm is installed in the version from `packageManager`. The image runs `next start` on port 3000 as a non-root user and ships `content/`, which the app reads at runtime. Health check: `GET /api/health`.

## Dependencies

Dependabot opens weekly pull requests for npm, GitHub Actions and the Docker base image. They go through the same checks.

## Rollback

Revert the change on `main` with a pull request; the next deploy ships the previous state. In an emergency, point the container at an earlier `build-<run>` tag in the Scaleway console.
