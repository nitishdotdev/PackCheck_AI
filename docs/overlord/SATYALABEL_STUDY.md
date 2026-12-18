# Satyalabel reference study

Status: study only. No code, assets or text from the reference were copied into PackCheck AI.
Date: 2026-12-18.
Reference: `dakshgoyal1812/Satyalabel`, read-only clone at commit `f713f49`.
PackCheck AI baseline: worktree `overlord/satyalabel-study` from `5b16338`.

## 0. Scope and method

- Read the reference's README, HTML shell, Vercel routing, deploy workflow, API stub, helper scripts, and the structure of its single 3,600-line application file. Read the router, auth, AI race, offline adjudicator, history, report reveal, settings, rules and admin sections in detail. Surveyed its CSS keyframes and landing-page interaction hooks by search.
- Compared against PackCheck AI at `5b16338` by reading its API routes, web routes and screens, the AI provider modules, the rule catalogue and `AGENTS.md`.
- Nothing in this document is a legal conclusion. Penalty text and rule claims in the reference are treated as unverified.
- Secret values in the reference were not recorded. Only the existence and location of the problems are described.

## 1. Feature catalogue

Status key: **Have** = PackCheck AI has it; **Partial** = partly present; **Lacks** = absent.

### 1.1 Entry, identity and navigation

