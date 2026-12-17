# HANDOFF — read this first

A new agent should read `CLAUDE.md`, then this file, then run the commands in "Reproduce".

## Objective
Consolidate and ship PackCheck AI (SIH 2026 PS26034): an AI-assisted packaged-commodity inspection platform. AI extracts evidence; a deterministic rule engine evaluates compliance. Findings are "potential non-compliance", never legal verdicts.

## Owner requirements (summary)
- Canonical repo: `nitishdotdev/PackCheck_AI` only.
- `dakshgoyal1812/Satyalabel` is reference-only. Do not modify, commit to or deploy it. Do not use its exposed API keys. Reuse its code only with licence/permission.
- GitHub is the source of truth. Commit and push every checkpoint.
- Git author identity: Nitish Kumar Singh <nitishkumarsingh.cs@gmail.com>, set in repo-local config. No AI co-author trailers.
- Never claim production readiness without evidence.

## Reference repositories
- Satyalabel (reference only): static HTML/JS site, no package manifest, no LICENSE. Its `api/config.js` exposes provider keys to any browser. Owner must rotate and remove that endpoint. Not our job to fix there.

## Current architecture
npm-workspace monorepo: `apps/web` (React/Vite), `apps/api` (Fastify-style Node API), `apps/ai-service` (OCR/extraction, pluggable providers), `packages/shared` (Zod contracts, domain, env), `packages/db` (Drizzle + SQL migrations), `packages/rule-engine` (deterministic operators), `regulatory/` (source registry and P0 catalog, all `unverified`).

## Current development branch
`overlord/checkpoint-1-baseline-security` (see git log). `main` is at `2b79142`.

## Completed (validated in this session)
- Baseline `npm ci` succeeds (325 packages, 28 audit findings reported by npm, not triaged yet).
- `npm run typecheck`: PASS.
- `npm run build`: PASS.
- `npm test`: FAIL at baseline (1 test), PASS after checkpoint 1 (all 64 tests across 5 packages).
- Security fix: Gemini API key moved from URL query string to `x-goog-api-key` header (`apps/ai-service/src/providers/gemini.ts`).
- Silent fabrication fix: unknown provider names now throw; explicit `gemini` without a key now throws `MISSING_CREDENTIALS` instead of returning demo specimen data (`apps/ai-service/src/providers/unconfigured.ts`).

## Work in progress
- Lint: FAIL (28 errors). 21 in `apps/web`, 7 across `apps/api` and others, mostly `@typescript-eslint/no-explicit-any` and one unused variable. Not yet fixed.

## Pending tasks (priority order)
1. P0 Fix lint errors so `npm run lint` passes, without weakening the rule.
2. P0 Triage the 28 npm audit findings (`npm audit`), upgrading only where safe.
3. P0 Audit upload validation (size, MIME, magic bytes) and rate limiting in `apps/api` and `apps/ai-service`.
4. P0 Prompt-injection review: confirm extracted package text is treated as untrusted data and cannot change instructions.
5. P1 Verify the 15 P0 regulatory rules against official Legal Metrology / FSSAI sources. Keep them `unverified` until a qualified reviewer approves.
6. P1 Replace the default `unconfigured` demo fallback with an explicit, labelled demo mode (owner decision, see DECISIONS.md D-004).
7. P2 Accessibility and UX pass on `apps/web`.
8. P3 Performance measurement (lab only; no field claims).
9. P5 Hackathon demo mode, clearly labelled, never presented as live analysis.

## Known bugs / risks
- Demo specimen fallback still applies when `AI_PROVIDER` is `unconfigured` and no key is set (D-004).
- Gemini OCR provider is labelled `gemini-1.5-flash` as its model version; this should be confirmed against the current API before any accuracy claim.

## Unresolved blockers
- Satyalabel's exposed credentials require action by its owner (Daksh Goyal). Not actionable here.
- Regulatory verification needs qualified review before any rule becomes ACTIVE.

## Test results
See `docs/overlord/VALIDATION.md`.

## Reproduce the environment
```bash
git clone https://github.com/nitishdotdev/packcheck_ai
cd packcheck_ai
git config --local user.name "Nitish Kumar Singh"
git config --local user.email "nitishkumarsingh.cs@gmail.com"
cp .env.example .env   # fill keys locally; never commit .env
npm ci
npm run lint        # currently FAILS (see Pending #1)
npm run typecheck
npm test
npm run build
```
Node: `>=20` required (`.nvmrc`). Verified here with Node 22.23.5, npm 10.9.9.

## Required environment variable names (no values)
`GEMINI_API_KEY`, `GEMINI_API_KEY_SECONDARY` (or `GEMINI_API_KEY_2`), `AI_PROVIDER`, `AI_OCR_PROVIDER`, `USER_LLM_API_KEY`, `USER_LLM_BASE_URL`, `TESSERACT_LANG`, `AI_REQUEST_TIMEOUT_MS`, `AI_MIN_OCR_CONFIDENCE`, `AI_MIN_FIELD_CONFIDENCE`, `AI_MIN_QUALITY_SCORE`, plus database and JWT settings in `.env.example`.

## Deployment
Not yet verified. No production URL is claimed.

## Architectural decisions
See `docs/overlord/DECISIONS.md`.

## Next recommended action
Fix the lint errors (Pending #1), then run `npm audit` triage (Pending #2).

Last update: 2026-12-17 (session timestamp in local IST).
