# P0 regulatory verification — 2026-12-18

Machine-readable record: `p0-verification-2026-12-18.json` (same folder).

## Result

- Jurisdiction: India. Legal Metrology Act, 2009 and Legal Metrology (Packaged Commodities) Rules, 2011 (README, rule matrix, registry).
- No rule reached **verified-from-official-text**. Official gazette PDFs could not be downloaded here (sandbox proxy blocked government hosts for curl). Rule text came from a law-firm consolidation and summaries of official documents, so every rule is capped at **partially-verified** or **unverified**.
- Catalog statuses in `regulatory/rules/p0-catalog.json` are unchanged (`unverified`). Nothing was activated.

## Per-rule confidence

| Rule | Confidence | Clause (secondary-sourced) |
|---|---|---|
| R01 Manufacturer/Packer/Importer | partially-verified | Rule 6(1)(a); Rule 10 |
| R02 Generic name | partially-verified | Rule 6(1)(b) |
| R03 Net quantity | partially-verified | Rule 6(1)(c); Rules 11–13 |
| R04 Date of manufacture/import | partially-verified, **conflict** | Rule 6(1)(d) (import unclear) |
| R05 Country of origin | partially-verified | Rule 6(1)(aa); Rule 6(10A) from 1 Jul 2027 |
| R06 MRP | partially-verified | Rule 6(1)(e); Rules 2(m), 18(2) |
| R07 Unit sale price | partially-verified | Rule 6(11); commencement history to 1 Jan 2024 |
| R08 Quantity ↔ unit price | unverified | Internal arithmetic check; no legal clause |
| R09 Best before/use by | partially-verified | Rule 6(1)(da) |
| R10 Consumer care | partially-verified, **conflict** | Rule 6(2); scope disputed |
| R11 Readability | partially-verified | Rule 9 (sub-rule not identified) |
| R12 Placement | partially-verified | Rule 8(1); Rule 2(h) |
| R13 Font size | partially-verified | Rule 7(2)–(3), Table I (values not transcribed) |
| R14 Cross-panel | unverified | No legal clause found |
| R15 Applicability/exceptions | unverified | Internal gate; exemptions listed |

## Conflicts

- **Rule 26 structure:** the consolidated copy has clauses (a)–(f) with no (g); a compilation of amendments places e-commerce loose-commodity duties in 26(g). Affects R05, R06, R10, R15.
- **Rule 6(1)(d):** import date named in one source, not the other.
- **Rule 6(2):** general consumer-care duty vs electronic-products-only.

## Effective dates stated

- Rule 6(10A) country-of-origin filter: 1 July 2027 (G.S.R. 312(E), 27 Apr 2026, via secondary copies).
- Rule 6(11) unit sale price: the 2022 amendment's commencement moved repeatedly; the last change read sets 1 Jan 2024 (G.S.R. 714(E)). Later notifications not checked.
- Other dates: not stated in the sources read.

## Not verified

- No gazette PDF read verbatim. Government hosts were blocked.
- G.S.R. 722(E) (2023), 128(E) (2026) and 778(E) (2025) were not read at source.
- Table I numeric heights for R13 were not transcribed.
