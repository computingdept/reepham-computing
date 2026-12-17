# Exam feedback implementation checkpoint

16 December 2026. Initial review checkpoint includes 635 bank records; not formal approval. Consolidated 162 explicitly identifiable follow-up records from recent per-record review notes, earlier H446 audit notes and level-of-response rules. This is an implementation queue, not an exhaustive new audit. Earlier H446 notes vary in structure, so this queue may need additions from existing batch documents. Proposed bank tariff reductions (not applied): 059 7→6, 090 2→1 or restore demand, 125 7→6, 199 2→1 or restore demand, 381 8→7. Do not alter official catalogue tariffs. The separate H446-222-YD-02 live reduction 10→5 remains in its existing ledger. Verify actual lesson mappings before changing tariffs; the historical 1,847-row You Do capture includes original questions, stages and grouped tasks, not just these bank records.

## Opt-in teacher preview
Run local HTTP server at repository root and open /qa/exam-feedback/index.html. Five question-specific explicit annotation sets, backed by current bank records, illustrate separate versus grouped register marks, compound PIN checks, capped C# stack marks and SQL. Source fields are read on demand. Any changes to prompt, max, model or marking rule invalidate the annotation fingerprint; no heuristic ticks or automatic student grading. Alternative credit remains visible without exceeding maximum. Examiner feedback is collapsed and absent if not supported by stored provenance. 10 logic checks performed in the implementation call (count and stale-model rejection for five cases). Browser, classroom and native C# validation still outstanding. No existing lesson, shared live renderer, bank record, or formal assessment changed. Teacher preview is not student publication.

## Deferred next pass: alternative programming solutions

**Status: agreed; pending current marking-annotation pass.** Record this as a programming-only follow-up for both J277 and H446. Do not interrupt or restart the current keyword-tick annotation pass, and do not create extra theory answers.

- Review coding questions individually for genuinely different, valid approaches. Retain the simplest exam-ready model answer as the default. Add one or two alternatives where useful (two or three total solutions); do not manufacture trivial variations or offer alternatives that contradict an explicitly required method, language, signature or scaffold.
- Use OCR ERL for J277 and C# for H446, respecting question-specific language requirements. Preserve original prompt, maximum marks, dependencies, grouped marking points and local marking rule.
- Store alternatives against the existing question ID in a related question-solution structure in the central question database, rather than duplicating question records. Each solution needs code, approach label, its own explicit award anchors and tick targets, a fingerprint tied to assessed content and marking rule, and execution/validation evidence. Keep the existing primary model intact. Final schema is a decision for the next pass, not this annotation pass.
- Validate syntax, expected behaviour and relevant normal, boundary and invalid-input cases where applicable. Check each solution against the source-aligned local mark scheme, including follow-through and capped credit; never claim multiple examples are full-mark answers merely because their output agrees on one test.
- Show one solution at a time via a compact Model answer / Alternative 1 / Alternative 2 selector. Omit unused options. Each solution has independent green ticks above its actual marking points; do not combine marks across solutions or introduce automatic student grading.
- Reuse question-level examiner feedback only where it applies to the selected solution and provenance is established. Keep alternative-specific technique separate from OCR observations.
- Release gate: audit coverage and exclusions, execution tests, anchor/fingerprint and mark-count checks, stale-data rejection, specialist layout preservation, and classroom TV/compact/mobile reveal and selector regression. Keep previews opt-in until reviewed.

**Completion evidence required:** question IDs reviewed, counts with one/two/three solutions and reasons for exclusions, validated solution records, test results and classroom preview links. No alternative solution authoring or live deployment has been performed by this audit entry.

## Deferred second pass: level-of-response extended answers

**Agreed; pending current annotation pass.** Three eight-mark extended-response questions have been flagged; reconfirm IDs and source marking modes before implementation. Review all source-defined level-of-response questions across J277 and H446, not tariff alone. Preserve question IDs, model answers and local maxima. Use the relevant OCR level descriptors, achieved band and justification instead of individual green ticks. Do not invent examiner comments or unjustified exact marks. Keep verified OCR feedback distinct from teaching guidance. Validate dedicated presentation and classroom layout. No changes to current first-pass annotation scope or live delivery.

