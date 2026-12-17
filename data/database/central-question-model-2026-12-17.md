# Responsive Curriculum — central question model
17 December 2026 · Architecture decision and migration audit · Draft for controlled implementation

## Decision
Adopt a subject-independent relational question model. A question has one stable identity and one authoritative owner for its content, primary answer and marking scheme; a lesson uses a question via an explicit placement relationship. Questions may originate in independent RHS exam practice or original teaching tasks. Source exam catalogue entries are provenance, not interchangeable question content. A changed scenario, data, demand or tariff requires an independently identified/versioned variant, not a silent merge. Computing is the first implementation, not a schema restriction.

Freeze further lesson-by-lesson answer integration while the common model is established. Keep current preview flags, lesson screens, protected tasks, original answers, existing renderer contracts and revisit queues unchanged. No D1 migration, publication, source approval or production writes authorized here.

## 1. Existing data — inspected baseline
| Source | Observed scope | Authority / limitation |
|---|---:|---|
| data/database/lessons.csv | 484 lessons (164 J277, 320 H446) | Lesson identity is composite course + zero-padded lesson_id; includes protected/NEA routes. |
| data/database/you_do.csv | 1,847 records (775 J277, 1,072 H446) | Lesson placement/source capture inventory, not a verified unique question bank. |
| You Do exam_question records | 1,547 (588 J277, 959 H446) | Captured occurrences; may overlap with bank questions, and not all have independently verified marks. |
| Other You Do records | 300 | Code First, practical, protected, external and other task types retain separate scope. |
| J277/H446 RHS practice CSVs | 225 + 410 = 635 | Independent RHS questions, all with primary model answers. Existing IDs retained. |
| Canonical OCR catalogues | Existing source reference layer | Keep distinct from RHS questions; do not copy restricted OCR text into public repository. |
| Point annotation JSON | 361 | Existing per-question fingerprints and anchors. |
| Banded response JSON | 34 | Preserve scheme, range status, teaching annotation and source limitations. |
| Alternative solution JSON | 15 alternatives on 15 questions | Existing solution IDs, language, validation, annotations retained. |
| J277 lesson map | 72 earlier candidate links and 225 Year 11 additional-practice links | Separate arrays and candidate contexts; 225 unique bank IDs across both. Earlier presentation slots are not extra questions. |
| H446 shared preview renderer | 178 placements, 139 unique bank IDs, incl. L270 banded pilot | Opt-in allowlist, not complete release or proof of browser rendering. |
| Original Year 12 pilot | H446-070-YD-01 | Local classroom marking; source is the existing lesson record, not OCR. |

Year 12 alone: 559 inventory records across 001–160, including 466 exam-question records. Prior conservative match to existing bank stems + marks produced zero exact candidates, not proof that no equivalent questions exist. Do not add 1,547 inventory occurrences to 635 bank questions and call the result unique.

### Integrity checks actually executed
- 484 lesson composite keys: no duplicates. 1,847 You Do record IDs: no duplicates, zero orphan lesson references.
- 635 bank IDs: no duplicates, all 635 nonblank primary model answers.
- J277 72 candidate links and 225 additional-practice links: all bank IDs and mark totals match; all earlier candidate lesson IDs checked. Additional-practice lesson existence not independently asserted by this check beyond membership of the existing lesson map.
- H446 178 explicitly mapped preview placements: zero missing lesson/question IDs or unequal tariffs.
- All 361 point configurations accepted by actual groupModel renderer validation; all 34 band fingerprints match their current primary records; no point/banded key overlap.
- All 15 alternatives have existing parent IDs and matching primary fingerprints; no duplicate alternative IDs. Full alternative renderer/native execution and browser regression are separate gates, not run in this discovery.
- No live files, bank rows, marks or identifiers changed in this stage.

