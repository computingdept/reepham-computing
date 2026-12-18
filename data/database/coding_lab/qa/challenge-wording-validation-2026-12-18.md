# Challenge wording validation — 18 December 2026

## Findings
The 17 December final wording checkpoint a3fecdbc0d93e3ef0f5509d9e028fae19b40069d reviewed 563 challenges, rewriting 319 J277 and 48 H446 stories. The initial regression run 50088812650 failed two exact legacy-bank equality assertions; browser run 50088812652 failed embedded/database parity. The HTML offline fallback contained the original J277 story strings. Homework booklet review-draft workflow 50088812675 succeeded.

## Repair
Synchronise 319 story strings from the J277 database into its existing embedded fallback. Match all 515 IDs and titles in original order. Preserve every non-story field, all other source bytes outside the embedded bank, and all existing test assertions. No database changes, no renderer or UI logic changes, no changes to H446, no printed booklet release. Source HTML blob 1fb904dc85f30d226a9f46f1a706bb739a17dc7e; source database blob 84d2c8fd508387fdd97e48626f4f37df40ee3807.

| Check | Result |
|---|---|
| J277 database vs embedded IDs and titles | 515/515 match |
| Embedded stories synchronised | 319 |
| Non-story embedded data | Identical |
| HTML outside embedded JSON | Byte-for-byte unchanged |
| Regression and browser CI | Pending on this repair |
| Classroom review and printed release | Outstanding |