## J277 first-pass exception inventory — 16 December 2026

Database read-back: 148/225 J277, 7/410 H446, 155/635 combined annotation records. All 77 unannotated J277 IDs are classified below, mutually exclusive. Classification is from current question bank, marking rules and recorded visual status/paths; it does not certify SVG artwork, classroom rendering or final moderation. Existing SVGs and original question/answer/tariff remain unchanged. This is a work queue, not annotation completion. Continue H446 standard pass; retain outstanding J277 specialist work and the agreed second-pass level-of-response/alternative-programming scope.

| Queue | Count | RHS-J277 ID suffixes | Required handling |
|---|---:|---|---|
| Level-of-response (second pass) | 4 | 015, 084, 130, 178 | Use holistic source bands, not individual ticks. Four confirmed, not the three initially flagged. |
| Non-SVG worked calculations | 5 | 002, 003, 136, 172, 191 | Preserve method/result separation and carry grid; no duplicate marking. |
| Non-SVG grouped programming | 3 | 055, 169, 225 | Shared or non-contiguous credits require explicit grouped anchors; alternative solutions stay second pass. |
| Wording correction hold | 1 | 129 | Final utility software gap is ambiguous; coordinated correction required before approval. |
| SVG circuit, flowchart, network or bitmap | 9 | 033, 036, 069, 098, 125, 145, 154, 201, 211 | Verify actual diagrams and grouped marks; 201 question visual only. |
| SVG trace tables, truth tables and merge sort | 8 | 039, 040, 091, 099, 153, 163, 212, 222 | Verify whole-row or stage credits, ordering, and follow-through. |
| SVG numerical working or number conversion | 5 | 057, 060, 116, 120, 190 | Verify actual cells/carry/method credits. |
| Other SVG-backed answers | 42 | 001, 007, 010, 018, 020, 021, 030, 044, 047, 048, 049, 051, 054, 062, 068, 074, 078, 086, 101, 102, 105, 107, 112, 115, 117, 128, 144, 155, 161, 162, 165, 166, 175, 183, 186, 194, 197, 206, 213, 217, 218, 219 | Includes standard prose, cloze, code, classification and table tasks. Inspect existing answer SVG and mapping before choosing safe annotations; do not replace visuals by default. |

Total outstanding: 77. Review existing correction queue alongside these IDs; visual status may be conservative and does not imply every item needs a bespoke diagram. No regression tests or browser checks executed by this inventory.

## H446 first-pass exception inventory — 16 December 2026

Current configuration: J277 148/225, H446 213/410, combined 361/635. All 197 remaining H446 question IDs are listed once below; 141 have a recorded visual/layout review requirement and 56 have no such requirement. Queue classification uses current bank topic, mark rule and visual status; it is not final marking moderation or visual verification. Original answers and marks are unchanged. Retain the J277 inventory (77) and alternative programming second-pass commitment. Extended responses must use holistic levels, not a tick for each mark.