### Source snapshot (Git blob SHA)
| File | SHA |
|---|---|
| data/database/lessons.csv | bbd06d82645399f8c42c578ccf1724bd081a6064 |
| data/database/you_do.csv | 36f2cc4fd422ee67888bd747f2c06ce425ea5831 |
| data/exam-questions/j277-rhs-practice-drafts.csv | e086c4676565a72531daf5ededd9ad09cd4d3b4c |
| data/exam-questions/h446-rhs-practice-drafts.csv | 4d9b3499560bde713d75faebca3a7a1b6734d375 |
| data/exam-questions/j277-youdo-lesson-map.json | b7b15ef7383729a58998dde1919ed92fd1c8f1dc |
| data/exam-questions/alternative-programming-solutions.json | 777dad71c110447e14f4ffb05c69ea9ec78baf50 |
| data/exam-questions/banded-response-preview.json | 9932ca839d605c0be5b68696747c7874a18ac9e3 |
| data/exam-questions/exam-feedback-pilot.json | 8cfc1a812ea0711a296416258032e91cae1709fe |
| assets/h446-y13/h446-you-do.js | f4826544e324908673f337ae4b8253c47a7087aa |
| assets/rhs-youdo/exam-feedback-preview.mjs | 1df10cff04f1cf3dad9e8500947c57c5fed86539 |
| data/exam-questions/answer-solutions-loader.mjs | 057c5e6226c1709400dfb9abdfd439da6fb562f7 |
| assets/rhs-youdo/student-answer-pilot.mjs | 24a3643a51427096559eca49bfb3e095ff10283b |
| data/exam-questions/CONTENT-SCHEMA.md | 9c1aae21c83664006724b4ab6f6ebd8dda7b1df1 |

## 2. Proposed logical schema
Use stable string keys, not row numbers. Subject, course and qualification identifiers are data, not conditional branches. Tables below are a proposed logical contract, not yet created production tables. Existing lesson key remains (course_id, lesson_id); course and subject tables can be populated when course metadata is agreed. Keep question versions immutable once released.

| Relation | Key and main fields | Cardinality / guard |
|---|---|---|
| subjects | subject_id, name | 1:N courses |
| courses | course_id, subject_id FK, specification_code, awarding_body, version | Existing J277/H446 preserved. Other subjects need not have exam board. |
| lessons | course_id + lesson_id PK, existing metadata | Reuse existing inventory; no renumbering. |
| questions | question_id PK, course_id FK, origin_kind, owner_ref, status, current_version_id | One stable identity, exactly one authoritative owner; nullable current version for unresolved records only. |
| question_versions | version_id PK, question_id FK, version_number, complete prompt/content blocks, max_marks, content fingerprint, review status | Unique question_id + version_number; immutable released revisions. Only approved versions used for ordinary release. |
| question_sources | source_link_id PK, version_id FK, source_type, source_record_id, citation, licence/access classification, provenance | Many source references; OCR source ID is not question identity. |
| question_spec_links | version_id + specification_point key, relation type | Many curriculum/spec points where supported; no inferred links. |
| lesson_question_links | placement_id PK, course_id + lesson_id FK, version_id FK, phase, slot/order, delivery_variant, state, original_record_id | Many placements per question; no conflicting active placement for same lesson/phase/slot/variant. Candidate/preview/released distinct. Existing lesson record IDs retained as placement/source references. |
| answers | answer_id PK, version_id FK, role (primary/alternative), ordinal, content blocks, format/language, review status | Exactly one primary for each ready version; zero to four alternatives initially; unique version+ordinal; preserve existing ALT IDs. Draft/unresolved records can lack primary and must not render as ready. |
| marking_schemes | scheme_id PK, version_id FK, scheme_type, max_marks, rule, source/review state | One authoritative marking scheme per question version; total must equal version tariff. Different tariff/demand is a separate reviewed variant/version. |
| marking_criteria | criterion_id PK, scheme_id FK, kind, marks or range, text, order, optional group/cap/AO | Point, grouped, method/result or holistic levels; enforce caps and relevant criteria, not one tick per extended-response mark. |
| answer_annotations | annotation_id PK, answer_id FK, scheme_id FK, criterion_id FK where applicable, target anchor/range, annotation_type, source fingerprint | Answer-specific ticks or teaching labels; can reference same criteria across alternatives. Invalid anchors or stale fingerprints fail closed. |
| feedback | feedback_id PK, version_id FK, optional criterion_id, feedback_type, text, source, verification status, fingerprint | Distinguish examiner evidence, misconception and local teacher guidance; unsupported claims never labelled examiner feedback. |
| assets | asset_id PK, path or approved reference, type, licence/access, accessibility metadata | Reuse visual asset inventory where verified. |
| question_asset_links | version_id FK, optional answer_id FK, asset_id FK, role/order, review state | Separate prompt and reveal; no answer leakage; preserve exact data/diagram context. |

Implementation may initially represent prompt/answer content blocks and criterion groups as structured JSON within a versioned read model rather than over-normalizing every markup fragment. Preserve all original source metadata. Scoring and student data are explicitly outside this migration.