1. Animated intro splash with brand mark and loader. Lacks.
2. Public landing page explaining the pipeline, rules and architecture, with scroll-reveal sections. Lacks (PackCheck AI has only a login screen and the authenticated app).
3. Login screen with one-click preset roles for demo use. Have, and stronger: PackCheck AI checks a real password through the API with login rate limiting. The reference ignores its password field.
4. Role-gated navigation (officer versus administrator). Have: roles are inspector, reviewer and administrator, and review actions are restricted to reviewers and administrators.
5. Admin-only menu group for rules, command centre and grievances. Partial: PackCheck AI has a Regulatory admin screen but no command centre or grievance area.
6. Theme toggle (dark and light) persisted in local storage. Lacks (PackCheck AI declares light colour-scheme only).
7. Keyboard Escape closes the report modal. Lacks (no Escape handler found in PackCheck AI's web app).
8. Global toast notifications for success and error. Lacks: PackCheck AI uses two `alert()` calls for errors.

### 1.2 Dashboard and history

9. KPI tiles (total audits, items needing review). Have.
10. Recent inspections list on the dashboard. Have.
11. Breakdown chart of most frequent violation types. Lacks.
12. Scan history with status filter chips and free-text search. Have.
13. Delete a scan record from history. Lacks, and deliberately so: audit records should be retained (see section 5).
14. CSV export of the filtered audit list. Lacks.
15. Client-side repository in browser storage, with no server persistence. Not applicable: PackCheck AI persists to Postgres. The reference's approach is a weakness (section 3).

### 1.3 Capture and ingestion

16. Drag-and-drop or click upload with accepted image types. Have (PNG, JPEG, WebP, with byte-signature checks and dimension and file-count limits).
17. Client-side downscale of large photos before upload (reference: 1280 px or 1600 px, JPEG). Lacks.
18. Multi-page PDF input, rendering the first page in the browser. Lacks (PackCheck AI accepts images only).
19. Marketplace listing audit by URL with preset store buttons. Partial: PackCheck AI has an e-commerce listing source type and preset. The reference's "scraper" only fills a URL text field and a product hint; it fetches nothing.
20. Browser-side OCR fallback (Tesseract in the page). Partial: PackCheck AI runs Tesseract on the server, and its OCR mode is explicit rather than automatic.
21. Image quality gate (blur and darkness) before analysis. Have (`cv/quality`).
22. Geolocation capture for the scan. Lacks. The reference only simulates a fixed location, which should not be copied.

### 1.4 AI and OCR pipeline

23. Visible seven-stage pipeline with the current stage highlighted. Partial: PackCheck AI's new-inspection screen advances six steps.
24. Live elapsed-seconds readout while waiting for the AI. Lacks.
25. Several API keys raced in parallel, with the first answer winning and a round-robin start. Lacks, and PackCheck AI should not copy the client-side key design (section 3).
26. Automatic failover to a second model, then to an offline engine. Partial: PackCheck AI has provider modes (Gemini, Tesseract, HTTP OCR, unconfigured) chosen by configuration, with no automatic race.
27. Structured JSON output from the vision model with low temperature. Have in intent (the Gemini provider module); verify the request settings before relying on them.
28. Prompt that forbids guessing text the label does not show. Have (the prompt and fabrication rules are part of PackCheck AI's governing rules).
29. Offline deterministic rule check that runs on OCR text. Have, and stronger: PackCheck AI separates AI extraction from a versioned rule engine that stores evidence and rule versions.
30. Overall compliance score as a percentage of checks passed. Lacks, and PackCheck AI should not adopt it (section 4, concept 1).

### 1.5 Verdict, evidence and review

31. Overlay of bounding boxes on the specimen image for the selected finding. Have.
32. OCR snippet shown with each finding. Have.
33. Per-field extraction table with "needs review" markers. Have.
34. Human review actions (confirm, reject, edit) with a required note. Have, and stronger: review actions are recorded in the audit log.
35. Queue of items needing verification. Have (review-pending status and `NEEDS_VERIFICATION` outcome).
36. Demo and "not configured" banners that stop the output from looking real. Have, and PackCheck AI's banners are the stronger pattern.
37. Animated score ring that counts up to the verdict, with a reduced-motion path. Lacks.
38. Celebratory confetti on a compliant result. Lacks, and it should stay out (section 5).
39. Statutory report viewed in the app, with a stamp-style verdict treatment. Partial: PackCheck AI produces a PDF report via the API. The PDF is plain text and has no designed layout.
40. Penalty amounts shown beside each rule. Lacks as data: PackCheck AI's rule catalogue holds clause, effective date and status, but no penalty field. This is deliberate and should stay that way until a qualified source is verified.

### 1.6 Records, audit and administration

41. Server-side audit log of actions. Have (audit-logs endpoint and audit service).
42. Evidence and rule version stored with every finding. Have (required by PackCheck AI's governing rules).
43. Read-only browsing of the rule catalogue. Have, with version history and sources (Regulatory admin screen).
44. Public grievance inbox for citizen complaints. Lacks. The reference's list is sample data.
45. Officer management form (add officer). Lacks. The reference keeps new officers in memory only.
46. Command-centre health panel. Lacks. The reference's percentages are hard-coded, which PackCheck AI must not copy.
47. QR code for a mobile demo link. Lacks.
48. Health check endpoint. Have (`/health`).

### 1.7 Visual and motion design

49. Starfield or particle background with several animated layers. Lacks.
50. Scanner-style laser sweep and scanline effects on the capture area. Lacks.
51. Typewriter effect on the hero heading. Lacks.
52. Scroll-triggered reveal of sections with intersection observers. Lacks.
53. Shake animation on the drop zone when no image is attached. Lacks (PackCheck AI shows a message instead).
54. Glowing pulse on the navigation dot for the upload action. Lacks.

## 2. Strongest product and UX ideas (own words)

1. **Let the verdict show its coverage, not a single score.** The reference collapses everything into one percentage of passed checks. A better summary would separate rules that were evaluated, rules that could not be read, and rules that need a human. An officer should see what the system could not decide before the system's conclusion.
2. **Explain the wait honestly.** A live count of seconds, combined with stages that match what the backend is really doing, makes a slow AI call feel accountable. The stage labels must come from real backend events, not timers.
3. **Guide the photo before it is taken.** Field users fail on blur, glare and cropped labels. Telling them to reframe before upload, with a quality check that runs on the device, reduces failed analyses and mobile data use.
4. **Give the officer a triage queue.** Sorting items by need for review, low OCR confidence and age, with the verdict and evidence a single keystroke away, makes review faster than a flat history list.
5. **Make the rule result read like a checklist of evidence.** Each rule row can show the exact snippet, the clause reference and the effective date beside the verdict. The reference's per-rule list is a good shape; the content must come from verified rules.
6. **Use motion to show state changes, not decoration.** Count-up numbers and reveal transitions can help attention, provided reduced-motion users get the final value immediately, as the reference already does for its score ring.
7. **Use visible mode banners.** The demo and "not configured" banners prevent simulated output from being mistaken for analysis. PackCheck AI already has this and should keep it on every results surface, including exports.
8. **Use a toast or inline message system.** Non-blocking feedback after saves and errors is better than modal alerts, and a single component makes it consistent.

## 3. Security and architecture problems observed (high level, no secrets)

1. **Model API credentials reach the browser.** The reference fetches its vision-model keys from a public serverless endpoint and then calls the model providers directly from the page. Anyone who can load the page can recover them, and they appear in browser memory. The endpoint also sends a wildcard cross-origin header, so any site can read it. PackCheck AI must keep all model calls on the server.
2. **A model key is sent in a request URL.** The Gemini call places the key in the query string rather than a header, so it can be written to proxy logs and browser history. PackCheck AI already sends its key in a header and should keep it that way.
3. **A key-loading fallback reads a file from the web root.** If a static host serves that file, the file's keys become public. The deploy workflow uploads the whole repository root to Pages, so anything not excluded by `.gitignore` would be published.
4. **Authentication is client-side only.** The password field is ignored. The role comes from whether the email contains the word "admin". The app silently upgrades any session to administrator for "demo preview", and it stores the user object in local storage, which anyone at the machine can edit.
5. **Records live in the browser.** Scans and audit entries are stored in local storage, so they are not shared across users, cannot be audited server-side, and can be altered or deleted on the device. PackCheck AI's server-side audit trail is the correct design.
6. **Timestamps and IDs are weak.** Scan timestamps are stored as relative text such as "just now", which is not an audit time. IDs come from a random number generator with a four-digit suffix, so collisions are possible and IDs are not sequential.
7. **Untrusted text is written into HTML.** Some list views insert product names from OCR text directly into HTML without escaping, while the report view escapes them. A crafted label could inject markup. PackCheck AI uses React's default escaping and has no raw-HTML insertion in the web app, so it avoids this class of problem; keep it that way.
8. **The offline engine states legal outcomes as fact.** Its fixed text says a non-compliant result leads to specific fines or seizure, with no source, clause or effective date attached. This breaks PackCheck AI's rule that every rule needs a verified source and effective dates, and that output must not read as a legal conclusion.
9. **Fabricated status claims.** The command-centre health percentages and "100% grounded" labels are hard-coded. They describe systems the app does not measure. PackCheck AI must not show accuracy or readiness figures without evidence.
10. **Overstated architecture.** The landing page describes a Node API, PostgreSQL, PWA services and a multer upload engine. The repository contains a single static HTML page, one script and a serverless stub. Claims about the system should match the code.
11. **Overstated scraping.** The "web scraper active" label sits above a text field and preset buttons that only fill in values. Users would believe listings are being fetched when they are not.
12. **Third-party scripts without pinning or integrity checks.** The page loads its icon library from a "latest" tag and loads PDF, OCR and confetti libraries without subresource-integrity hashes. A compromised CDN release would run in the officer's browser.
13. **Third-party QR service receives an internal URL.** The admin page passes the app's own address to an external QR generator in a query string.
14. **Brittle maintenance by line number.** Helper scripts splice the single application file using fixed line numbers. Any edit that shifts lines breaks them silently.
15. **No build, tests or type checks.** The repository has no package manifest, test suite, linter or type check, and the logic lives in one 3,600-line file. PackCheck AI's test-first, typed monorepo avoids these problems and should be kept.
16. **Demo identities look real.** Preset officers carry realistic-looking names, titles and jurisdictions. Demo data must be labelled as demo data everywhere it appears.

## 4. Prioritized concepts for PackCheck AI to implement independently

Each concept is written from scratch against PackCheck AI's own contracts. The reference contributes only the idea. Each item must respect `AGENTS.md`, including its rules on evidence, potential non-compliance wording and unverified rules.

**1. Coverage-first verdict summary.** Show counts of rules evaluated, rules not evaluable from the image, and rules needing human verification, before any overall verdict. Avoid a single pass percentage, because a percentage implies a legal score.
- User value: officers see what the system could not decide, so they do not over-trust a verdict.
- Affected: Inspection detail screen (hero banner and findings list), and the PDF report module (`reports/pdf.ts`, `report-service.ts`).

**2. Capture guidance and on-device quality check.** Before upload, check blur, darkness and framing in the browser, and show a clear reframe prompt. Downscale large photos on the device before upload, within PackCheck AI's existing dimension limits. Add first-page PDF ingestion as a later step, once the server accepts PDFs.
- User value: fewer failed analyses, less mobile data use, and faster feedback in the field.
- Affected: New inspection screen (upload area), `cv/quality.ts` on the AI service side, and the upload limits in the API.

**3. Real progress for the analysis wait.** Stream or poll real stage events from the inspection extraction run, and show elapsed time beside them. Do not fake stages with timers.
- User value: a slow model call is understandable, and repeat submissions drop.
- Affected: New inspection screen (step indicator), `routes/inspections.ts` extraction endpoint, and `extraction-service.ts`.

**4. Reviewer triage queue.** Sort and filter pending items by need for review, OCR confidence and age. Allow keyboard movement between items and review actions, with the same audit logging as today.
- User value: higher review throughput without weakening the audit trail.
- Affected: Dashboard screen (queue summary), History screen (filters), and the Inspection detail review modal.

**5. Audit-safe export.** Add CSV export of the filtered history, containing rule version, evidence identifiers, timestamps taken from the server, and the demo or unconfigured mode flag. Exports must not present findings as final legal decisions.
- User value: offices can reconcile records and hand them to other systems.
- Affected: History screen (export action) and a new server-side export route built from the audit and findings data.

**6. Non-blocking feedback and motion rules.** Replace the two `alert()` calls with inline messages or a toast component. Adopt a shared motion policy: transitions only for state changes, with an immediate final state when reduced motion is requested.
- User value: fewer blocking dialogs, and consistent behaviour for users who need reduced motion.
- Affected: Inspection detail screen (review errors), New inspection screen, and the shared styles in `styles/index.css`.

**7. Multi-region evidence viewer.** Extend the existing bounding-box overlay so one specimen can show several regions at once (principal display panel and declarations), with zoom and a clear selected state.
- User value: reviewers can check several rules against one image without switching findings.
- Affected: Inspection detail screen (specimen panel) and the evidence crop endpoint.

**8. Field mode with offline queue (later).** Allow an inspector to capture several specimens while offline and sync them later, with a clear status for each item. This is a significant feature and needs a PRD update before work starts (see section 5).
- User value: usable in shops and markets with weak connectivity.
- Affected: New inspection screen, a service worker, and the inspection API for batch upload.

## 5. Deliberately not adopting, and PRD considerations

- **Citizen grievance inbox.** Not in PackCheck AI's current scope. Adding it would breach `AGENTS.md` rule 16 until the PRD is updated.
- **QR demo launcher and GPS simulation.** Demo convenience features with no compliance value. The GPS simulation would fabricate location data and must not be copied.
- **Officer management form.** Requires an administration PRD and a real user-management API. PackCheck AI currently has no user management endpoint.
- **Deleting scan records.** Conflicts with audit retention. Use status changes and reopening instead, which PackCheck AI already supports.
- **Confetti on a compliant result.** Celebratory feedback on a compliance decision misstates its weight, so it stays out.
- **Hard-coded health panel.** Only show subsystem health from real measurements.
- **Theme toggle and splash screen.** Low value for enforcement officers. Revisit after the accessibility work (overlord task T-10).
- **Penalty amounts per rule.** Only add once each penalty has a verified source, clause and effective date, following `AGENTS.md` rules 11 and 12.

## 6. Limitations

- The reference's application file was read by structure and in selected sections, not line by line. Its styling was surveyed by keyframe and hook search, not read in full.
- The reference has no test suite and no package manifest, so no behaviour was run. Statements about its behaviour come from reading the code.
- PackCheck AI's features were checked by reading routes, screens and modules, not by running the stack. Its handoff notes say an end-to-end run (T-15) is still pending.
- No external sources were consulted. The study does not make legal claims.
