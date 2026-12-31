# Next.js + Cloud Run Template

Production-ready starter for Next.js 16 (standalone output, Node 22 LTS) on Google Cloud Run with:

- Single gated pipeline: CI → Docker Buildx image build once → auto-deploy staging by immutable `@sha256` digest → manual main-only promotion to production.
- Zero-downtime candidate rollouts via [`tpenaflor/platform/.github/workflows/deploy-cloudrun.yml`](https://github.com/tpenaflor/platform/blob/main/.github/workflows/deploy-cloudrun.yml) (no-traffic `candidate` revision, `/api/healthz` + `/` smoke test, then promote).
- Terraform GCP infrastructure via [`tpenaflor/platform//infra/modules/cloudrun-app`](https://github.com/tpenaflor/platform/tree/main/infra/modules/cloudrun-app) (WIF, Artifact Registry cleanup policy, isolated runtime SAs, Firestore, GCS, Secret Manager shells).
- Staging HTTP Basic Auth (`src/proxy.ts`) with `/api/healthz` exemption and `X-Robots-Tag: noindex, nofollow`.
- Weekly Dependabot updates for `github-actions` and grouped minor/patch `npm`.

## Quickstart

Follow the **[New Project in 30 Minutes](https://github.com/tpenaflor/platform/blob/main/docs/new-project-in-30-minutes.md)** guide to provision GCP infrastructure, populate Secret Manager values, wire `deploy/*.env`, and deploy to staging and production.

## Local Development

```bash
npm install
npm run dev
```

## Verification

```bash
npm run lint
npm test
npm run typecheck
npm run build
```
