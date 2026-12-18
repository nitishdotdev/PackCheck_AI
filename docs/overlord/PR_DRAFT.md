# Draft PR: Checkpoint 1 — baseline audit, provider hardening, dependency upgrades

**Head:** `overlord/checkpoint-1-baseline-security` (head commit `0cca777`)
**Base:** `main` (`2b79142`)
**Type:** Draft. Not production-ready.

## Changes
- **Provider safety (D-003, D-004):** unknown provider names throw; explicit `gemini` without a key throws `MISSING_CREDENTIALS`; default `unconfigured` mode no longer returns demo OCR; demo data only with `AI_PROVIDER=demo`, labelled DEMO DATA in the UI; NOT CONFIGURED banner for unconfigured runs.
- **Key handling (D-005):** Gemini key sent in `x-goog-api-key` header, not the URL.
- **Upload verification (D-009):** stored image bytes must match declared JPEG/PNG/WebP signature; five regression tests.
- **Lint (D-006):** 28 errors resolved with typed fixes; no rules disabled.
- **Engine boundary (D-010):** rule versions validated with the shared engine schema before evaluation.
- **Dependencies:** `drizzle-orm` ^0.41.0 → ^0.45.4 (advisory: SQL injection); `@fastify/jwt` ^9.1.0 → ^10.2.9 (critical advisory via fast-jwt).
- **Records:** `CLAUDE.md`, `docs/overlord/*`, `tools/overlord-dashboard/audit-state.json`.

## Verification (commit `0cca777`)
- `npm run lint`: pass (0 errors)
- `npm run typecheck`: pass
- `npm test`: pass, 72 tests (ai-service 18, api 29, web 3, db 3, shared 19)
- `npm run build`: pass
- `npm audit`: 25 findings (5 critical, 4 high, 16 moderate). Production tree: 7 (1 critical, 2 high, 4 moderate). Dispositions in `docs/overlord/AUDIT.md`.

## Not verified
- No end-to-end run of the API, AI service and web stack together.
- DEMO and NOT CONFIGURED banners are checked by typecheck and reading the schema, not in a browser.
- The upload signature check is tested at the storage layer, not through the multipart route.

## Known gaps (tracked, not in this PR)
- Regulatory rules remain `unverified`; `listActiveVersions` does not filter by effective date.
- No image dimension limit, file-count limit or general rate limiting on upload or extraction.
- `zod` 3 (high advisory) and `vitest` 5 migrations are separate approved branches.