## 3. Identity and ownership policy
- Existing RHS-J277-nnn and RHS-H446-nnn IDs remain question IDs; existing ALT IDs remain answer IDs. Deterministic primary IDs can be derived (question ID + PRIMARY for initial version); subsequent versions need distinct answer identities while preserving aliases.
- Existing lesson occurrence IDs are not automatically new bank IDs. Resolve each captured occurrence as an existing bank reference, an original teaching question, a non-question task or unresolved. For a verified original, assign a stable question identity using its existing lesson ID (e.g. H446-070-YD-01), while distinguishing question and placement namespaces; never create a second editable copy. Keep provenance to original source file/row.
- Exact bank IDs with validated context/tariff may be reused. Similar topic, wording or OCR reference alone never authorizes equivalence. Distinct contexts/operands, missing links and mark mismatches remain review cases. Keep older candidate placement history without activating it.
- During transition, use a read-only canonical adapter/view resolving existing authoritative CSV/JSON records, not a new independently editable consolidated bank. Generated artifacts are reproducible, immutable build outputs, with source fingerprints and no manual editing. Each record has an explicit owner reference; changes occur only at that owner. Lesson CSV captures and HTML are evidence/presentation, not a second authority for mapped bank answers.
- After validation and explicit migration approval, transfer ownership atomically into the common store, freeze/deprecate old authoring paths, retain aliases and archival snapshots, and regenerate dependent views. No dual-write scheme. Roll back to current files/flags without data loss.
- Draft source records that lack independent answer/mark verification stay draft. No invented marking rules, OCR source content, links, answers or alternative quota. Missing approval remains missing.

## 4. Migration stages and acceptance gates
| Stage | Status | Acceptance |
|---|---|---|
| A. Existing inventory and integrity baseline | Complete (this commit) | Source SHA inventory, counts, checks above; no content edits. |
| B. Logical schema and owner policy | Proposed here | Confirm common model and use of read-only adapter before implementing. |
| C. Canonical read model / adapter | Next | Reversible; import 635 bank questions + primary answers and existing annotations/alternatives, preserve IDs/strings/fingerprints and candidate/preview distinction; build explicit source references; validate original 070 pilot as separate question. No manual reauthoring. |
| D. Placement reconciliation | Pending | Import actual J277 map arrays and H446 preview allowlist with their real statuses; link to existing lesson inventory only with exact evidence; classify unresolved original records. Do not double-count presentations or candidate links. Preserve all revisit entries. |
| E. Shared renderer compatibility | Pending | Existing prose/code/working/banded/visual cases render with preserved text, tariffs, anchors, original specialist layouts; same answer choices 1–5; source metadata not lost. Subject-independent adapter, not replacement UI. |
| F. Second-subject proof | Pending | Small synthetic or teacher-approved non-CS fixture (e.g. Maths calculation / Humanities prose and levels), no live subject content or claims of other-subject exam-board approval. Use same model and renderer contracts; no new subject-specific table or hardcoded CS assumptions. |
| G. Classroom integration and migration approval | Pending | Full regression, projection/mobile/accessibility, teacher/source moderation, source permission, approval gates, migration/rollback test. Explicit release decision before default delivery. |

## 5. Revisit and audit rules
Append an audit entry on every migration checkpoint with scope, exact source versions, counts, validation outcomes, blocked records, change locations and next step. Existing implementation/revisit register remains authoritative for classroom exceptions: ../exam-questions/exam-feedback-implementation-2026-12-16.md. Do not close those items merely because an ID can be imported. Maintain separate metrics for unique questions, question versions, answers, annotation coverage, candidate links, preview placements, reviewed placements and actual released placements. No student approval or broader release inferred from source integrity tests.

### Audit entry A/B — 17 December 2026
Inspected source files listed above. Existing model already contains useful relational identities and provenance; fragmentation is a migration concern, not evidence of corrupt rows. Proposed common logical schema and read-only transitional adapter. No live lessons changed. Prior 139/410 H446 unique preview baseline and Year 12 one-record pilot unchanged. Next concrete task: implement a small, testable common read model with strict identity, ownership and reference validation, preserving existing renderer input contracts; expand automatically only after that test passes.

### Audit entry C1 — 17 December 2026 (isolated branch)
Implemented an immutable, transitional read model and repeatable baseline verifier. Source owners, source records and renderer-facing field strings remain unchanged. Base commit: bd48d60399af25bfe11a61e98fa2ecfde71028e8. No main commit, D1 migration, lesson edits, presentation changes, classroom approval or publication.

