# J277 Do Now — audit and implementation plan

Agreed 13 December 2026. This is the working reference for subsequent J277 Do Now sessions. Read it before making changes, including when starting a new chat. Record progress and exceptions here; do not silently change the agreed scope.

## Purpose
Audit and migrate existing J277 Do Now content onto the established H446 infrastructure. This is not a redesign or a new renderer project. Reuse capability, not H446 curriculum. Retain good J277 content and change only where evidence from the audit warrants it. The aim is to save time by using already validated components and batching by question/visualisation type.

## Pedagogy and content
- Q1: true/false from the last lesson actually taught, with explanation/correction.
- Q2: MCQ from earlier taught content, four distinct options and one correct answer, with explanation.
- Q3: spaced retrieval from earlier taught content; avoid an arbitrary fixed recency window.
- Q4: practical challenge applying previously taught knowledge or skill, with appropriate test data and worked answer.
- Map dependencies to the actual J277 curriculum sequence, not just numerical proximity. Protect genuine teaching/assessment exceptions and record them.
- OCR J277 specification and terminology only; avoid H446 drift. If an external term is genuinely required by exam evidence, record the paper/mark scheme and provide appropriate plain-English context. Preserve key terms; accessible language.
- OCR ERL only for programming. Function questions show the definition and actual call with test data underneath. Distinguish parameters and arguments; trace returned value rather than inventing printed output.
- Do not rewrite sound questions simply to fit a renderer.

## Presentation contract
- Reuse exact approved H446 JavaScript/CSS, navigation, structured worked-answer renderer, tables, SVG components and other relevant capabilities; reuse the established J277 ERL execution stepper for code.
- Four-question screen: compact 2 × 2 cards; MCQ options: compact 2 × 2 shaded boxes, bold A–D with spacing, no duplicated numbering. Review uses the same question/options with correct answer clearly indicated.
- Answer LHS stays fixed: original question, code, call/test data, relevant diagrams or supplied data. RHS shows explanation or incremental working; use established step controls, consistent readable typography and final answer. No visualisation/stepper where plain explanation is more appropriate.
- Fit classroom displays without unnecessary scrolling; do not shrink text to conceal content problems. Test forward/backward and phase navigation.
- No alternative renderer, independent redesign, or per-lesson presentation hacks. No edits to shared JS/CSS while parallel H446 work is ongoing unless explicitly agreed and coordinated; protect H446 regression baseline. Review the failed J277-only CSS patch before adding anything else. Prefer reuse over copying styling.

## Implementation sequence and acceptance gates
1. **Inventory/audit:** enumerate actual lessons/questions, current sources and dependencies, identify reserved exceptions, classify question/answer/visualisation types, validate existing content. Earlier discussion reported 164 lessons / 656 questions; verify counts from repository, not assumptions.
2. **Single pilot (129):** trace actual source, renderer, CSS and cache-version paths; establish one authoritative J277 question source without duplicate active content; resolve MCQ presentation and verify existing ERL stepper on an appropriate already-taught code question (not the thermostat MCQ). Keep original content and mapping unless audit finds an error. Teacher checks local classroom view before approval.
3. **Automated checks:** unique lesson/question IDs; four questions per applicable lesson; roles, spec, dependencies, options and answer correctness; structured-answer schema; all visualisation stages forward/back; JS syntax and existing renderer regression checks where runnable. Record actual test counts and failures, never claim unrun checks passed.
4. **Batch migration:** group by question/visualisation type and apply verified reusable components in larger batches. Preserve working questions, dependencies, CSS/JS, navigation and protected exceptions.
5. **Exception review:** manually inspect high-risk cases (code traces, diagrams, tables, long prompts, unusual dependencies, screen fit); supply exact localhost links for teacher checking. Do not mark visual approval from source checks alone.
6. **Final validation:** reconcile inventory and changes, verify no regressions or missing content; report remaining exceptions and actual test results.
7. **Database:** extract validated records into the central data/database structure, with stable IDs, course, lesson, question role, dependencies, answer and presentation metadata; combine with H446 Do Now in the agreed central phase table without duplicate primary keys.

