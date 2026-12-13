# Do Now specification and prose screening — 13 December 2026

This is a review sidecar keyed to the authoritative snapshot question_id. It does not change do_now.csv, live banks, lesson files, CSS or JavaScript. No mapping has been promoted to verified.

## Source snapshot

- do_now.csv blob 96136d16668b303be8174751d1c8c421f49cc2aa
- lessons.csv blob bbd06d82645399f8c42c578ccf1724bd081a6064
- specification_vocabulary.csv blob cf75b45a768f30c519384a282b39c0d80ffa576d (J277 only)
- vocabulary.csv blob 9bd56832cae91f81b57d33acd33fdc3b2e86cb88

## Mapping evidence

| Course / review status | Slots |
|---|---:|
| H446/entry_or_source_review | 5 |
| H446/legacy_runtime_review | 51 |
| H446/source_and_lesson_term_candidate | 844 |
| H446/manual_scope_review | 300 |
| J277/entry_or_source_review | 1 |
| J277/declared_pending_review | 490 |
| J277/legacy_runtime_review | 2 |
| J277/source_and_vocabulary_candidate | 112 |
| J277/manual_scope_review | 45 |
| J277/source_and_lesson_term_candidate | 6 |

Declared mappings retain the original values, pending question-level review. Candidate mappings use source lesson references and matching authored lesson terms, or J277 specification-vocabulary overlap. These are lexical heuristics, not proof of content alignment. Ordinary conjunctions are excluded from authored logical vocabulary evidence unless uppercase; other ambiguous terms may remain. Protected or authored fallbacks must be checked against actual runtime even where a declared mapping exists. Entry diagnostics may legitimately depend on prior-stage content; never invent an earlier lesson. Source lesson scope is not necessarily the question's exact assessment scope. No destination lesson mapping was used merely because of its location.

## Prose screening (not a formal reading-age test)

| Course | Slots | Mean prompt words | Prompts >45 words | Empty after screening | Longest prompt |
|---|---:|---:|---:|---:|---:|
| H446 | 1200 | 15.2 | 7 | 0 | 56 |
| J277 | 656 | 13.8 | 0 | 0 | 45 |

The >45-word threshold is a review heuristic, not a mandatory limit. Word counts exclude obvious markup, backtick code, URLs and standalone binary sequences; they may still include code and option-like content. These are prompt-only counts, not reading-age estimates; separately examine explanations and worked answers. Do not simplify essential OCR terminology.

### Long-prompt review queue

| Question | Words | Source status |
|---|---:|---|
| H446-L060-Q4 | 51 | reviewed_replacement_conditional |
| H446-L138-Q4 | 48 | reviewed_replacement_conditional |
| H446-L151-Q4 | 46 | reviewed_replacement_conditional |
| H446-L248-Q4 | 54 | reviewed_replacement_conditional |
| H446-L252-Q4 | 56 | reviewed_replacement_conditional |
| H446-L268-Q4 | 46 | reviewed_replacement_conditional |
| H446-L288-Q4 | 56 | reviewed_replacement_conditional |

## Remaining approval gates

- Manually verify actual question scope and declared references against official OCR course content and earlier teaching, including H446 (no H446 specification vocabulary evidence in the current shared specification vocabulary table).
- Verify actual runtime questions, protected routes, worked steps, code and browser screen fit. No classroom or browser approval claimed.
- Review prose at target reading age 12, retaining essential terminology. No formal reading-age sign-off claimed.
- Regenerate the authoritative snapshot only after reviewed mapping and runtime evidence are approved. The published sources remain live.

## J277 unresolved-slot manual review — 13 December 2026

All 48 previously unresolved J277 slots individually reviewed from the frozen question snapshot against [OCR J277 v3.1 May 2026](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf), printed pages 6–21. 39 questions received scope-reviewed references, pending actual teaching dependency and runtime evidence; 6 assessment/revision-skills questions recorded as pedagogical exceptions pending approval; 3 course-entry diagnostics or prior-maths questions retained as entry exceptions pending runtime. No forced technical reference for generic study skills. J277's 490 originally declared and 118 heuristic candidates still require individual review. The earlier table above records initial screening, not the current counts. No live changes.
