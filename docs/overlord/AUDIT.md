# AUDIT — evidence-based findings

Baseline commit audited: `2b7914240a7afdf3c87203a641c4936ec61c3428` (`main`).
Current branch: `overlord/checkpoint-1-baseline-security`.

## Baseline (before checkpoint 1)

| Check | Result |
|---|---|
| `npm ci` | PASS (Node 22.23.5, npm 10.9.9) |
| `npm run lint` | FAIL: 28 errors (`no-explicit-any` x25, `no-unused-vars` x3) |
| `npm run typecheck` | PASS |
| `npm test` | FAIL: `failures.test.ts` expected unknown provider to throw |
| `npm run build` | PASS |
| `npm audit` | 28 findings (7 critical, 5 high, 16 moderate) |

## Current status (checkpoint 3)

| Check | Result |
|---|---|
| `npm run lint` | PASS (0 errors, 0 rules disabled) |
| `npm run typecheck` | PASS |
| `npm test` | PASS: 72 tests (ai-service 18, api 29, web 3, db 3, shared 19) |
| `npm run build` | PASS |
| `npm audit` | 25 findings (5 critical, 4 high, 16 moderate). Production tree: 7 (1 critical, 2 high, 4 moderate) |

## Findings and status

### F-01 Silent fabrication in provider factory — FIXED
Unknown names and key-less `gemini` returned demo OCR. Now they throw. Default `unconfigured` now returns empty OCR (see F-04).

### F-02 Gemini API key in URL — FIXED
Key moved to `x-goog-api-key` header.

### F-03 Credential exposure in reference repo — OPEN, external
`dakshgoyal1812/Satyalabel/api/config.js` returns provider keys to any caller (`Access-Control-Allow-Origin: *`); `app.js` also fetches a `.env` path. Owner must rotate keys and remove the endpoint. Not modified; keys not used or printed.

### F-04 Demo fallback in default config — FIXED (D-004)
- `AI_PROVIDER=unconfigured` without a key now returns `UnconfiguredAiProvider` (empty OCR, unknown applicability, retake). It no longer returns demo data.
- Demo data is produced only when `AI_PROVIDER=demo` is set explicitly. Its provider name is `demo-specimen`.
- Web detail page shows a DEMO banner for `demo-specimen` runs and a NOT CONFIGURED banner for `unconfigured` runs.
- `.env.example` default changed to `unconfigured`.
- Caveat: banners depend on `provider` being present in the persisted extraction run. Verified by reading the schema; not yet verified end to end in a running app.

### F-05 Lint debt — FIXED
All 28 errors resolved with typed replacements. No rules disabled.
- `catch (err: any)` replaced with `unknown` plus an `errorMessage()` helper.
- Repository evidence typed as `BoundingBox | null`; `listActiveVersions` returns `ActiveRuleVersionRecord[]`.
- Rule versions are validated with the rule-engine schema before evaluation, instead of cast.

### F-06 npm audit findings — PARTIALLY FIXED
Production upgrades applied:
- `drizzle-orm` `^0.41.0` → `^0.45.4` (high: SQL injection via improperly escaped identifiers). Fixed.
- `@fastify/jwt` `^9.1.0` → `^10.2.9` (critical, via `fast-jwt`). Fixed; `fast-jwt` no longer reported.

Remaining production findings, with disposition:

| Package | Severity | Path | Disposition |
|---|---|---|---|
| `zod` 3.25.76 | high | direct, all workspaces | Open. Advisory: memory exhaustion on oversized constrained collections. Fix requires zod 4 (breaking API). Mitigation: bound request bodies and collection sizes at the API boundary. Tracked as T-13. |
| `shell-quote` 1.10.0 | critical | `drizzle-orm` → `gel` (optional Gel driver) | Not reachable. The app imports only `drizzle-orm/postgres-js` and `pg-core`; the Gel driver is never loaded. No patched version listed. Accepted with documented reason; re-check when a patch exists. |
| `react-router` 7.18.3 | high | `react-router-dom` (web) | Not reachable. Advisory concerns SSR document rendering. The web app is a client-only SPA (no `renderToString`, no server handler). No fix listed. Accepted; re-check. |
| 4 moderate | moderate | transitive | Triaged in next pass. |