## Current state (13 December 2026)
- Pilot not approved. No wider migration authorised until pilot passes.
- Existing shared renderer: assets/h446-lesson/do-now.js; existing styles: assets/h446-lesson/do-now.css (via lesson-classroom.css).
- Lesson 129 loader: lessons/j277/autumn2-rebuilt.js.
- Existing legacy bank: lessons/j277/donow-bank-20261020.json; published Q2 pilot data: data/do-now/q2-published/j277.json. Reconcile active sources and dependency metadata before migration. The thermostat MCQ options are clean in source.
- Published renderer uses data-j277-q2-published; shared published styling currently targets data-h446-q2-published. Prior J277 stylesheet patch (commit 86fd27bd66760e0ca49008714a6cb650220610d9) did not fix the teacher's local display. The old stylesheet version identifier is still requested; caching is a hypothesis, not a verified cause. Investigate actual cascade/asset loading and avoid accumulating patches.
- ERL execution mechanism located in the existing J277 renderer; integration into Do Now not yet verified.
- H446 prior reported reference baseline: 307/307 structured answers and 539/539 visualisation stages; these are prior reported results, not tests rerun for this plan.
- Next action: resolve the pilot using approved infrastructure; verify actual rendering and local links, obtain teacher approval, then batch audit/migration.

## Session handover rule
Start each session by reading this plan and the last recorded checkpoint. End each batch by recording scope, files/commit, actual validations, outstanding issues and next action. Do not expand scope or change standards without explicit agreement.

## Checkpoint — pilot cache diagnostic and source audit, 13 December 2026
- Verified legacy bank inventory: 164 lessons, 656 questions, 656 unique question IDs; 164 MCQ and 492 constructed-response records. This is an inventory, not a completed curriculum audit.
- Published banks currently contain 164 Q1 records, one Q2 lesson, and one reviewed Q3/Q4 lesson. Lesson 129's published Q2 uses L127 (CPU Performance and Embedded Systems, verified title) rather than legacy L020. Question and options match; do not silently reconcile other mappings.
- Lesson 129 Q4 published function task depends on L056 (selection) and L069 (functions/return values); both teaching objectives were checked. Existing model returns 4, 7, 7 for ages 15, 16, 17. It is a code-writing task, not a supplied-code trace; do not reveal the solution on the LHS.
- The approved ERL execution mechanism currently uses data-nl-execution and New Learning-specific navigation. Shared Do Now supports ERL code blocks and a general worked stepper, but no dedicated ERL execution-frame block. Reusing the actual ERL execution mechanism in Do Now requires a coordinated shared integration, not a new renderer; no such edits made.
- Diagnostic only: refreshed the J277 loader stylesheet URL (98d5209199fc9e57a6d725f9630ff658a9305c18) and Lesson 129 script URL (1908ad6b393c18113c9fc346d25e4189a0e3a517) to ensure the previously committed scoped CSS correction can be fetched. Both references re-read and verified. No new CSS, no shared H446 assets, no question data changed. Cache was not proven to be the cause; if still broken, inspect computed styles/loaded assets and coordinate a shared selector fix rather than add more patches.
- Local teacher check: http://localhost:8000/lessons/j277/lesson-129/index.html#do-now (pull latest first). Confirm MCQ options, review and classroom fit. Browser rendering and full regression suite not run in this session; pilot remains unapproved. Next: confirm diagnostic and coordinate reuse of the shared ERL execution interface; no wider migration yet.

## Checkpoint — Q4 wording and main-program calls
- Teacher requested shorter, easier-to-read prompts, separate scenario rules and test data, reading age target 12 while preserving specification terminology and challenge. Apply this in the audit, not as a blanket rewrite.
- Updated only the Lesson 129 Q4 published data in commit 88b307fcf90a65af35a213397980dfdda5098eca: concise scenario, explicit function signature, three calls below `// Main program` using assignments to distinguish returned values from screen output. Expected results remain 4, 7, 7. Source re-read and verified; no renderer or CSS changes.
- Teacher requires the actual existing J277 ERL syntax colours and line-by-line stepper on the RHS: keep whole model code fixed, highlight main call, enter function, show parameter, evaluate condition, return, assign to main variable, repeat for all three calls. Use existing navigation and show values as they become available. Do not substitute a static code block or generic calculation stepper for this requirement. The New Learning execution interface is phase-specific; coordinated reuse in Do Now remains outstanding, not implemented. Local screen fit and browser execution not yet verified.

