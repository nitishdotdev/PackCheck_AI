# DECISIONS

## D-001 Canonical repository
`nitishdotdev/PackCheck_AI` is the only canonical codebase. Owner-confirmed.

## D-002 Satyalabel is reference-only
Do not modify, commit to or deploy it. Reuse code only with explicit licence or author permission (none exists yet, and the repo has no LICENSE file). Independently implement ideas instead.

## D-003 Unknown and unconfigured providers never fabricate output
Unknown provider names throw. An explicitly requested provider without credentials throws `MISSING_CREDENTIALS`. Rationale: AGENTS.md rule 9, and the brief's "no failed AI request should be silently replaced with a fabricated result".

## D-004 Demo fallback for the default `unconfigured` provider — OPEN, owner decision
Current behaviour: `AI_PROVIDER=unconfigured` with no key returns the demo specimen pipeline.
Recommended: keep it only as an explicit, visibly labelled demo mode (for example `AI_PROVIDER=demo`), and make the default `unconfigured` return an honest "no OCR configured" result.
Status: not changed in checkpoint 1 because it changes default developer behaviour. Needs owner confirmation.

## D-005 Gemini API key transport
Keys go in the `x-goog-api-key` header, never in the URL.

## D-006 Lint policy
Do not weaken lint rules to pass. Fix `any` types with proper types.

## D-007 Regulatory rule status
Rules stay `unverified` until verified against official sources and approved by a qualified reviewer. No rule is activated by an agent.
