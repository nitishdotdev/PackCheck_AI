# HANDOFF — read this first

A new agent should read `CLAUDE.md`, then this file, then run the commands under "Reproduce".

## Objective
Consolidate and ship PackCheck AI (SIH 2026 PS26034): AI-assisted packaged-commodity inspection. AI extracts evidence; a deterministic rule engine evaluates compliance. Findings are "potential non-compliance", never legal verdicts.

## Owner requirements (summary)
- Canonical repo: `nitishdotdev/PackCheck_AI` only.
- `dakshgoyal1812/Satyalabel` is reference-only. Do not modify, commit or deploy it. Do not use its exposed keys.
- GitHub is the source of truth. Commit and push every checkpoint.
- Git author: Nitish Kumar Singh <nitishkumarsingh.cs@gmail.com>, repo-local config. No AI co-author trailers.
- Never claim production readiness without evidence.

## Current branch and commits
- Branch: `overlord/checkpoint-1-baseline-security` (pushed).
- All work is committed and pushed. Code head is `adaa17d` (upload limits `4f0ef60` before it). The record commit is the one that adds D-012 to D-014. Always check `git rev-parse HEAD` and `git ls-remote origin refs/heads/overlord/checkpoint-1-baseline-security`.
- `main` is at `2b79142`. No PR is open (see Blockers).

## Current architecture
npm-workspace monorepo: `apps/web` (React/Vite SPA), `apps/api` (Fastify API, Drizzle on Postgres), `apps/ai-service` (pluggable OCR/AI providers), `packages/shared` (Zod contracts, domain, env), `packages/db` (Drizzle schema + SQL migrations), `packages/rule-engine` (deterministic operators), `regulatory/` (P0 catalog, all `unverified`).

## Operating modes (D-004)
Set `AI_PROVIDER`:
- `gemini`: production. Requires `GEMINI_API_KEY`. Missing key is an error.
- `demo`: explicit simulated data, labelled DEMO DATA in the UI.
- `unconfigured` (default): no OCR invented; NOT CONFIGURED banner; manual review.

## Completed and verified
- Baseline recorded. Lint 0 errors. Typecheck passes. 72 tests pass. Build passes.
- Gemini key in header, not URL.
- Unknown provider throws; key-less gemini throws.
- Default mode no longer produces demo output.
- Upload bytes must match declared image type (JPEG/PNG/WebP signatures).
- `drizzle-orm` → 0.45.4 and `@fastify/jwt` → 10.2.9 (both were advisory-affected).

## Pending, priority order
1. (done) T-06a/b/c: dimension limit, file-count limit, rate limiting (4f0ef60).
2. T-05c: classify the 4 remaining moderate production findings.
3. (done) Honest OCR geometry and confidence (adaa17d, D-012).
4. T-07: prompt-injection review. D-013 applied; adversarial fixtures open.
5. T-08: verify the 15 P0 rules against official sources; add effective-date filtering.
6. T-15: run the stack end to end and confirm the DEMO and NOT CONFIGURED banners render.
7. T-13 zod 4, T-14 vitest 5 migrations (dedicated checkpoints).
8. T-10 accessibility, T-11 performance, T-12 hackathon demo.

## Known bugs and gaps
- `listActiveVersions` no longer filters by effective date. Regulatory correctness gap until T-08.
- Banners depend on `provider` being present in the persisted run; not yet verified in a running app.
- Rate limiter state is in memory: per process, resets on restart. Not shared across instances.
- `JWT_SECRET` minimum is 16 characters (T-17 to raise).

## Blockers
- **Draft PR not created.** GitHub's integration returned `403 Resource not accessible by integration` for PR creation, and the `gh` CLI fallback was denied by the auto-mode classifier. Needs owner action: either grant the integration PR write permission, or open the PR manually from:
  `https://github.com/nitishdotdev/PackCheck_AI/pull/new/overlord/checkpoint-1-baseline-security`
- **Satyalabel credential exposure**: owner Daksh Goyal must rotate keys and remove `api/config.js`. Not actionable here.
- **Regulatory rules**: cannot be activated by agents; need qualified review.
- **Remaining npm advisories**: accepted with reachability arguments for `shell-quote` and `react-router`; `zod` needs a major migration.

## Reproduce
```bash
git clone https://github.com/nitishdotdev/packcheck_ai
cd packcheck_ai
git checkout overlord/checkpoint-1-baseline-security
git config --local user.name "Nitish Kumar Singh"
git config --local user.email "nitishkumarsingh.cs@gmail.com"
cp .env.example .env     # never commit .env
npm ci
npm run lint && npm run typecheck && npm test && npm run build
```
Node `>=20` (`.nvmrc`). Verified on Node 22.23.5, npm 10.9.9.

## Environment variable names (values never recorded here)
`AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_API_KEY_SECONDARY` (or `GEMINI_API_KEY_2`), `AI_OCR_PROVIDER`, `USER_LLM_API_KEY`, `USER_LLM_BASE_URL`, `TESSERACT_LANG`, `AI_REQUEST_TIMEOUT_MS`, `AI_MIN_OCR_CONFIDENCE`, `AI_MIN_FIELD_CONFIDENCE`, `AI_MIN_QUALITY_SCORE`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `WEB_ORIGIN`, database settings. See `.env.example`.

## Deployment
Not verified. No production URL is claimed.

## Next recommended action
Commit and push the records update, then run T-15 (end-to-end stack check) before adding more features. The draft PR (T-16) is still blocked by the integration's 403.

Last update: 2026-12-18.