- Validated 635 RHS bank questions (225 J277, 410 H446), plus the separate original H446-070-YD-01 local pilot with its original HTML owner and CSV evidence. 636 primary answers, 15 alternatives; no duplicate question/answer IDs. Version IDs are provisional V1 snapshot handles, not published immutable revisions.
- 361 bank point configurations, 34 banded configurations, 240 unclassified bank schemes (no invented ticks). Original local point configuration checked separately. Existing validators also accept all 15 alternative configurations; 446 records pass existing feedback-selection guard (not new source moderation).
- Compared every bank renderer record and primary text with existing parsed source; preserved all CSV fields. Negative guards tested: duplicate ID, orphan point link, stale annotation, point/band conflict, stale alternative, missing source snapshot and attempted mutation of frozen result. Input mutation isolation tested.
- Existing source blobs used: assets/rhs-youdo/student-answer-pilot.mjs 24a3643a51427096559eca49bfb3e095ff10283b; assets/rhs-youdo/exam-feedback-preview.mjs 1df10cff04f1cf3dad9e8500947c57c5fed86539; assets/rhs-youdo/banded-response-preview.mjs 2f5eea96062ff0ecde552c6c788ab2cba031fe53; data/exam-questions/answer-solutions-loader.mjs 057c5e6226c1709400dfb9abdfd439da6fb562f7; assets/rhs-youdo/h446-lesson-prose-preview.mjs 9de43c016147ffd4a00508606c37f39b7ffe15e8; data/exam-questions/j277-rhs-practice-drafts.csv e086c4676565a72531daf5ededd9ad09cd4d3b4c; data/exam-questions/h446-rhs-practice-drafts.csv 4d9b3499560bde713d75faebca3a7a1b6734d375; data/exam-questions/exam-feedback-pilot.json 8cfc1a812ea0711a296416258032e91cae1709fe; data/exam-questions/banded-response-preview.json 9932ca839d605c0be5b68696747c7874a18ac9e3; data/exam-questions/alternative-programming-solutions.json 777dad71c110447e14f4ffb05c69ea9ec78baf50; data/database/you_do.csv 36f2cc4fd422ee67888bd747f2c06ce425ea5831.
- Execution: connector-fetched exact source modules and new adapter/verifier functions executed in V8 with imports resolved from fetched modules and assertion equivalents; full Node checkout CLI and browser regression not run here. Repeatable CLI: node data/database/verify-central-question-read-model.mjs. Existing implementation/revisit audit untouched; all exceptions remain open.
- Next: run checkout CLI and reconcile actual J277 candidate/additional-practice maps and H446 preview allowlist as separate placement states, without changing existing lesson rows or enabling new previews.

### Audit entry D1 — 17 December 2026 (isolated branch)
Read-only placement reconciliation implemented; no ownership transfer, SQL/D1 migration, lesson/renderer edits or main commit. Base 4821a73e8a77a306300cdd658aa0f388aaab6701.
- 484 lessons, 1,847 inventory occurrences; 480 placement-mode records: 72 earlier J277 candidates + 225 Year 11 candidates (225 distinct bank questions across both); 177 H446 point + 1 banded opt-in feedback placement (139 distinct bank questions); 4 earlier H446 student-answer preview mode records (one overlaps L181 feedback, precedence preserved); 1 local L070 preview. All scoped H446 bank preview modes cover 142 distinct IDs. Counts are mode records, not released placements.
- J277 historical map lists eight preview lessons (32 links); current controller allows 62 mapped Year 11 lessons (225 links), conditional on existing host/trial/seven-stage guards, with no query flag for baseline bank substitution. Map's teacher approval and published override flags remain false. Actual mounting/publication not verified. Four fallback slots preserved separately; seven protected Year 11 lessons excluded.
- All lesson/question/tariff/course/candidate provenance references validated; H446 selector is the explicit bank ID, not inferred card position. Original H446-070-YD-01 retains its exact existing identity. 1,546 exam inventory occurrences still lack explicit inventory-row identity links in this adapter (some may already have controller bank placements); 300 non-exam records separate. No guessed equivalence or changed revisit entries. Other specialist controller modes not declared reconciled.
- Seven negative checks passed: missing lesson/question, wrong tariff, candidate approval changed, duplicate slot, cross-course reference, mutation. Source blobs: data/database/lessons.csv bbd06d82645399f8c42c578ccf1724bd081a6064; data/database/you_do.csv 36f2cc4fd422ee67888bd747f2c06ce425ea5831; data/exam-questions/j277-youdo-lesson-map.json b7b15ef7383729a58998dde1919ed92fd1c8f1dc; assets/j277/year11-bank-preview.js b6f3ff3dda3df30b9fd2eef2bf6990306a7ffcf9; assets/h446-y13/h446-you-do.js f4826544e324908673f337ae4b8253c47a7087aa. Executed exact fetched/new module functions in V8 with imports resolved and assertion equivalents; native Node CLI/browser not run. Repeatable command: node data/database/verify-central-question-placements.mjs. Next: native CLI and isolated renderer compatibility, no release change.

