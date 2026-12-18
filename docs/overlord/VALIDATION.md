# VALIDATION LOG

Environment: Node v22.23.5, npm 10.9.9, Linux sandbox. Every row below is an actual command run in this session.

## Checkpoint history

| Commit | Lint | Typecheck | Test | Build | Notes |
|---|---|---|---|---|---|
| `2b79142` baseline | FAIL (28) | PASS | FAIL (1) | PASS | `main` |
| `b22b4be` checkpoint 1 | FAIL (28) | PASS | PASS (64) | not run | provider fixes |
| `c6f73e6` lint resolved | PASS | PASS | PASS (64) | PASS | typed fixes, no rules disabled |
| current (uncommitted at time of writing) | PASS | PASS | PASS (72) | PASS | dependency upgrades, upload signature, demo-mode separation, UI banners |

Test counts by package in the current state: ai-service 18, api 29, web 3, db 3, shared 19.

## Dependency upgrades

- `npm install` after bumping `drizzle-orm` to `^0.45.4` (api, db) and `@fastify/jwt` to `^10.2.9` (api): exit 0.
- `npm audit`: 28 → 25 total. Production tree: 10 → 7.

## What is NOT yet validated

- No end-to-end run of the running API, AI service and web stack. Banners and upload route are validated by unit tests and typecheck only.
- No browser test of the banners.
- No test of the `@fastify/jwt` v10 auth flow beyond the existing auth tests passing.
- No deployment smoke test.
- No accessibility or performance measurement.
- The upload signature check is validated by unit tests on the storage class, not through the multipart route.

## Second session (2026-12-18)

| Commit | Lint | Typecheck | Test | Build | Notes |
|---|---|---|---|---|---|
| `17ceacb` (verified at start) | PASS | PASS | PASS (72) | PASS | audit still 25 findings (5 critical, 4 high, 16 moderate) |
| `4f0ef60` upload limits and rate limits | PASS | PASS | PASS (83) | PASS | |
| `adaa17d` honest OCR geometry and prompt boundary | PASS | PASS | PASS (90) | PASS | |

Not yet validated: end-to-end stack run, browser checks of banners and evidence regions, Zod 4 and Vitest 5 migrations, regulatory rule verification.

## Advisory triage branch `overlord/advisory-triage-nonbreaking` (2026-12-18)
- Command: `npm audit fix` (no --force). Lockfile only; no package.json range changed.
- Pipeline: lint PASS, typecheck PASS, test PASS (90 tests), build PASS.
- Production audit (`--omit=dev`): 1 high remaining (zod <4.6.6, needs the major migration on its own branch).
- Fixed by lockfile: fastify, react-router / react-router-dom, semver, fast-uri, shell-quote (critical, transitive via drizzle's gel driver).
- Note: `npm audit fix --omit=dev` pruned dev packages from the lockfile and broke typecheck. Do not use that flag for this repo.

## Zod 4 branch `overlord/zod-4-migration` (2026-12-18)
- lint PASS, typecheck PASS, test PASS (90), build PASS.
- Production audit (`npm audit --omit=dev`): 0 vulnerabilities.
- Remaining in the full tree: development tooling only (vite / vitest / tinypool, T-14).