| Queue | Count | RHS-H446 ID suffixes | Required handling |
|---|---:|---|---|
| Holistic level-of-response (second pass) | 30 | 014, 024, 035, 050, 057, 078, 093, 109, 113, 124, 127, 159, 172, 192, 205, 213, 227, 243, 254, 275, 286, 303, 307, 335, 340, 358, 368, 383, 390, 409 | Use actual source bands and applied evaluation; preserve any supporting table/diagram. Do not treat 333 as holistic merely because it has eight marks. |
| Nonvisual calculation and Boolean working | 12 | 019, 101, 102, 103, 104, 186, 187, 272, 273, 347, 349, 359 | Method/result, carries, nibble, normalisation or compound expression credits; preserve working. 348 is in wording hold. |
| Nonvisual programming, HTML/CSS and grouped code | 4 | 023, 194, 351, 400 | Support whole functional credit including non-contiguous code/braces/anchor tags; review alternate solutions later. |
| Nonvisual standard marking moderation | 5 | 011, 037, 079, 164, 290 | Check distinct versus overlapping points and maximum credits; no mark inflation. |
| Nonvisual question wording/source alignment hold | 8 | 150, 178, 318, 322, 348, 374, 376, 399 | Resolve existing mismatch, extra demand, or supplied answer before annotation. |
| Nonvisual legal currency check | 1 | 195 | Check source alignment and current legal wording before approval; not a new legal-advice task. |
| Visual logic gates, truth tables, Karnaugh maps and adders | 10 | 025, 027, 028, 105, 202, 203, 204, 361, 362, 363 | Verify gate symbols, grouping, rows and cells. |
| Visual trees, graphs, pathfinding and structure diagrams | 21 | 058, 067, 069, 114, 115, 116, 144, 145, 207, 210, 212, 300, 301, 302, 314, 315, 371, 372, 380, 382, 401 | Verify actual diagram, trace or traversal and grouped credits; 303 belongs to holistic queue. |
| Visual traces, sorting, stack/queue/list grids | 19 | 044, 053, 128, 129, 136, 174, 175, 176, 214, 215, 216, 217, 225, 306, 325, 327, 369, 370, 397 | Verify row, order, grouped marks and follow-through; inspect whether 370 needs code treatment too. |
| Visual databases, SQL and ERDs | 12 | 033, 034, 038, 197, 255, 256, 257, 258, 259, 341, 343, 344 | Check schema, query syntax, paired conditions, keys and relationship marks. |
| Visual LMC, code and programming panels | 59 | 022, 041, 045, 046, 048, 054, 055, 056, 066, 071, 072, 073, 074, 075, 082, 083, 121, 123, 132, 133, 152, 153, 155, 156, 157, 158, 173, 193, 201, 218, 226, 237, 238, 240, 241, 247, 248, 268, 269, 283, 294, 296, 305, 329, 331, 332, 333, 352, 366, 367, 384, 391, 393, 394, 395, 396, 404, 407, 408 | Preserve monospaced code/indentation and original supplied panels; group functional criteria. 333 is a code task, not a levels question. |
| Visual other tables, calculations and matching | 16 | 004, 020, 030, 036, 061, 092, 094, 110, 146, 163, 232, 274, 281, 386, 403, 410 | Inspect actual layout and grouped answer mapping; some may use standard renderer after verification. |

Coverage: 197 H446 outstanding; 77 J277 outstanding; 274 combined. Categories are mutually exclusive primary queues; any secondary visual/wording dependency still applies. Next tackle shared marking formats across both specifications. Automated regression execution and classroom rendering remain outstanding.


## Model-answer coverage first — 16 December 2026

All 635 bank records contain nonblank model_student_answer (225 J277, 410 H446). The teacher preview now lists all bank questions, retaining the existing annotation renderer for the 361 configured questions without changing their content, config or renderer. The remaining 274 use a plain, escaped model answer, with Kalam for handwritten prose, monospace for 54 explicit code answers and 4 alignment-sensitive working/structure answers. No extra ticks, marking guidance, feedback or alternative solutions added. The preview loads the repository's existing Kalam font explicitly. All 274 fallback strings checked in the implementation call for exact escaped answer preservation and absence of awarded ticks. Specialist diagrams/tables are not replaced or approved; this preview displays stored text only for these remaining questions. Classroom lesson mapping, browser/font loading and visual fit, full Node regression and release remain outstanding. Ordinary student delivery unchanged. Freeze manual annotation pass pending model-answer presentation review.


## Alternative programming pilot — 16 December 2026

J277 pilot: 046 condition-controlled loop, 050 separate Boolean checks, 164 reject outside range, 214 reject invalid PIN conditions. Related solution records store primary fingerprint, independent marking anchors, code and input/output cases. All 23 authored-code subset executions passed in implementation call; equivalent JavaScript translation, not native ERL execution. Original 361 annotation configurations and primary answers unchanged. Teacher preview selector appears only for questions with alternatives. No wider release or classroom mapping; teacher review and Node/browser regression outstanding. Do not fabricate variants for fixed expressions, constrained completion or SQL syntax solely to reach a numerical target.


## Database-driven answer navigation — 16 December 2026