## Checkpoint — Q4 execution frames prepared
- Teacher confirmed static answer is insufficient; stepper must be visible and interactive.
- Commit aa4474ec0e006a4a80c1debc25dd4bd7d55c6a97 adds 17 authored execution frames to the existing J277 Q4 record, using the established ERL frame shape (line, description, values). All referenced lines are nonblank and within the 12-line model; final assignments 4, 7, 7 verified. Frames and result re-read from GitHub. This is data preparation, not an interactive implementation or browser test.
- Actual code renderer and execution navigation remain phase-specific. Next action requires coordinated approval for a small shared integration to reuse the existing ERL code highlighter, execution frames and lesson-stepper navigation in Do Now, without duplicating renderer logic or changing H446 behaviour. No shared JS/CSS edited. Local preview remains static until integration. Pilot remains unapproved.

## Agreed architecture — specification-specific code stepper identifiers
Approved 13 December 2026.
- Use `j277-erl-stepper` for OCR ERL execution and reserve `h446-csharp-stepper` for C# execution. These are component/type identifiers, not a requirement for duplicate HTML IDs or duplicate phase renderers.
- Keep Do Now layout, MCQ presentation, structured-answer infrastructure, generic visualisations and navigation shared. Question banks and retrieval mapping remain specification-specific.
- Make the existing J277 syntax highlighter, active-line presentation and execution-frame logic reusable across lesson phases; connect to the existing lesson-stepper navigation contract. Do not implement an independent code engine or copy the renderer for each phase. First integration is Do Now; protect existing New Learning, I Do and We Do behaviour.
- Use explicit opt-in for J277 ERL records. Existing H446 records must render unchanged; the reserved H446 identifier is not authorisation to migrate H446 or change its existing C# implementation.
- Lesson 129 Q4 is the pilot: 17 execution frames already authored, fixed RHS model code, three calls under Main program, progressive parameter and variable values, final assignments 4, 7, 7. Test forward/back/reset, syntax colours, answer navigation and projector fit before wider rollout.
- Architectural approval recorded; implementation and browser/regression verification still outstanding. Coordinate any necessary shared module edits with parallel H446 work and avoid unrelated changes.

## Checkpoint — reusable J277 ERL stepper implemented
- Shared New Learning module: extracted the existing execution-frame attachment unchanged into an exported helper; original phase still calls it (382efcd49ea281f210c79d26b2c43d3acab59fc8). No H446 question data, navigation, Do Now renderer or CSS changed.
- J277 adapter (6fadef9a89b8ec10c51c10cb09feb69ef789b611) uses that helper, the existing J277 coloured code-panel renderer and the existing lesson-stepper navigation contract. It enhances only a successfully rendered published answer explicitly opted into `j277-erl-stepper`. It reads the same published bank, not a second question source.
- J277 CSS reuses the existing ERL palette, with a scoped execution-state layout (0edbab532d64d7e00c404c0fbf694d05985554a4); loader wiring (89af92f9cfc42d6f560e6ddec3c0b924f058382e); Q4 explicit opt-in (ebdf792573d4508f934c95c2ce381bba630b2ca3); lesson 129 loader cache version (eac3afea1209f2f0e5c97a8fec36fc3f0a0275aa).
- Verified committed JS parses (three files). Using a DOM test double and actual committed panel/highlighter, helper and adapter code: all 17 frames forward, 16 reverse transitions, boundary checks, reset, syntax token classes and final assignments 4, 7, 7 passed. Verified scoped palette selector present. These are component checks, not real-browser or full H446 regression tests.
- Local check: http://localhost:8000/lessons/j277/lesson-129/index.html#do-now — pull latest, refresh, reveal Q4 and use existing bottom arrows. Verify line highlighting, colour, progressive state, back/reset, final transition and screen fit. Pilot remains unapproved until teacher visual check. Wider rollout and full H446 regression verification not yet performed. No migration of other phases/lessons authorised.

## Checkpoint — explicit print and terminal output
- Approved principle: return updates the returned value, assignment updates the variable, and print alone updates screen output. For a program that prints, use an optional separate terminal, not a variable named output on the display. Do not invent print statements for supplied-code trace questions.
- Lesson 129 Q4 model now appends print(price1), print(price2), print(price3), with 20 execution frames. Existing prompt, dependencies and expected returned values unchanged (f4a898da96ca92ef4ce2f30ef530fb667da0f6aa).
- J277 adapter uses existing frame state to update the optional terminal (3ea245c0593b4eb8f9cae2ac2fe0092fda1f4bc7). Scoped J277 terminal styling (b02bc7e7993bed9270efdff23c24c9a6940b3b4c), refreshed loader references (2da419b56d5d561d82c3396ee44a7a354f60af69, 73798880b7ccff7927fcbcf1566307da9484fa1e). No shared H446 files edited in this batch.
- Committed component tested with DOM test double: 20/20 forward frames, 19/19 reverse transitions, bounds/reset and no-output optional component passed. Terminal is blank for first 17 frames, then 4, then 4/7, then 4/7/7 on separate lines. Actual classroom browser fit still requires teacher check; no wider rollout yet.