Development-only findings (not in the deployed bundle):
- `vite` (critical: `launch-editor` escaping, Windows dev server), `vitest` (critical: path traversal via `@vitest/mocker`), `tinypool` (critical, via vitest), `cross-spawn` (critical, dev tooling), and moderate `@typescript-eslint/*`, `esbuild`, `drizzle-kit`. Major upgrades needed (vitest 5). Tracked as T-14. These affect developer machines and CI runners, so they matter, but they are not production exposure.

### F-07 Regulatory rules unverified — OPEN
All 15 P0 rules remain `unverified`. Verification not started in this checkpoint.

### F-08 Upload content not verified (Security) — FIXED
- Before: MIME type taken from the client's Content-Type header and trusted. Stored bytes were never checked.
- Now: `sniffImageMime()` checks JPEG, PNG and WebP file signatures. `putImage` rejects any file whose bytes do not match its declared type, and rejects truncated or non-image content. Five regression tests added.
- Existing limits kept: 10 MB per image; 25 MB multipart ceiling.

### F-09 Gaps identified, not yet addressed
- **Image dimension limits** not enforced (decompression bomb risk). Task T-15.
- **File count per request** not limited (only per-file size). Task T-15.
- **General API rate limiting** not present. Only login is rate-limited (`LoginRateLimiter`, 5 attempts / 15 min). Upload and extraction endpoints, which incur provider cost, are not limited. Task T-16.
- **Prompt injection** from extracted packaging text not yet reviewed (T-07).
- **Effective-date filtering** of rule versions is not implemented; `listActiveVersions` no longer takes a reference date. Regulatory correctness gap. Task T-08.
- **JWT_SECRET** minimum length is 16 characters, which is weak. Production should require a longer secret. Task T-17.
- **CORS** allows one configured origin with credentials. Appropriate for single-origin deployment; to be verified at deploy time.

## Blocker classification (brief section 05)
- Removable friction: none new.
- Automatable: dependency and lint fixes (done), dashboard refresh.
- Technical debt: zod 4 migration, vitest 5 migration.
- Resource limitation: none blocking.
- Missing information: official regulatory sources (T-08).
- Human decision: none outstanding after D-004 approval.
- External dependency: Satyalabel key rotation (F-03); PR creation blocked (see BLOCKERS).
- Security boundary: API keys server-side only; never in URLs or client bundles.

## Second session update (2026-12-18)

### F-10 Fabricated OCR geometry and confidence in Gemini provider — FIXED (adaa17d)
- Before: per-word grid boxes and constant 0.92 confidence on every token and block. A fixed 1x1 box at the origin was used as a region fallback.
- Now: text-only results carry null boxes and confidence 0 (not reported), which route to review. Region boxes are null when no geometry exists. Field extraction uses real coordinates only when every token has them.
- Tests: builder and region tests, 90 tests passing in total.
- Note: this makes every Gemini result need verification. This is intended (D-012). A real confidence signal is future work.

### F-11 Prompt injection — PARTIAL (D-013)
- Only two outbound model calls exist: Gemini and HTTP OCR. Both send the image, not extracted text. Package classification is deterministic.
- The transcription prompt now treats label text as data. Injected label text is preserved as evidence with no confidence of its own.
- Open: adversarial label fixtures; review of whether crafted declarations could pass field patterns.

### F-09 Upload and resource limits — MOSTLY FIXED (4f0ef60)
- Dimension limit (6000 px per side, 25 MP), unreadable headers rejected, one file per request, bounded fields, per-user rate limits on upload and extraction.
- Still open: JWT_SECRET minimum length (T-17); rate limit state is in memory and resets on restart, so it is per instance only.

## Advisory triage (2026-12-18, branch overlord/advisory-triage-nonbreaking)
- The earlier note of "four remaining moderate production findings" was out of date. The production audit showed 7 findings: 1 critical, 1 high, 5 moderate.
- Non-breaking lockfile fixes applied: fastify, react-router(-dom), semver, fast-uri, shell-quote.
- Still open in production: zod (high), needs the 4.x migration (T-13).
- Development only: 2 critical and 5 moderate in the full tree, handled by the Vitest migration (T-14).
