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