## Checkpoint — approved ERL execution review layout
- Standard retrieval/worked answers remain in the existing question-LHS/answer-RHS layout. Explicit `j277-erl-stepper` reviews instead keep the original question across the top and use a 60:40 code/trace split underneath, with the execution explanation below. Code is fixed, numbered and syntax-coloured; trace table has Line and variable headings, with terminal below when required. Other ratios may be considered for exceptional programs after visual validation; not implemented as metadata yet.
- Trace rows populate on known variable changes in actual execution order, reserving row space to keep layout fixed. Synthetic returned-value state, terminal output and scope exits are not variable assignments. Pilot trace rows: 1 age=15; 10 price1=4; 1 age=16; 11 price2=7; 1 age=17; 12 price3=7. No duplicate values in unchanged columns. Longer or repeated-same-value assignment cases require separate audit before wider rollout.
- J277 adapter commit e56ab7a7bda6b0103d4beae92ba9b2efec1b70bf; scoped CSS 35930ba01369460e1d49b66c3caa02ce844257ec; asset URL refresh 85d59b69f5fb7ad3031098a3ca7216f745269bdb and 4013c3c0945397669bffca021c2d0606a0a2b90f. No question data or shared H446 assets changed.
- Actual committed component tested with DOM test double: 20/20 forward frames and 19/19 reverse transitions, six expected trace rows revealed at correct frames, terminal sequence, bounds/reset, optional terminal and explanation placement passed. JS parse passed. Real browser and classroom fit not tested here; local teacher approval still required. Local link: http://localhost:8000/lessons/j277/lesson-129/index.html#do-now. No wider rollout yet.

## Checkpoint — trace table Output column
- Teacher requested Output as the last trace table column while retaining the terminal below. For opted-in ERL programs with output state, record newly printed values on their execution lines, not cumulative terminal contents; variable-only rows leave Output blank. Programs without output omit both column and terminal.
- J277 adapter commit 8c9ebc115a46d1ed01fbd2a8120f0a7cefe4c716; asset version refresh fe17336b15701cfa04df4d1cd6ed0edac81b9f46 and f05bffe0055a18b974b840277085ee9301c94f31. No shared H446 files or question data changed.
- Committed component tested with DOM test double: 20/20 forward frames, 19/19 reverse transitions, nine expected trace rows (six variable rows and output at lines 14, 15, 16), reset, optional output and terminal progression passed. Actual browser fit remains for teacher review.

## Checkpoint — compact full-width ERL prompt
- Approved standard: minimise question-header height without reducing fonts. Keep question reference, concise scenario/rules, command and test data visible; use two lines where content permits, allow normal wrapping for longer questions. Hide redundant ANSWER · EXPLAIN heading on opted-in ERL reviews only. Keep 60:40 code/trace layout and terminal.
- Lesson 129 prompt shortened to two authored lines (c5910efd4e4f644b82ee2e4daf141698d79a4653). Function signature, pricing rules, pounds and test ages preserved. Worked answer and frames unchanged.
- Existing J277 scoped CSS tightened (ee0b60c4aca2f1cbaddee255ffd547cfd10df76b); font sizes unchanged; stylesheet and pilot loader references refreshed (718980fb1ddb90ae10f229d7f721444c937cdba4, f7277f111e662a4bb03a830b6100d2f7c2d4a7f7).
- Re-read committed prompt, 20 frames/final output, label selector and version references; loader syntax parse passed. No H446 files changed. Actual vertical space saving and browser fit still require teacher check. Local link: http://localhost:8000/lessons/j277/lesson-129/index.html#do-now.

