# AUDIT — evidence-based findings

Baseline commit audited: `2b7914240a7afdf3c87203a641c4936ec61c3428` (`main`).

## Baseline results (before this checkpoint)

| Check | Result | Evidence |
|---|---|---|
| `npm ci` | PASS | 325 packages, Node 22.23.5 |
| `npm run lint` | FAIL | 28 errors: 21 in `apps/web`, 7 in `apps/api`/others. Rules: `no-explicit-any`, `no-unused-vars` |
| `npm run typecheck` | PASS | all 6 workspaces |
| `npm test` | FAIL | `apps/ai-service/src/providers/failures.test.ts`: unknown provider did not throw |
| `npm run build` | PASS | Vite build: `index-*.js` 301 kB (92 kB gzip) |
| `npm audit` | 28 findings (7 critical, 5 high, 16 moderate) | npm output, not yet triaged |

## Findings

### F-01 Silent fabrication in provider factory (fixed in checkpoint 1)
- Unknown provider names fell through to `DemoSpecimenOcrProvider`, a synthetic OCR source. A caller could get fake package text with no error.
- Requests for `gemini` with no key also silently returned demo data.
- Violates AGENTS.md rule 9 and "do not fabricate".
- Fix: unknown names throw; `gemini` without a key throws `MISSING_CREDENTIALS`. Test now passes.

### F-02 Gemini API key in URL query string (fixed in checkpoint 1)
- `apps/ai-service/src/providers/gemini.ts` put `?key=` in the request URL. URLs are commonly logged and can leak through proxies and error text.
- Fix: key moved to `x-goog-api-key` header.

### F-03 Public credential exposure in reference repo (not in canonical scope)
- `dakshgoyal1812/Satyalabel/api/config.js` returns provider API keys to any caller with `Access-Control-Allow-Origin: *`. `app.js` also fetches a `.env` path from the deployed site.
- Owner action required: rotate the affected keys and remove the endpoint. Not modified by this project, per owner instruction.
- Keys were not used, printed or copied.

### F-04 Demo fallback still active in default config (open, decision D-004)
- `createAiProvider('unconfigured')` with no key returns the demo specimen pipeline. Labelled `demo-specimen`, but still synthetic output when used.

### F-05 Lint debt (open, task P0-1)
- 28 lint errors. Mostly `any` types in `apps/web` screens and `apps/api` repositories.

### F-06 Dependency vulnerabilities (open, task P0-2)
- npm reports 28 findings. Not triaged; several may be dev-only. Must be classified before any claim of "no known vulnerabilities".

### F-07 Regulatory rules unverified (open, task P1-5)
- All 15 P0 rules in `regulatory/rules/p0-catalog.json` have status `unverified`. This is correct per AGENTS.md and must stay so until verified.

## Blocker classification (brief section 05)
- Removable friction: none new identified.
- Automatable repetitive work: lint fixes, audit triage.
- Technical debt: F-05, F-06.
- Resource limitation: none blocking.
- Missing information: official source verification for regulatory rules (P1-5).
- Human decision required: D-004 (demo fallback policy), D-005 (Satyalabel reuse stance confirmed by owner).
- External dependency: Satyalabel key rotation (F-03), Google Gemini API availability.
- Security boundary: API keys stay server-side; never in URLs or client bundles.
