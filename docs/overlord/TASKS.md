# TASKS

Status: Done = verified with evidence. In progress = being worked. Not started. Blocked = genuinely blocked.

| ID | Task | Priority | Status | Notes |
|---|---|---|---|---|
| T-01 | Baseline lint/typecheck/test/build | P0 | Done | VALIDATION.md |
| T-02 | Unknown-provider fabrication fix | P0 | Done | F-01 |
| T-03 | Gemini key to header | P0 | Done | F-02 |
| T-04 | Resolve 28 lint errors | P0 | Done | F-05 |
| T-05a | Upgrade drizzle-orm and @fastify/jwt | P0 | Done | F-06 |
| T-05b | Triage remaining audit findings | P0 | Done | AUDIT F-06 table; 4 moderate production items still to classify |
| T-05c | Classify 4 remaining moderate production findings | P0 | Not started | |
| T-06 | Upload MIME/signature verification | P0 | Done | F-08, 5 tests |
| T-06a | Image dimension (decompression-bomb) limit | P0 | Done | F-09; D-014; 4f0ef60 |
| T-06b | Per-request file-count limit | P0 | Done | F-09; multipart files:1; 4f0ef60 |
| T-06c | General rate limiting on upload and extraction | P0 | Done | F-09; 30/10 min upload, 10/10 min extraction; in-memory; 4f0ef60 |
| T-07 | Prompt-injection review of extracted text | P0 | Partial | D-013; adversarial label fixtures still open |
| T-08 | Verify 15 P0 regulatory rules; add effective-date filtering | P1 | Not started | F-07; effective-date filter absent |
| T-09 | Demo/unconfigured mode separation | P1 | Done | D-004; banners need end-to-end check |
| T-10 | Accessibility and UX audit of web app | P2 | Not started | |
| T-11 | Lab performance measurement | P3 | Not started | |
| T-12 | Hackathon demo mode review | P5 | Not started | |
| T-13 | Migrate zod 3 to 4 | P1 | Done (branch) | F-06; mitigate with body/collection bounds first |
| T-14 | Migrate vitest 5 (clears dev-tooling criticals) | P1 | Not started | F-06 dev tooling |
| T-15 | Confirm the banner renders for a real demo run | P1 | Not started | Needs running stack |
| T-16 | Open draft PR for branch | P0 | Blocked | See BLOCKERS below |
| T-17 | Raise minimum JWT_SECRET length and document production requirement | P1 | Not started | F-09 |

## Status at handoff (2026-12-18)
- T-13 (zod 4) and T-14 (vitest 5): approved in D-011; not started. Each on a dedicated branch.
- T-06a/b/c: done (4f0ef60). T-07: partial (D-013). Honest OCR geometry (F-10, D-012): done (adaa17d).
- T-08, T-15, T-17: not started.
- T-16 (draft PR): blocked on owner, see HANDOFF.md. PR body saved at docs/overlord/PR_DRAFT.md.

## Status at handoff (2026-12-18, second session)
- T-06a/b/c: done (commit 4f0ef60).
- T-07: partial (D-013). Remaining: adversarial fixtures with real label images; review of the deterministic field patterns for injected declarations.
- Honest geometry and confidence (F-10, D-012): done (commit adaa17d).
- T-13 zod 4 and T-14 vitest 5: approved (D-011), not started. Each needs its own branch and PR.
- T-08 regulatory verification and effective-date filtering: not started.
- T-15 end-to-end stack run: not started. Banners and the new geometry rules need a browser check.
- T-16 draft PR: still blocked on the integration's 403; body in docs/overlord/PR_DRAFT.md.