## Checkpoint — pilot approved and structural audit opened
- Teacher accepted the compact Lesson 129 ERL presentation and requested the next stage. Treat that as teacher approval of the pilot presentation, not a claim that a full browser or H446 regression suite has run.
- Inventory `data/do-now/j277-audit-inventory.json` committed at 9e458192b3755de8c07d5efb9625ad357b7cc3c3, re-read and verified. 164 lessons, 656 records, 656 unique IDs, four questions per lesson; required legacy question/answer/explanation fields and all published Q1 record shapes checked; legacy MCQ four distinct options and answer-letter/text consistency checked. This is structural validation, not full content approval.
- 18 review flags: Q2 L002–005 immediate prior lesson (early-course exceptions to consider); Q4 L002 combined L001 / KS3 reference; Q2 L011 primary storage wording; 12 Q1 assessment/review dependencies. Flags are candidates, not confirmed errors.
- Next batch: review Q2 dependency and wording against actual taught content, retain good questions, preserve KS3/assessment exceptions, use existing MCQ presentation, and publish in groups once the source audit passes. Q3/Q4 classify and review by answer/visualisation type, not blanket ERL conversion. No new renderer, no shared H446 edits and no live lesson content changes in this audit checkpoint. Full curriculum/specification validation and regression checks still outstanding.

## Checkpoint — Q2 content audit, batch 1
- Reviewed the legacy Q2 bank and inspected relevant teaching sources for the first batch, with specification checks against Cambridge OCR J277 v3.1 (May 2026): https://www.ocr.org.uk/Images/558027-specification-gcse-computer-science-j277.pdf. This is not a completed curriculum audit of all 164 Q2s.
- Published Q2 bank now contains 66 reviewed records (L129 pilot, 51 retained records including one spec metadata refinement, 14 revised records), leaving 98 pending. Commit 17728133c57658a2a4c6406779a6a84c2e707584. All 66 re-read and checked for four distinct options, correct-index bounds, explanation and earlier source reference. No shared renderer changes; only L129 currently enabled in live lessons, other records staged.
- Corrections include L025/L067 replacing unsupported embedded-system retrieval mapped to L020 with taught variable/data-type retrieval; L011/L049 distinguish RAM from primary storage; L034 remove UDP distractor; L038/L141 use the taught effect of DoS instead of CIA terminology; L081 use basic file operation; L086 use compression utility; L095/L121/L126 remove XOR distractor; L112 use start-up instructions; L139 use taught data interception distractor.
- Inventory updated at ae158a5a51b444c715427d5fde5f5bad28f73002. Hold L056/L090 structure-diagram dependency until teaching evidence found, plus early Q2 spacing, KS3 and remaining wording/source flags. Continue with remaining 98; coordinate rollout gate and classroom regression checks after bank review. No live lesson content, shared JS or CSS changes in this batch.

## Checkpoint — Q2 content audit, batch 2
- Inspected remaining 98 Q2 records, earlier source lessons and OCR J277 specification v3.1 (May 2026), including sections 1.3.2, 2.1.2 and 2.2.2–3. Do not confuse required specification content with evidence that a topic has already been taught.
- Staged another 82 records: 73 retained, 9 revised (including dependency corrections). Total staged 148/164: 124 retained, 23 revised, 1 approved pilot. Commit 19680776ba54453e031731a8b0e425dfcf12287c. Re-read and validated all 148 for four unique options, valid correct index, explanation and earlier source reference. No renderer/JS/CSS changes; only L129 currently enabled.
- Revisions: L029 overflow distractors; L032 optical fibre wording/spec mapping; L040 passwords; L058/L120 pseudocode mapped to L049; L069 retesting purpose; L128 three-input combinations mapped to L090; L137 brute-force explanation; L153 remove non-ERL array literal while retaining indexed retrieval.
- Hold 16 records for explicit source/sequence decisions, not wholesale replacement: L001–005 early-course/KS3 and immediate-prior dependencies; L014/L036 decimal storage calculations; L033 compressed IPv6 notation; L041/L083 physical security; L056/L090 structure diagrams; L073 Bluetooth; L089/L094/L150 DIV/exponentiation. These are evidence gaps in inspected sources, not proof of absent teaching or specification drift. IPv6, Bluetooth and structure diagrams are required J277 content. Audit inventory records specific reasons (4d1bcaf08ded935d0210305a3738622a32f6282d).
- Next: resolve these 16 against teaching resources and approved early-course exceptions, then enable the bank in a coordinated J277-only batch and check classroom presentation. Q1/Q3/Q4 audit and full regression remain outstanding.