Agreed global rule: one mandatory existing primary answer, zero to four optional linked alternatives. Use current CSV and related JSON; no migration or empty placeholder rows needed. Shared loader checks question links, IDs, duplicates, fingerprints, marks and validation metadata. Missing/empty alternatives leave primary alone. Prose and code point-marked alternatives supported; holistic assessment needs its own future rendering/validation before release. Numbered 1–5 controls appear only when alternatives exist; only answer panel changes. All 635 primary records, 361 annotation configurations and four existing alternative records unchanged. Implementation checks executed actual loader/renderer functions across both banks, four alternative tick counts, eight malformed-data cases, empty list and synthetic five-choice capacity. Synthetic test records are not persisted as model answers. Browser, full Node regression and classroom mapping outstanding; teacher preview only. Next populate meaningful programming alternatives selectively, no target for optional answers.


## J277 meaningful alternatives — second batch

Added five independent solutions: 052 rate selection then multiplication; 055 post-condition loop; 104 condition-controlled quiz; 106 nested selection; 225 post-condition stock loop. 22 new behavior cases passed, 45 cumulative across nine alternatives. 26 new configured credited marks; 104 retains seven valid groups capped at six. Actual alternative renderer and relation loader checked; all four earlier alternative records, primary bank and 361 original annotations unchanged. Test runner extended for a small authored ERL subset (functions, deterministic random, Boolean fixtures and post-condition loops); this is not native ERL execution. 115 remains subject to specialist visual review. Teacher preview only; browser/Node suite and classroom release outstanding.


## J277 selective programming alternatives — close first pass

Added 160 (early boundary returns), 169 (first actual score initialises maximum, including negative scores), 220 (direct expression return). 17 new translated-ERL cases; 62 cumulative, 16 new awarded marks. 12 questions have one alternative; all existing primary records, annotations and alternatives unchanged. J277 selective nonvisual first pass closes here: fixed expressions, constrained completion, single-line repairs, simple syntax and cosmetic variants remain primary-only (including 031, 053, 087–090, 093, 113, 147, 156, 198, 209, 216, 221, 223, 224). Specialist visual SQL/array/search items 049, 112, 115, 162, 166, 217 remain deferred rather than replacing authored diagrams. No optional-answer quota. Existing test runner supports all new cases. Loader/renderer and translated subset executed in implementation call; full Node/browser/lesson release not executed. Next: H446 meaningful code alternatives using same linked database.


## H446 alternative programming pilot — C#

Added 156 switch dispatch, 226 post-condition octal conversion including zero, and 400 explicit circular queue wraparound. 15 new translated C# subset behavior cases; 77 cumulative across both courses; 16 new configured marks. Prior 12 J277 alternatives, primary records and existing annotations unchanged. Restricted JavaScript translation checks integer division and before/after state, not native C# compilation. 156/226 retain code-panel review flags; 400 retains adapted marking review. Teacher preview only; no specialist panel replacement or classroom release. Native C# compilation, full Node/browser tests and teacher moderation remain outstanding.


## Banded-response presentation — 16 December 2026

Separate read-only levels-of-response renderer, explicit 34 question links and marking fingerprints, scoped CSS. 4 J277 eight-mark, 22 H446 nine-mark, 8 H446 twelve-mark responses reuse exact stored model answer and question-specific marking rule. Neutral band ranges; no awarded score, selected level, individual tick or automatic assessment. H446-303 lacks explicit range boundaries in stored rule: shared nine-mark format labelled indicative pending source check. J277-015 wording hold and four H446 specialist visual flags remain unchanged. No bank/primary/point-annotation/alternative/lesson edits. Teacher preview routes point-marked first, banded second, plain fallback; stale/missing band data retains original model answer. Actual module checks in implementation call: 361 point routes, 34 band routes (all exact answer/rule text, no ticks), 240 plain routes, 15 alternatives, 34 stale fingerprints rejected. Added Node regression tests; browser/font/fit, Node suite, source moderation and classroom integration not executed. No optional answer generation or scope expansion.


## Two banded teaching-annotation trials

