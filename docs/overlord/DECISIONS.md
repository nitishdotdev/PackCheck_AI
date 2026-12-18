# DECISIONS

## D-001 Canonical repository — ACCEPTED
`nitishdotdev/PackCheck_AI` is the only canonical codebase. Owner-confirmed.

## D-002 Satyalabel is reference-only — ACCEPTED
Do not modify, commit to or deploy it. Reuse code only with licence or author permission (none; no LICENSE file). Implement ideas independently. Owner-confirmed.

## D-003 Unknown and unconfigured providers never fabricate output — ACCEPTED
Unknown names throw. Explicit `gemini` without a key throws `MISSING_CREDENTIALS`. Rationale: AGENTS.md rule 9 and the brief's "no silent fabricated result".

## D-004 Three explicit operating modes — ACCEPTED AND IMPLEMENTED
- **Production** (`AI_PROVIDER=gemini`): real provider only. Missing key is a configuration error.
- **Demo** (`AI_PROVIDER=demo`): explicit, offline, labelled `demo-specimen`. UI shows a DEMO DATA banner.
- **Unconfigured** (`AI_PROVIDER=unconfigured`, default): no OCR is invented. UI shows NOT CONFIGURED; manual review required.
The default changed from demo fallback to unconfigured. Owner-approved.

## D-005 Gemini API key transport — ACCEPTED
Keys go in the `x-goog-api-key` header, never the URL.

## D-006 Lint policy — ACCEPTED
Do not weaken rules, disable rules or add `eslint-disable`. Fix types properly.

## D-007 Regulatory rule status — ACCEPTED
Rules stay `unverified` until verified against official sources and approved by a qualified reviewer. Agents never activate a rule. Owner-approved as routine work, but activation is not delegated.

## D-008 Dependency upgrade policy — ACCEPTED
- Do not run `npm audit fix --force`. Upgrade individually, test, record.
- Accept an advisory only with a written reachability argument (see AUDIT.md F-06).
- Major upgrades that rewrite APIs (zod 4, vitest 5) are deferred to dedicated checkpoints.

## D-009 Upload validation trusts bytes, not headers — ACCEPTED AND IMPLEMENTED
Declared MIME type must match the file signature. Rationale: a client-supplied Content-Type is not a security control.

## D-010 Rule versions validated at the engine boundary — ACCEPTED AND IMPLEMENTED
Rule records are parsed with the shared engine schema before evaluation. Unknown validation operators fail loudly instead of being cast.

## D-011 Zod 4 and Vitest 5 migrations — APPROVED (owner, 2026-12-18)
Each migration goes on its own branch with its own PR. Approval is conditional on compatibility testing (full lint, typecheck, test, build) and independent verification before merge. Not yet started.

## D-012 No invented OCR geometry or confidence — ACCEPTED AND IMPLEMENTED (2026-12-18)
Providers that return text without coordinates (Gemini) emit null boxes and confidence 0, meaning "not reported". Zero is below every review threshold, so these results route to human verification. Evidence regions without real geometry are not drawn. Rationale: a fixed grid or constant 0.92 made unmeasured values look measured and passed every gate. Future work may add a real confidence signal; it must not be substituted with a constant.

## D-013 Label text is data, never instructions — ACCEPTED AND IMPLEMENTED (2026-12-18)
The transcription prompt tells the model to treat label text as data and not to output judgements. Extracted text is not sent to any second model: package classification is deterministic. Residual risk (a crafted label could still mislead transcription) is handled by human review, not by trust in the model.

## D-014 Upload limits — ACCEPTED AND IMPLEMENTED (2026-12-18)
Images are rejected when header dimensions exceed 6000 px per side or 25 MP, or when the header is unreadable. Multipart allows one file and bounded fields. Upload routes allow 30 requests per user per 10 minutes; extraction allows 10 per user per 10 minutes. Limits are keyed by the verified user id.

## D-015 Zod 3 to 4 migration (2026-12-18, branch overlord/zod-4-migration)
- zod ^3.24.2 to ^4.6.7 in shared, api and ai-service. Clears the production high advisory (<4.6.6).
- Mechanical change: z.record(z.unknown()) to z.record(z.string(), z.unknown()). Same validation (Zod 3's one-argument form used string keys).
- Behavior change: Zod 4 validates UUIDs against RFC 9562. One test fixture (aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee) was invalid and was replaced with a valid v4 UUID. The asserted behavior (403 for an inspector) is unchanged. Other non-RFC literals in tests never reach a UUID check and were left alone.
- No schema was weakened.
