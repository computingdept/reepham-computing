# Combined Do Now snapshot — 13 December 2026

Status: source-level reconciliation complete; final classroom and curriculum sign-off pending. The existing published banks remain the live source. Do not switch the lesson renderer to this CSV yet.

## Reconciliation

- Table: [do_now.csv](do_now.csv), commit eb89de0cff27513aa682ab9ef4c90dcc4bec23c1, blob 96136d16668b303be8174751d1c8c421f49cc2aa.
- 464 teaching lessons × four slots = 1,856 unique primary keys. H446: 300 lessons / 1,200 slots (including two guided lessons); J277: 164 lessons / 656 slots. Twenty H446 NEA slots excluded, as in the master lesson table.
- 928 published Q1/Q2 records (shape and answer-index checks passed); 814 conditional Q3/Q4 replacement records accepted by the actual shared validator; 114 authored/protected snapshot records (51 H446, 46 J277 Q3, 17 J277 protected/entry Q4).
- Checked all active declared numbered retrieval references against course lesson IDs and ordering. Q1 last-lesson source checks passed; diagnostic exceptions retained. 1,944 numbered reference occurrences checked in combined export. This does not prove actual teaching evidence.
- Re-read CSV: 1,856 rows, 1,856 unique keys, 30 columns, 5,325 populated JSON fields parsed successfully.
- Canonical IDs use COURSE-Lnnn-Qn, consistent with published Q1. Older H446 migration IDs are preserved in legacy_question_id.
- Preserve source record JSON, question resources, code, worked data, options, answer keys, explanations, corrections, source refs, skill IDs where available and original authored snapshot record for fallback slots. For structured worked answers without a separate answer string the answer field contains the explicit final value where available; final notes and expected-results tables remain in worked_answer_json. Blank fields are not invented.
- source_status distinguishes published banks, conditional replacements, authored snapshots and protected legacy snapshots. The H446 authored snapshot is the earlier migration inventory, not a current DOM extraction; legacy corrections and conditional media retention can affect what actually appears. The J277 protected slots are likewise preserved as legacy inventory, not claimed to render as standard questions. Verify both courses in the live browser. Spec references are copied only when supplied for the corresponding source record: 1,200 H446 and 166 J277 slots lack explicit question-level references in these source banks. Do not silently use the destination lesson's specification point for spaced retrieval. Existing declared mappings still need evidence verification.

## Source lock (blob SHAs)

| Source | Blob |
|---|---|
| data/database/lessons.csv | bbd06d82645399f8c42c578ccf1724bd081a6064 |
| data/do-now/q1-published/h446.json | 659be7e911a1769385a2fc72da21a8552d5e8564 |
| data/do-now/q2-published/h446.json | 991abdf927f8bd9aab30e4dfbf4c343fbf6745fb |
| data/do-now/h446-q34-sources.json | 0a6d7e4eaa1e11936cfda13071ba9af86fd90bbf |
| data/do-now/q1-published/j277.json | 6e91d61242b27bed702dd8bfb0e549bc10abfe11 |
| data/do-now/q2-published/j277.json | da2d956c1faad59e542575f8cd5d66de4ed5689b |
| data/do-now/j277-q34-sources.json | 704e6c8afcf99f2b0ac9ad67ef7081adeb59c7ac |
| data/do-now/migration/h446-source.json | 4f0a4bcdea9a649f3c431f7f3febc11bb181fd41 |
| lessons/j277/donow-bank-20261020.json | 608577f26ff0e5e3bcf09ed961e07efa8193f3ca |
| assets/h446-lesson/h446-do-now-q34.js | 4624e22ab23da8d795d305b0526aa714e4c4a19f |
| assets/h446-lesson/do-now.js | 25d4c1ece50cfa545580728653d3b5f749ba8b7c |
| assets/h446-lesson/lesson.js | ffd4cca116359278c1205f55f2adfb05b4665a95 |
| assets/j277/erl-stepper.js | a48c37e8d1f8cb33bbbd3796bcf48fc000d63fd3 |

## Outstanding gates before final freeze and database activation

1. Reconcile the missing question-level specification references against actual earlier teaching and official OCR scope; retain diagnostic and protected exceptions. Verify existing mappings, not just numbering.
2. Check authored fallbacks and guided routes against the actual rendered prompt/answer; confirm all conditional replacements apply correctly or retain approved media.
3. Confirm classroom screen fit, fixed navigation, forward/backward stepping, SVG enlargement, mobile behaviour and actual ERL/C# execution where applicable. Formal reading-age measurement (target 12 for prose, essential terms retained) remains outstanding.
4. Obtain teacher approval, record final source version, regenerate the table against the approved sources and verify parity before changing any live loader.

No CSS, JavaScript, live bank or lesson edits as part of this export. The source lock is a versioned checkpoint, not a prohibition on documented corrections.

## Consolidated development checkpoint — 13 December 2026

The mapping review is complete as a classification and reconciliation exercise. The combined `do_now.csv` now has 34 columns and 1,856 unique rows. Original 30 columns were preserved exactly at field level, including all question and answer content, original spec references, retrieval links, worked JSON and source records. Four appended fields carry review status, candidate specification points JSON, source lesson scope and review notes. The original spec_points_json is deliberately unchanged: candidate data is not approved mapping data.

- Previous table blob: 96136d16668b303be8174751d1c8c421f49cc2aa
- Consolidated table blob: a5caacefd525cf260d2d276f7d13b6d85ec11bc3
- Review sidecar blob: f66d077be32803d35698ddffeb30bbf41cea7d56
- Table commit: ba3aefd39bafe2b0906828ac1b039c220a164e1c
- Read-back verification: 1,856/1,856 rows match the original 30 fields; 1,856/1,856 appended metadata records match the review sidecar. H446 1200; J277 656. 1825 non-exception declared/candidate mappings, 9 entry exceptions, 22 pedagogical exceptions. Zero unclassified slots.

Development baseline locked at this checkpoint. Do not restart or redesign the Do Now phase. Any future correction should be evidence-led, documented and followed by regeneration or reconciliation of the database snapshot. No CSS, JS, lesson files or live question banks changed.

### Final acceptance checks (not claimed passed)

- Teacher verification of exact OCR question scope, candidate and declared mappings, earlier teaching and exceptions.
- Formal reading-age review of prompts and explanations at target 12, keeping technical terms; see the seven long H446 prompts in do_now_specification_review.md.
- Browser/classroom verification of actual displayed prompts, protected/legacy routes, answer alignment, code execution, fixed navigation, forward/back stepping, enlargement and fit. The local server and classroom display have not been tested in this consolidation.
- Only after approval, reconcile any evidence-led corrections and verify live-source parity before considering a loader migration. Existing published sources remain live. This checkpoint is a database development baseline, not final classroom or curriculum approval.