J277-130: selected PEE anchors (writing scaffold; not awarded marks). H446-014: selected AO1 knowledge, AO2 application, AO3 evaluation anchors checked against the original June 2025 H446/01 Q2(b) mark scheme pp. 13–15. Original model wording and marking rules remain unchanged; labels above short phrases with a compact legend, scoped CSS. Optional bad anchors fall back to the existing banded answer. Two pilot records only; 32 other banded renderings byte-identical, 361 point routes, 240 plain routes and 15 alternative routes checked unchanged. Browser fit, full Node suite and classroom integration remain outstanding. No rollout until teacher visual review.


## Banded teaching annotations — complete selective rollout

Teacher approved the trial presentation. Added selected PEE evidence to remaining three J277 eight-mark responses and AO1/AO2/AO3 teaching evidence to remaining 29 H446 banded responses, using only existing answer wording and stored guidance. 34/34 banded records now annotated, 175 total labels including the unchanged two trials. These are local illustrative teaching labels, not definitive question-specific OCR AO allocations or marks; source moderation outstanding. Existing band ranges, source/visual holds (including H446-303 and J277-015), primary answers, point annotations and alternatives retained. All 34 exact text/anchor and fallback checks passed; 361 point routes, 240 plain routes and 15 alternatives passed actual renderer checks. No CSS, lesson or existing primary renderer changes. Browser and full Node suite outstanding; teacher preview only. Stop banded content expansion here.


## Classroom integration revisit register — 16 December 2026

This is a lesson-placement queue, separate from the earlier question-bank annotation inventory above. A bank answer being complete does not establish classroom integration. Preserve all original layouts, questions and answers pending the relevant review. No new content or default release. Reused IDs must be checked at every placement. IDs below are RHS-H446 suffixes; U = unlinked teaching/supplementary cards (number of cards), S = specialist/visual status, F = other format (plain, code or banded; classify using existing configuration), M = prompt/layout mismatch. Do not infer missing links; use existing source and database evidence. Revisit all listed items, not just the ones with IDs.

| Lesson | Deferred linked IDs (reason) | U |
|---|---|---:|
| 221 | — | 2 |
| 222 | — | 3 |
| 223 | 071 S; 076 M | 0 |
| 224 | 207 S | 1 |
| 225 | — | 4 |
| 226 | 210,382 S | 1 |
| 227 | 232 S | 2 |
| 228 | — | 3 |
| 229 | — | 1 |
| 230 | — | 3 |
| 231 | 159 F | 2 |
| 232 | 201 S; 385 M; 390 F | 1 |
| 233 | — | 4 |
| 234 | 286 F | 3 |
| 235 | 061,066 S | 2 |
| 236 | 123,226 S | 2 |
| 237 | 232 S | 3 |
| 238 | — | 2 |
| 239 | — | 2 |
| 240 | — | 2 |
| 241 | 359 F | 2 |
| 242–248 | — | 27 |
| 249 | 227 S; 317 M; 318 F | 1 |
| 250 | — | 3 |
| 251 | — | 1 |
| 252 | 079 F | 1 |
| 253–255 | — | 5 |
| 256–259 | — | 6 |
| 260 | 090 M; 164 F | 0 |
| 261 | — | 2 |
| 262 | 023 F; 082,083 S | 1 |
| 263 | 247,248 S | 1 |
| 264 | — | 1 |
| 265 | 023 F | 1 |
| 266 | 172 F | 3 |
| 267 | — | 3 |
| 268 | 092 S (matching table) | 0 |
| 269 | — | 2 |
| 270–271 | None after Q2/legacy-rule reconciliation | 0 |
| 272 | 342,259,034 S | 1 |
| 273 | None | 0 |
| 274 | 030 S | 1 |
| 275 | 037 F; 255,256,257,258 S | 0 |
| 276 | 038,256 S | 2 |
| 277 | 199 S | 0 |
| 278 | 034 S | 3 |
| 279 | 033,197 S | 2 |
| 280 | — | 3 |
| 281 | None | 0 |
| 282 | — | 1 |
| 283 | 290 F | 1 |
| 284–285 | — | 8 |
| 286 | 036 S | 1 |
| 287 | 036 S | 2 |
| 288 | 192 F | 3 |
| 289 | — | 4 |
| 290 | 192 F | 1 |
| 291 | 193 S; 351 F | 1 |
| 292 | 194 F; 041,352 S | 1 |
| 293 | 110 S; 353,354 M | 1 |
| 294 | — | 1 |
| 295 | 358 F | 0 |
| 296 | 275 F | 3 |
| 297 | 093 F | 3 |
| 298 | — | 4 |
| 299 | 383 F | 1 |
| 300 | 127,318 F | 1 |
| 301 | 138 M | 0 |
| 302 | 226,066 S | 2 |
| 303 | 222 M; 201 S | 2 |
| 304 | 079 F | 1 |
| 305–306 | — | 6 |
| 307 | 273 F | 1 |
| 308 | — | 3 |
| 309 | — | 1 |
| 310 | 224,323,326 M; 325 S | 0 |
| 311 | 226,066 S | 1 |
| 312 | 273,186 F | 0 |
| 313 | 079,023 F | 1 |
| 314 | 259 S; 353 M | 1 |
| 315 | 192 F | 1 |
| 316 | 340,113 F | 2 |
| 317 | 335,159 F | 2 |
| 318 | 103 F | 0 |
| 319 | None | 0 |
| 320 | 192 F | 1 |