### Audit entry E1 — 17 December 2026 (isolated branch)
Added a detached presentation compatibility bridge, delegating to existing renderer functions without changing their output or importing the bridge into live controllers. All 635 bank primary answers plus 1 original and 15 alternative answers tested against direct renderer output. Point renderers compared with feedback both enabled and disabled (361 each); 34 banded and 240 unannotated outputs identical and without awarded ticks; 15 alternatives and original L070 identical. Existing answer choices/IDs retained. No new CSS, DOM changes, navigation, permission or source content. Source snapshots unchanged from C1. Additional renderer blobs: assets/rhs-youdo/alternative-programming-preview.mjs 90b62f4b2239b9c98e1ad0f1d19d03d5de327932; assets/rhs-youdo/unannotated-model-answer.mjs 777ea1ff45810c87c9f9a24fd9aa7acc988c4f34. Added placement-gated preview preparation and a repeatable test for all indexed preview modes, with candidates blocked and existing controller checks still mandatory. Placement test included but not yet executed at this checkpoint; native Node CLI and browser checks outstanding. Command: node data/database/verify-central-question-renderers.mjs. No production migration or main change.

### Audit entry E2 — 17 December 2026 (isolated branch)
Executed the committed placement compatibility test against actual source maps/controllers and the 480 indexed placement-mode records. All 183 existing H446 preview modes produced identical renderer markup (177 point, 1 banded, 4 earlier student-answer including table/trace, 1 original local). All 297 J277 candidate relationships refused activation through this preview bridge. All 183 rejected missing preview flags, changed prompts and failed controller-evidence gates; L181 precedence respected. Tests used constructed card evidence from the source records, not observed browser DOM; existing controller checks and atomic fallback remain mandatory. V8 execution of fetched functions with assertion equivalents; full native CLI and browser mounting remain outstanding. The detached bridge is not yet imported by classroom controllers; no release, migration or live UI change. Next: small synthetic second-subject proof using the same model and renderer contract, preserving subject-specific scaffold decisions.

### Audit entry F1 — 17 December 2026 (isolated branch)
Synthetic Science, History and Geography proof (no Maths). Three original fixtures outside production banks use the same read model and rendering bridge. The banded renderer had Computing-ID-based label decisions and an OCR-specific caption. Added explicit validated source-data presentation policy for new subjects; preserved legacy paths. Synthetic origin and absence of OCR provenance enforced. History uses illustrative AO1 knowledge and AO2 causation analysis, not claimed official board definitions; Geography PEE/illustrative levels; Science three existing point ticks. Three tests and five negative guards passed (including rejection of missing anchors). All 651 Computing answer outputs identical to prior branch, both primary feedback settings. Existing question data, lessons, navigation and controllers unchanged. Shared renderer and adapter code changed on isolated branch only. V8 used a placeholder-shaped token for in-memory synthetic source; repeatable native CLI computes actual Git blob SHA. Native CLI/browser not run. Existing band presets remain limited to 8/9/12 marks; other ranges and subject AO definitions require review. Command: node data/database/verify-central-question-subjects.mjs. No approval or placement created, no main merge.

### Audit entry G1 — 17 December 2026 (isolated branch)
First Computing controller connection limited to original H446 Lesson 070 Q1. Existing opt-in exam-feedback=1 remains the normal legacy path. Additional central-question=1 selects the canonical original-only read model and existing point renderer; still requires all original question, answer, layout and stylesheet guards. Canonical record and generated markup must exactly equal legacy output before replacement. No other lesson card or navigation changes; no bank CSV loads on this route. Original-only model supported with zero bank sources and empty linked configuration collections. Source SHA computed from fetched UTF-8 capture in browser via Web Crypto; no fake source identity in production. Existing inventory source blob 36f2cc4fd422ee67888bd747f2c06ce425ea5831; lesson HTML f2ded39d6a2cd8c9601619ee707080aba12607ea. Source parity, three negative source guards and simulated controller legacy/central parity plus three fallback checks passed using fetched module functions (dynamic import and source hashing substituted in test harness). Native CLI includes actual SHA check; not run because checkout network unavailable. Browser/projector, actual module loading and styles in browser remain required before wider connection. No main merge; no release or new lesson/marking changes. Isolated checkout path: /lessons/h446/lesson-070/?exam-feedback=1&central-question=1. Revisit register retained; next verify this first pilot in browser before extending.