Register reconstructed from the actual per-lesson integration checks for 221–320. Grouped U entries retain lesson-range scope; expand to individual card positions when revisiting. No claim of full lesson coverage or completed source moderation. Approved reference H446 270; teacher visually confirmed 273,281,286; other previews remain subject to review. Exact old marking-rule matches are permitted only where the specific old rule has been reviewed against the updated database rule; use current rule in preview. Keep source/wording holds and specialist queue intact. 221–240 eligible prose placements identified for next implementation; update coverage after commit. Next passes: finish mapped prose for 181–220 and applicable Year 12; then plain/code/working/holistic integration, supplementary mapping, linked alternatives, source and browser regression, teacher sign-off. Do not add answers merely to fill missing links.


### Classroom integration extension — Lessons 201–220

20 further eligible point-marked placements connected; total now 113 unique H446 database answers across 143 placements (including the Lesson 270 banded pilot). Shared renderer commit 58c57f940c08a5480d5dfb07bc60efb5b7a7ae3f; all ten affected lesson cache keys refreshed. Exact source mappings, mark counts and existing annotation renderers checked; reviewed legacy rules use the current database rule in preview. No bank content, specialist panels or default release changed. Browser verification remains outstanding.

| Lesson | Deferred linked IDs (reason) | U |
|---|---|---:|
| 201 | 374 F (existing wording hold) | 0 |
| 202 | None | 0 |
| 203 | 028 S | 0 |
| 204 | 025 S | 0 |
| 205 | 222 M | 0 |
| 206 | None | 0 |
| 207 | 386 S | 0 |
| 208 | None | 0 |
| 209 | 102,186,273 F | 0 |
| 210 | 066 S | 0 |
| 211 | 053 S | 0 |
| 212–214 | — | 9 |
| 215 | 207 S; 103 F | 0 |
| 216 | — | 3 |
| 217 | None | 0 |
| 218–219 | — | 4 |
| 220 | — | 4 |

Next first-pass scope: Lessons 181–200, then Year 12. Retain all earlier queues, including unlinked original teaching questions; no invented mappings.


### Classroom integration extension — Lessons 181–200 (17 December 2026)

35 further eligible point-marked placements connected. Year 13 first-pass scope (181–320) has now been checked for eligible mapped prose using the shared preview renderer. Total 139 unique H446 bank answers across 178 classroom placements (including 270 banded pilot); not complete integration of all 410 bank questions. Renderer commit e47680edaf91f26c2e2a6d35254d261115682c0c; all 15 affected lesson cache keys refreshed. Earlier student-answer pilots preserved; on 181 the older student-answer flag takes precedence if both preview flags are present. Exact prompt, marks, format, rule and existing anchor checks performed at source level; no browser regression executed. Original answers and default delivery unchanged.

| Lesson | Deferred linked IDs (reason) | U |
|---|---|---:|
| 181 | 224 M (existing earlier pilot retained) | 0 |
| 182 | 325 S (earlier trace pilot retained) | 0 |
| 183 | 323,326 M | 0 |
| 184 | None | 0 |
| 185 | 044 S (earlier table pilot retained) | 0 |
| 186–187 | None | 0 |
| 188 | 135 M; 384 S | 0 |
| 189 | 138,139,140 M | 0 |
| 190–193 | None | 0 |
| 194 | 103,187 F | 0 |
| 195 | 019 F | 0 |
| 196 | 178 F (existing wording hold) | 0 |
| 197–200 | None | 0 |

Next: Year 12 mapped prose, using actual Year 12 controller/card structure rather than assuming parity with Year 13. Retain all deferred queues and revisit existing classroom pilots before release. No speculative links or new answers.


### Year 12 integration discovery — 17 December 2026

The existing lesson inventory (data/database/you_do.csv) contains 559 H446 records across Lessons 001–160: 466 exam questions, 84 practical tasks, 3 teacher-checked tasks, 4 external-review tasks and 2 protected lessons. Checked complete normalized bank stems (whitespace only, length >20 characters) as substrings of the existing lesson question text, with the same recorded mark total, against all 410 H446 bank answers: zero candidates. This conservative check does not exclude paraphrased, differently structured or subsequently changed questions. Sampled current HTML for Lessons 001–010 and every tenth lesson from 020–160: none of those sampled files exposed data-rhs-bank-id links. Legacy worked answers, credited-point lists, calculation panels and coding tasks differ from the Year 13 mapped cards. No safe automatic substitution established; no lesson, renderer, bank answer or mark total modified. Keep the 139 unique/178 placement Year 13 preview baseline unchanged.

Revisit queue: Year 12 exam-question inventory (466 lesson records) requires explicit identity/context/marks mapping or an independent lesson-specific model answer linked to its existing H446-xxx-YD-xx ID; do not force a near-match bank answer or overwrite working. First identify existing authoritative source relations and distinguish original teaching questions from exam adaptations. Practical, teacher-checked, external and protected records are excluded from automatic exam-feedback conversion; record them as separate scope, not incomplete bank answers. Source/marking verification, appropriate presentation and teacher approval required before any new mapping. No claim of comprehensive live HTML scan. Avoid a new full bank-content audit. Next choose a small original Year 12 prose pilot using its existing lesson database record, or continue Year 13 revisit queue first. Existing Year 13 register retained.


### Year 12 original lesson prose pilot — Lesson 070 Q1

Connected H446-070-YD-01 directly to the existing data/database/you_do.csv record using the shared feedback renderer, not an invented exam-bank link. Three existing explicit [1] points supply the model wording and three ticks (heuristic, benefit, limitation). Local classroom credits, not OCR examiner feedback. Exact record identity, complete question, original displayed marking points, marks, absence of specialist panels and approved model fingerprint required; stale database changes fail closed. Source-level tests: actual row selected, three tick anchors, exact prompt match and changed answer rejected. Browser and teacher approval outstanding; no automatic marking or default classroom delivery change. Q2 and Q3 retained for calculation/working review. Year 13 counts unchanged at 139 unique answers/178 placements; Year 12 original lesson record count starts separately at 1/466 exam-question records. Renderer entry 7ed5cd50c82d570723b15c58dc0f0f6591f95b1e, pilot module a713ae45806ac4c037283cec74e11fe3a5e3556b. Next: teacher visual check, then reuse the verified format for eligible lesson-specific prose, without treating all 466 records as automatically eligible.


### Architecture freeze — 17 December 2026

Teacher agreed central subject-independent question model before further lesson-by-lesson integration. New architecture and migration audit: [central question model](../database/central-question-model-2026-12-17.md), commit 07b2d6d772e50a4c1ee2a93401e49f82776029a3. Baseline checked 484 lesson keys, 1,847 unique You Do inventory IDs, all 635 primary bank answers, 361 point configs, 34 band fingerprints, 15 alternative parent/fingerprint links, existing J277 candidate maps and 178 H446 preview placements. No orphan lesson references or duplicate IDs found. Read-only common model first; no duplicated editable authority, no automatic equivalence by topic or source ID, no live change. Existing classroom revisit register and all previous holds remain open. Next build/test canonical adapter preserving the current sources and preview behaviours.
