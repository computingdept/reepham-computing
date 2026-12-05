# J277 and H446 lesson quality and approval log

This is the authoritative version-controlled record for lesson quality audits. Follow [AGENTS.md](../AGENTS.md) and applicable course/phase guidance. This record does not supersede existing approved phase contracts or authorize changes to lesson content.

## Review gates

One course, one batch (default maximum five lessons), one stage at a time. Capture the baseline commit and exact lesson paths before review. Keep all unrelated phases and shared CSS/JS frozen. Log out-of-scope issues rather than fixing them.

| Stage | Scope | Approval evidence |
| --- | --- | --- |
| A | Teaching content: syllabus alignment, accuracy, vocabulary, questions and answers | Full current relevant text, proposed exact changes and rationale |
| B | I Do, We Do, You Do progression: distinct tasks, same taught method, guided-to-independent transfer, appropriate challenge | Actual prompts, scaffolding, code/data, answers and runtime overrides compared side by side |
| C | Visual presentation: hierarchy, typography, icons and established phase contracts | Rendered classroom previews |
| D | SVG accuracy: labels, relationships, data, code and animation steps | Rendered diagram and checked meaning against approved content |
| E | Spacing: alignment, gaps, layout and screen utilization | Comparable screenshots at classroom viewport |
| F | Text fitting: clipping, overlap, wrapping, readability and reveal states | Rendered worst-case screens, including narrow viewport |

## Status and approvals

NS = not started; R = in review; F = fix required; P = pending approval; V = verification required; L = approved/locked; NA = not applicable (reason required).

Propose materially new designs, additions and changes outside the approved SVG contract with evidence before implementation. Routine SVG refinements may be committed directly to main in teacher-agreed batches under the 4 December workflow; mark V until local verification and explicit teacher approval. Record explicit teacher decisions (accept, reject, revise or defer); silence is not approval. Mark a stage L only after the accepted result is verified. Record approval date, baseline and implementation commit, evidence and any limitations. Approval applies only to the named lesson/stage. Reopen a locked stage only with explicit permission and a recorded reason. If a dependent stage needs checking, log that dependency without silently broadening the scope.

Before any commit, inspect the diff and test affected behavior; a source check is not a browser test. Do not claim browser verification or deployment without evidence. For approved shared CSS/JS changes, verify representative J277 and H446 lessons and check affected locks. Preserve existing specialist and assessment routes.

## Active scope

Stage D (SVG accuracy) is active: H446 Year 12 Autumn 2, New Learning only. Teacher's local report received; 30 flagged occurrences across 12 lessons. Pilot 038 New Learning occurrence 1 approved and locked after teacher visual acceptance. 039, 040, 041, 043 New Learning occurrence 1 approved and locked after teacher acceptance. 047 SVG approved and locked; 048–051 retained without edits. 052–056 inspected; 052/054 technical refinements accepted but contextual improvements requested. Teacher explicitly authorised paired text/SVG edits for these two New Learning sections; teacher accepted both, now locked. 053/055/056 retained. Size/placement flags for 052 and 054 are recorded for Stage E unless intrinsic to SVG. Current phase is strictly New Learning only. I Do and We Do remain queued, not active. Other gates, unrelated teaching content, code and shared CSS/JS remain frozen. 057–061 inspected; 061 contextual refinement approved and locked; 062–066 inspected; 062 five-stage reveal pilot approved and locked. 063–066 synchronised using the accepted pilot; 063 returned for code/diagram alignment, monochrome styling and intrinsic spacing refinement, revised and awaiting local review; 064–066 remain pending. Continue forward through 070, then one bounded contextual review of 036–056 before I Do; preserve locked artwork unless separately authorised to reopen. Minimal paired contextual text/SVG edits within New Learning only; no broad rewriting. Approval is limited to the recorded artwork.

## Course-wide educational SVG standard and rollout

The teacher agrees to apply the [mandatory educational SVG quality standard](../AGENTS.md#mandatory-educational-svg-quality-standard-4-december-2026) progressively across J277 and H446. This is not permission to redesign all SVGs. Retain effective artwork; only refine/replace/add when a specific learning benefit is identified. Code-first execution and state accuracy take priority in programming visuals. Inventory through the existing local review tool, by course, year, half-term and phase; inspect source and rendered context. Record occurrence, fingerprint, baseline, reason, decision, implementation commit and teacher verification. Missing phase/specialist routes and no-SVG-required are distinct. No total artwork count is yet verified. No additional course, phase or batch is active until the current checkpoint closes and the next batch is agreed.

## Autumn 2 bounded rollout — agreed 2026-12-04

| Order | Course / year | Lesson range | Phases, in order |
| --- | --- | --- | --- |
| 1 | H446 Year 12 | 036–070 | New Learning → I Do → We Do |
| 2 | H446 Year 13 | 216–250 | New Learning → I Do → We Do |
| 3 | J277 Year 10 | 019–036 | New Learning → I Do → We Do |
| 4 | J277 Year 11 | 114–131 | New Learning → I Do → We Do |

Ranges checked against `const programmes` in both curriculum hubs at baseline `c0da5e6ca7b91a9107651589cda88170bcb8325c`. 106 numbered lessons; 318 maximum phase slots before specialist exclusions. Actual SVG count not verified. Work one phase of one year at a time, batches up to five lessons, close the local review checkpoint before the next editing batch. Current active phase: Year 12 New Learning. All other phases, terms, teaching text, code, shared CSS/JS and locked artwork remain frozen. The agreed order does not constitute visual approval.

### Year 12 New Learning — next source-triage checkpoint

Read-only inspection while 039/040/041/043 await local acceptance. Baseline `c0da5e6ca7b91a9107651589cda88170bcb8325c`. These are source-level recommendations, not rendered approvals or completed phase reviews.

| Lesson | Source artwork | Recommendation |
| --- | --- | --- |
| 037 | Specialist guided A3 mind-map redirect | Manual review, not missing SVG |
| 042 | Inheritance diagram, Animal and Dog; hollow triangle towards base class | Retain provisionally: conventional notation explains inheritance; no decorative icons needed |
| 044 | LibraryBook class model and successful Borrow state transition | Retain provisionally: already maps attributes, methods and state to code |
| 045 | Factorial call/return values, in final explanation reveal | Retain provisionally: accurate call/return sequence; preserve reveal timing |
| 046 | CountDigits call/return values, in third explanation reveal | Retain provisionally: accurate recursive state and return values; preserve reveal timing |

036 was previously identified as the same specialist presentation route; review separately if needed. Local browser verification of the five source-triaged lessons remains outstanding; no lesson or artwork changes in this checkpoint. OOP batch now approved; resume routine edits within the current phase. No need to add icons merely to satisfy the standard.

### Year 12 New Learning — lessons 047–051

| Lesson | Decision | Evidence / status |
| --- | --- | --- |
| 047 | Refine | Added column indices, two layers of 3×4 cells and highlighted exact access values (12 and 9) within the existing SVG; code unchanged. L — teacher approved and locked. |
| 048 | Retain | Correct list insertion/removal state and indices. Source review only. |
| 049 | Retain | Correct stack push, pop, peek states. Source review only. |
| 050 | Retain | Correct queue enqueue, dequeue, peek states. Source review only. |
| 051 | Retain | Correct doubly linked-list reference changes. Source review only. |

Teacher asked for local review links only for changed artwork. Retain recommendations do not constitute teacher visual approval or a locked phase.

### Year 12 New Learning — lessons 052–056

| Lesson | Decision | Evidence / status |
| --- | --- | --- |
| 052 | Refine | Student ID register context added to heading, first explanation, insertion explanation and SVG. BST keys, comparisons and C# unchanged. L — teacher approved and locked. |
| 053 | Retain | Graph edges A–B, A–C, B–D match adjacency list. Source review only. |
| 054 | Refine | Supermarket stock context added to heading, explanations and fruit/key-value illustrations. Original C# and values unchanged; logical mapping, not physical buckets. L — teacher approved and locked. |
| 055 | Retain | Existing visual comparisons support choice of structure by operation. Source review only. |
| 056 | Retain | Existing 14 reveal frames show post-order and breadth-first traversal correctly. Source review only. |

### Year 12 New Learning — lessons 057–061

| Lesson | Decision | Evidence / status |
| --- | --- | --- |
| 057 | Retain | Existing library-loan scenario and queue state align with code. |
| 058 | Protected | Closed-book synoptic assessment; no teaching SVG required. |
| 059 | Retain | Overdue-book context and three staged table diagrams already support abstraction and SQL. |
| 060 | Retain | Existing ticket-fare context and ticket icons illustrate refinement. |
| 061 | Refine | Cinema booking context, inputs/receipt/validation/cache illustrations across five existing SVGs; C# unchanged. L — teacher approved and locked. |

Existing 061 local reveal controller maps three explanation stages to frame indices 0, 1 and 4; indices 2 and 3 are not separately displayed by that mapping. Preserve behaviour in contextual audit; log for later reveal/behaviour review rather than alter stage count, JS or other phases. Cache is optional conceptual extension, not implemented by the existing C# method.

Forward pass through 070, followed by one light-touch contextual review of 036–056 before I Do. Already locked artwork may only be reopened for a specific meaningful contextual gap, with an explicit recorded reason and teacher approval; retain effective visuals. No repeated revisits or expansion outside New Learning.

### Year 12 New Learning — lessons 062–066

| Lesson | Decision | Evidence / status |
| --- | --- | --- |
| 062 | Refine | Teacher requested stronger pedagogy: remove comments-only listing, enlarge primary diagram, use five cumulative SVG frames and matching explanations with prediction prompts. V — local review pending. |
| 063 | Retain | Existing grade decision diagrams preserve precise Boolean conditions and branching. |
| 064 | Retain | Existing file-read timelines accurately illustrate sequential and ideal overlapping tasks. |
| 065 | Refine | Train journey context, station-route cues and optimal £5 path highlighted in final SVG; original graph and weights retained. V — local review pending. |
| 066 | Refine | Existing library-return decomposition hierarchy retained and clarified through contextual explanation and book, validation, calculation and receipt cues. V — local review pending. |

062 is approved with five matched stages and frames. 063–065 now have five matched stages and frames, and 066 four, under the existing controller. 061 remains a separately deferred issue. No CSS/JS or reveal controller changes. Retain recommendations are source-level, not teacher visual approval.

### Year 12 New Learning — progressive reveal follow-up (062–066)

| Lesson | Decision | Status |
| --- | --- | --- |
| 062 | Five-stage contextual SVG as primary teaching resource | L — teacher accepted |
| 063 | Fixed LHS C# with highlighted relevant lines; matching RHS cumulative flowchart, decision diamonds and explanations | V — revised pilot pending local review |
| 064 | Five matched timeline stages; comments-only panel removed | V — local review pending |
| 065 | Five matched route-formulation stages; comments-only panel removed | V — local review pending |
| 066 | Four matched decomposition stages; genuine C# unchanged, displayed at calculation stage | V — local review pending |

No shared or local CSS/JS changes. Existing frame adapter retained; no new controls. Next 067–070 after teacher acceptance; then the bounded contextual revisit.

## Lesson status register

Add one row for each confirmed lesson in the active batch. Record individual stage statuses; do not mark a course or batch as approved based on a sample.

| Course / lesson / phase or preview | Baseline commit | A | B | C | D | E | F | Evidence / next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| J277 — batch not selected | — | NS | NS | NS | NS | NS | NS | Select scope |
| H446 038 — New Learning | `0ca79e2` | NS | NS | NS | L (occurrence 1 only) | NS | NS | Teacher visual acceptance; `741e641` |
| H446 039 — New Learning | `c9fc966` | NS | NS | NS | L (occurrence 1 only) | NS | NS | Teacher visual acceptance; `1d255be` |
| H446 040 — New Learning | `c9fc966` | NS | NS | NS | L (occurrence 1 only) | NS | NS | Teacher visual acceptance; `1d255be` |
| H446 041 — New Learning | `c9fc966` | NS | NS | NS | L (occurrence 1 only) | NS | NS | Teacher visual acceptance; `1d255be` |
| H446 043 — New Learning | `c9fc966` | NS | NS | NS | L (occurrence 1 only) | NS | NS | Teacher visual acceptance; `1d255be` |

## Outstanding review items

These are reported review targets, not verified defects in every lesson.

| Scope | Stage | Finding / review target | Status | Evidence / next action |
| --- | --- | --- | --- | --- |
| J277 / H446 | B | Repeated or superficially varied I Do and We Do examples; ensure independent You Do transfer | Open | Identify specific affected lesson IDs and compare actual rendered tasks |
| J277 / H446 | B | Context or difficulty jumps | Open | Check progression against taught method |
| J277 / H446 | C/F | Previously standardised You Do typography | Verification required | Check actual wrapping and classroom readability |
| J277 / H446 | D/E/F | SVG, spacing and fitting concerns | Not started | Log exact lesson, phase and defect for the relevant pass |

For each new issue record course, lesson ID, phase, gate, exact defect, proposed fix, evidence, status and related commit when available.

## H446 Year 12 Autumn 2 — New Learning flagged artwork (2026-12-04)

Source: teacher's local RHS Visual Review flagged artwork and proposed additions report, explicitly not approved for implementation. 30 occurrences across 12 lessons; all have “Reveal not identified”. Occurrence keys use the prefix `H446-12-{lesson}-new-learning-{occurrence}` and the hashes below. The local lesson URL uses `http://localhost:8000/lessons/h446/lesson-{lesson}/index.html#new-learning`. Baseline commit of the actual local inspection has not been supplied; capture it and reconcile hashes before proposing edits. No additions or existing artwork approvals inferred.

| Lesson | Occurrence number and hash | Teacher flag (verbatim) | Review status |
| --- | --- | --- | --- |
| [038 — OOP · Classes and Objects](../lessons/h446/lesson-038/index.html#new-learning) | `1: 95f3cadc` | Needs meaningful icons | D — L: teacher approved; locked |
| [039 — OOP · Attributes, Methods and State](../lessons/h446/lesson-039/index.html#new-learning) | `1: 6ccc2537` | Needs meaningful icons | D — L: teacher approved; locked |
| [040 — OOP · Constructors and Initialisation](../lessons/h446/lesson-040/index.html#new-learning) | `1: e21f9d6d` | Needs meaningful icons | D — L: teacher approved; locked |
| [041 — OOP · Encapsulation and Access](../lessons/h446/lesson-041/index.html#new-learning) | `1: f4ae40e3` | Needs meaningful icons | D — L: teacher approved; locked |
| [043 — OOP · Polymorphism and Overriding](../lessons/h446/lesson-043/index.html#new-learning) | `1: ed3e01d3` | Needs meaningful icons | D — L: teacher approved; locked |
| [052 — Binary Search Trees with Node Objects](../lessons/h446/lesson-052/index.html#new-learning) | `1: abb43f58` | Poor size / placement | D — L: contextual artwork approved; layout gate remains deferred |
| [054 — Hash Tables and Dictionary&lt;TKey,TValue&gt;](../lessons/h446/lesson-054/index.html#new-learning) | `1: 6f3c2683` | Poor size / placement | D — L: contextual artwork approved; layout gate remains deferred |
| [061 — Thinking Ahead: Inputs, Preconditions and Reuse](../lessons/h446/lesson-061/index.html#new-learning) | `1: 80eac649`; `2: 8fc3d8ba`; `3: 08b3f033`; `4: 5623485d`; `5: a052c46c` | Needs meaningful icons | D — L: teacher approved and locked |
| [062 — Thinking Procedurally: Ordered Subtasks](../lessons/h446/lesson-062/index.html#new-learning) | `1: ac1b2176`; `2: a6cb6aa7`; `3: 024611d2`; `4: f2af68aa`; `5: 40a7a7d8` | Needs meaningful icons | D — V: contextual refinement committed; local review pending |
| [065 — Computational Methods: Recognising Solvable Problems](../lessons/h446/lesson-065/index.html#new-learning) | `1: 7e7caa9c`; `2: abb6036a`; `3: ca4a889c`; `4: ff986bdb`; `5: a05db83e` | Needs meaningful icons | D — V: contextual refinement committed; local review pending |
| [066 — Problem Decomposition: Build a Useful Solution](../lessons/h446/lesson-066/index.html#new-learning) | `1: ce289e50`; `2: c38dc033`; `3: 4e59968b`; `4: f6f39dba` | Review requested — decomposition diagram | D — V: contextual refinement committed; local review pending |
| [068 — Backtracking: Choices, Dead Ends and Undo](../lessons/h446/lesson-068/index.html#new-learning) | `1: 5bda4ea9`; `2: c0036e28`; `3: a6787cd7`; `4: 832284ce` | Review requested — use a maze | D — pending proposal |

Batch queue: 1 — 038, 039, 040, 041, 043 (approved and locked); 2 — 052, 054 (size/placement, defer to E unless intrinsic to SVG); 3 — 061, 062, 065 (computational thinking); 4 — 066 (decomposition); 5 — 068 (maze). Batches 2–5 have not been activated. Use meaningful visual cues rather than decorative icons; if changes are purely stylistic, defer to C. Preserve existing teaching text, code, reveals and shared CSS/JS. Inspect actual artwork, reconcile occurrence/hash with the baseline and follow the approved direct-commit workflow for routine refinements; seek explicit approval before materially new artwork designs, additions or behaviour changes. OOP batch closed; next batch remains subject to scoped source checks.

## Decision and change history

| Date | Course / lesson | Stage | Decision / change | Baseline / implementation commit and evidence |
| --- | --- | --- | --- | --- |
| 2026-12-04 | J277 / H446 | Setup | Establish audit register and separate gates; no individual lesson approvals | Documentation only |
| 2026-12-04 | J277 / H446 | D | Teacher selects SVG review as first audit; batch not yet selected | Read-only local review; no lesson changes |
| 2026-12-04 | J277 / H446 | D | Original local visual review tool recovered; half-term filter added using curriculum hub programme mappings | Local HTML supplied for installation; no lesson changes or SVG approvals; syntax and mapping checks passed, local browser not yet verified |
| 2026-12-04 | J277 / H446 | D | Corrected disabled half-term filter with verified curriculum-range fallback | JavaScript syntax and all four year-group range checks passed; local browser verification pending; no lesson changes |
| 2026-12-04 | J277 / H446 | D | Teacher approves adding missing-SVG proposal, no-SVG-required and investigate decisions, visual-status filtering and refine/replace choices to the local review tool. H446 036 is a specialist guided mind-map route, not eight missing phases. | Updated local HTML supplied; JavaScript syntax passed; browser test blocked by environment; teacher local verification pending. Existing lesson content and artwork untouched. Proposals require approval before implementation. |
| 2026-12-04 | H446 Year 12 Autumn 2 | D | Local teacher report received: 30 flagged artwork occurrences in 12 New Learning lessons; proposals pending, size/placement triaged separately | Teacher report with occurrence IDs and hashes above; no implementation or lesson approvals |
| 2026-12-04 | H446 038 · New Learning · occurrence 1 | D | Teacher agrees to review pilot; isolated original/proposed comparison for semantic class blueprint and distinct Student instances; pending artwork approval | Baseline `0ca79e2f699f07d321456e62376bbec693e2db7b`; preview commit `086ef75983057b414e0b86370e51f1a13000f6bc`; [comparison](../review/svg/h446-038-new-learning-proposal.html); local rendering not yet verified; live lesson unchanged |

| 2026-12-04 | H446 038 · New Learning · occurrence 1 | D | Teacher requests direct commits rather than individual proposal pages; 038 SVG refined on main, awaiting local review (V), not locked | `741e641260ae5ee3bce087fd1c5d9abeec308714`; source comparison confirms only target SVG changed; local browser review outstanding |
| 2026-12-04 | H446 038 · New Learning · occurrence 1 | D | Teacher confirms revised image looks good in local preview; flagged artwork approved and locked | Implementation `741e641260ae5ee3bce087fd1c5d9abeec308714`; source-only SVG change verified previously; teacher visual acceptance recorded; other phases and gates not approved |
| 2026-12-04 | H446 039, 040, 041, 043 · New Learning · occurrence 1 each | D | Teacher agrees to next batch of routine semantic SVG refinements directly on main; all four committed, pending local review | Baseline `c9fc966f9b143ca50c0db515ff03a1b19087b9ff`; implementation `1d255bede60117aa07da6a627b04248829da46cd`; balanced SVG tags, identical original text labels and opening attributes, non-target source unchanged; local browser checks outstanding; 038 untouched |
| 2026-12-04 | J277 / H446 | D | Teacher agrees to course-wide educational SVG standard: theory meaning, programming code-first state/execution, algorithm processes and technical accuracy; progressive retain/refine/replace/add triage | Standard recorded in AGENTS.md; no lesson changes, no new batch activated, no pending visual approvals inferred; existing 038 lock retained |
| 2026-12-04 | J277 / H446 Autumn 2 | D | Teacher agrees rollout sequence Year 12 → Year 13 → Year 10 → Year 11; New Learning → I Do → We Do within each year; source triage of 037, 042, 044, 045, 046 | Curriculum ranges verified against hubs at `c0da5e6ca7b91a9107651589cda88170bcb8325c`; 036/037 specialist redirects; provisional retain recommendations for 042, 044, 045, 046; no lesson changes, no new approval inferred, visual verification outstanding |
| 2026-12-04 | H446 039, 040, 041, 043 · New Learning · occurrence 1 each | D | Teacher confirms all four updated SVGs good; approved and locked | `1d255bede60117aa07da6a627b04248829da46cd`; teacher acceptance recorded; approval limited to named artwork, not other phases or gates |
| 2026-12-04 | H446 047–051 · New Learning | D | Refined 047 to show the 2D and 3D indexed state already present in C#; retained 048–051 after source inspection | Baseline `75a73634ef493d7ef5e8df85c5b42558e3c1db9c`; 047 implementation `ada9729fc46e905ef23447072a1f6071dbac9117`; SVG-only diff verified; local rendering/approval pending for 047; retained artwork not visually verified or teacher locked |
| 2026-12-04 | H446 047 · New Learning | D | Teacher confirms revised 2D/3D array SVG looks good; artwork approved and locked | `ada9729fc46e905ef23447072a1f6071dbac9117`; teacher acceptance; other phases and gates unchanged |
| 2026-12-04 | H446 052–056 · New Learning | D | Refined intrinsic artwork readability for 052 and 054; retained 053, 055, 056 after source inspection | Baseline `cdc3776df8e9cd03756af42899947f35847c88aa`; implementation `752476506968c393fc081fd6ead2930ac0e8b674`; only two target SVGs changed, same viewBoxes; local verification and approval pending. Layout issues outside SVG deferred to Stage E. |
| 2026-12-04 | H446 052, 054 · New Learning | D + narrowly authorised contextual text | Teacher accepts technical artwork but requests relatable context; agrees paired contextual text/SVG refinement. 052 student ID register; 054 supermarket stock. | Baseline `8e942b077de93aa409887d3b8eb9e5511f6e44a9`; implementation `27ad6ae66fc3a37d38baa53554b64ec77f29240f`; both C# blocks byte-identical, only target New Learning sections changed, SVG tags balanced. Awaiting local visual approval. |
| 2026-12-04 | H446 052, 054 · New Learning | D + contextual pilot | Teacher confirms both contextualised diagrams look good and explicitly reaffirms New Learning-only scope | `27ad6ae66fc3a37d38baa53554b64ec77f29240f`; contextual artwork and accompanying limited text approved and locked; wider layout gate and all other phases remain untouched |
| 2026-12-04 | H446 057–061 · New Learning | D + contextual refinement | Teacher agrees forward pass through 070, then one bounded contextual revisit of 036–056 before I Do. Retained 057/059/060, protected assessment 058, refined 061 cinema booking context and all five SVGs. | Baseline `baf4e33b54831f2cc1dc0aabe0d2644218ca193c`; implementation `a0a60a92b05444f4f6ff70a52d354cca3457a2a6`; C# unchanged, target section only; 061 local approval pending. Existing 3-stage/5-frame mismatch logged, not altered. |
| 2026-12-04 | H446 061 · New Learning | D + contextual refinement | Teacher confirms cinema booking contextual improvement looks good; approved and locked | `a0a60a92b05444f4f6ff70a52d354cca3457a2a6`; existing reveal mismatch remains a separate deferred behaviour issue; other phases unchanged |
| 2026-12-04 | H446 062–066 · New Learning | D + contextual refinement | Refined 062 library borrowing, 065 cheapest train journey, 066 library return hierarchy; retained 063/064 technical diagrams. | Baseline `51af536d98ad51eacb8d70e63cbd7e2a58b4ea43`; implementation `458ddaf4caa6b1eeadeaa9e95c79c59f8d326657`, follow-up `520e9742fb8ac6e99957e30f54cd5ac820f4e895`; existing code and other phases preserved; local visual review pending. |
| 2026-12-04 | H446 062 · New Learning | D + explicitly authorised reveal pilot | Teacher requests progressive SVG as primary resource, no comments-only code panel; agrees five synchronised steps using existing phase navigation and CSS/JS. | Baseline `d398c1b59bd9b3d8608dc817479901590872f00c`; implementation `02970660fc8f77c278e0bdf5658b5881fc440c28`; five authored SVG frames and explanation stages, forward/reverse index mapping checked, only New Learning section changed. Existing legacy frame-sync adapter and all CSS/JS untouched. Local browser review pending; 065/066 approvals still pending. |
| 2026-12-04 | H446 062 · New Learning | D + reveal pilot | Teacher accepts five-stage progressive SVG pilot; approved and locked. | `02970660fc8f77c278e0bdf5658b5881fc440c28`; teacher visual acceptance recorded; other phases remain untouched. |
| 2026-12-04 | H446 063–066 · New Learning | D + progressive reveal | Following accepted 062 pilot, synchronised 063/064/065 to five stages each and 066 to four; removed comments-only panels for 064/065, preserved 063 C# and moved 066 C# unchanged to fee calculation stage. | Baseline `86b6457f870c104a9244372ede26aa91a27a9354`; implementation `c7331bc2540b164ca05685f736ad9ffe226b8b49`; stage/frame counts and scope checks passed; local browser review pending. Existing CSS, JS and adapters unchanged. |
| 2026-12-04 | H446 063 · New Learning | D + authorised code/diagram alignment | Teacher rejected competing code/diagram layout and approved fixed LHS C# with matching RHS progressive flowchart. Replaced decision rectangles with diamonds, aligned invalid-mark condition and highlighted corresponding source line in each explanation stage. | Baseline `dc4ad6255a0fcac1fb853e58caa07240297e0a3d`; implementation `d78ac5209b77e35a1b75433af98caa6d961538c3`; all five authored listings decode to exact original C#; five matched stage/frame pairs; existing navigation, legacy adapter and CSS/JS unchanged. Conceptual code walkthrough, not single-input execution trace. Local visual review pending. 064–066 remain pending. |
| 2026-12-04 | H446 063 · New Learning | D + monochrome flowchart refinement | Teacher rejects previous flowchart presentation and requests black and white. Redrew five frames using monochrome exam-style symbols, orthogonal connections, common exit merge and current-decision outline emphasis. | Baseline `d6dc102d5d2ff214b250fd1518ecd902a068bd8e`; implementation `0b3288cd3ccc93d6eab23439d1d5fc2cf5660f05`; all non-SVG content identical, valid SVG nesting and monochrome palette checked. Local visual approval pending. |
| 2026-12-04 | H446 063 · New Learning | D + intrinsic spacing refinement | Teacher requests clearer spacing in monochrome flowchart. Increased decision separation to 32–34 SVG units, adjusted diamond proportions, enlarged branch-label font sizes, kept consistent exact comparison notation. | Baseline `86d5752dd27c58da8a0bf9931b3f0ef19c5ac12e`; implementation `632d1b5645ed1ccae97d52a748388085e2180361`; five SVGs only, non-SVG content identical, nesting and decision gaps checked. Existing max-height may reduce rendered scale; projector readability and local visual approval pending. |
| 2026-12-05 | H446 063 · delivery-readiness exception, You Do Q1 and We Do class check | Targeted answer presentation | Teacher clarified that the tracing issue concerns You Do answers. Replaced Q1 list with a completed trace table, preserving all four original return-value marks. Applied previously agreed separation of C# condition and normal-weight explanation in Before we move on; labelled Mini whiteboards using existing phase tag. | Baseline `df92c7226ab57436c3d2d2534366869f266895f8`; implementation `cd731b90a5e2cb77eadc22870e13803c87bd1f1b`; exact source scope verified, no CSS/JS changes. Local rendering pending. I Do and main We Do trace redesign discussed but not implemented in this checkpoint. |
| 2026-12-05 | H446 063 · delivery-readiness exception, I Do, We Do, You Do Q1 | Genuine variable tracing | Teacher agreed that trace tables should record variable values in execution order, not a decision/test matrix; authorised coordinated examples. I Do assessment bonus (mark, bonus, grade, Output); We Do cinema ticket (age, student, price, Output) adds compound selection; You Do Q1 game score (score, level, Output) contains complete original task and source plus completed trace table and 4 explicit marks. | Baseline `78c55645e684d9032ef2e19538d35aa6ba51317f`; implementation `068772192c05dd7610a7c8a39ac4437a3f6de686`; expected outputs High, 7, 27; I Do central line highlighting, We Do existing frame adapter, and shared SVG zoom hooks reused; SVG nesting and source-scope checks passed. Q2/Q3 and the class check unchanged. Browser/reveal/zoom verification pending. |
| 2026-12-05 | H446 063 · Objectives and Key Vocabulary | Specification-aligned vocabulary | Teacher identified two outstanding terms. Replaced predicate with logical condition and short-circuit with Boolean operators, using identical definitions in both phases. | Implementation `af92fd6feb7781bf40aa5dee1924cf1979c36497`; verified zero remaining occurrences in lesson HTML and changes confined to overview/vocabulary; CSS/JS unchanged. Local verification pending. |
| 2026-12-05 | H446 063 · I Do | Shared code-row spacing pilot | Teacher approved compact code presentation after screenshot showed double-spaced rows. Existing high-specificity desktop wrapping rule preserved newline nodes between block code rows. Added opt-in shared CSS parent whitespace correction, removed three authored blank lines and remapped seven highlights to 1,2,3,4,5,7,9. | Baseline `b1d65aa975afe135aa40fee0cc2e901d94b42a2a`; implementation `063a9547d3201094345bf18f35bd3496a6e3fd71`; lesson I Do only, shared opt-in CSS and cache version, no JS changes. Other lessons do not opt in. Source checks passed; local visual verification pending. |
| 2026-12-05 | H446 063 · You Do | Screen-fit content refinement | Teacher requested Q3 on the previous question screen. Shortened Q1 prompt and removed two blank source lines, preserving executable statements, answers and marks. Existing adaptive screen-fit controller retains authority; no forced grouping. | Implementation `5a7fc4f10cde2b62b0a053295c369cfa5b003377`; CSS/JS unchanged. Actual three-question fit remains to be verified locally. |
| 2026-12-05 | H446 063 · You Do Q2/Q3 | Self-contained programming questions | Teacher approved genuine code-completion and debugging activities. Q2 youth club uses a complete selection skeleton with a condition gap, three boundary tests and six marks; Q3 displays original faulty selection code, asks for explanation, corrected code and output, six marks. Both answers retain the question source on LHS and provide explicit mark points on RHS; Q2 uses an expandable test table. | Implementation `74b0c9adc3a3f82d6a870b2eddb74edcd96863fd`; Q1, other phases, CSS/JS unchanged. Adaptive grouping remains active; additional source code may require more than one question screen. Local visual and zoom review pending. |
| 2026-12-05 | H446 063 · You Do and Notes | Mark-demand correction and independent consolidation | Teacher approved Q1/Q2/Q3 marks 4/4/3 and ten-minute note-taking after self-marking. Q2 uses two marks for the compound condition and two boundary tests; Q3 awards one explanation mark, one correction mark and one output mark. Subquestion marks are explicit and totals appear in headers. Added an unmarked Notes screen with own-word definitions, C# example, trace and boundary tests, self-check and unresolved question. | Implementation `47bd7e1bc4c57ee265a6fb12c83d0c9e502a339f`; shared navigation opt-in via authored Notes section, only 063 enabled; CSS unchanged; source checks passed, local forward/back navigation and screen-fit review pending. |
| 2026-12-05 | H446 063 · You Do | Notes placement correction | Teacher rejected a separate Notes tab: the ten-minute note-taking task must be the final unmarked stage inside You Do, after self-marking. Restored eight original tabs, kept the task outside the marked question deck, and implemented opt-in next/back navigation with direct preview hash. | Implementation `50c76bacf8f4d3048fa45e73761d7b531c814158`; marks and question/answer content unchanged; shared JS/CSS support opt-in only. Source checks passed; local visual and navigation review pending. |
| 2026-12-05 | H446 063 · You Do final notes stage | Minimal shared four-prompt template | Teacher approved replacing wordy instructions and duplicated checklist with Make it memorable, lesson title, four concise prompts (Define, Demonstrate, Explain, Remember), recognisable monochrome icons and own-words reminder. Shared CSS owns layout, icon artwork, typography and responsive stacking; existing notes navigation retained. | Implementation `6b69f7e3fd7a8a46b78236e6f92003b012c1cd91`; only 063 opts in; other phases/questions/marks/JS unchanged. Local projector and mobile visual review pending; no wider rollout authorised. |
| 2026-12-05 | H446 063 → 064 · You Do final notes stage | Teacher visual approval and next pilot | Teacher said the four-prompt notes design looked good and requested lesson 064. Record 063 notes appearance approved; extend only the notes template to 064 Thinking Concurrently with four topic-specific prompts. | Implementation `e984fa4dbcc2adc1f85b7842ea59edd945339f5e`; exact shared template, existing CSS/JS reused with cache versions, no changes to other phases or question/answer content. 064 browser fit and navigation review pending. |
| 2026-12-05 | H446 064 · delivery readiness | Apply agreed 063 standards | Teacher requested all applicable decisions and queried parallelism. OCR H446 2.1.5(a,b) and June 2023 H446/02 examiner report p26 support teaching concurrent processing versus parallel processing; prefer those terms, explain time slicing and qualified benefits (less CPU idle time). Rebuilt six matched New Learning frames, distinct progressive I Do photo resize and We Do video publishing/dependency examples, retained class skill, corrected You Do to 2+4+4 marks with contextual trade-offs rather than advanced race-condition implementation, matched objectives/vocabulary and three-statement exit. Notes layout preserved; terminology updated. | Implementation `4829cf7585b6f02da5f24bb6f2d16a8ee6c4d8a0`; Do Now, other lessons, CSS/JS unchanged. Source scope, reveal counts and calculations checked. Local visual fit and navigation review pending. No wider rollout. |
| 2026-12-05 | H446 064 · Objectives | Wrapped vocabulary brush | Teacher approved central correction: existing yellow brush must follow individual rendered lines of a wrapped term, not the enclosing heading rectangle. Keep typography and vocabulary unchanged. Shared focus-mode heading retains h2 semantics, with an inline span and box-decoration-break:clone applying the original brush to each line. | Implementation `fa3d41e18c58df3f08c6c216af24297fb9901f45`; shared Objectives CSS/initialisation and cache references only, no lesson content or other phase changes. Local visual check pending. |
| 2026-12-05 | H446 064 → 065 · delivery readiness | Continue approved standards | Teacher approved 064 wrapped vocabulary brush appearance and requested 065. Applied 063/064 decisions to 065, OCR 2.2.2(a,b): clear problem recognition and solvable-problem features, five monochrome train-route frames, distinct progressive USB-drive selection and lunch-queue ordering I Do/We Do scenarios, three independent questions (3+4+3 marks), four concise notes prompts and three-statement exit. | Implementation `40f2b930399c00620274d86ff01734b84270535c`; Do Now, skill link, shared CSS/JS and unrelated lessons unchanged; cache references updated to approved shared assets. Source checks passed; local visual fit/reveal/navigation review pending. |
| 2026-12-05 | H446 066–070 · delivery readiness | First approved whole-lesson batch | Teacher approved 065 appearance and five-lesson delivery-readiness batches. Scope 066–070 only: preserve Do Now, phase architecture, titles and skills; align with OCR 2.2.2(c,d,f), use real contexts and monochrome staged visuals; distinct I Do/We Do/You Do, explicit proportionate marks (066 10, 067 9, 068 9, 069 10, 070 9), final four-prompt 10-minute notes, matched vocabulary and three-statement exit. | Batch implementation `edae217ace0c988e39cb1cbd70fb15a0e68462bb`; source checks verified five lesson diffs, frame counts, mark totals and preserved skill links/Do Now. Follow-up strengthens 068 search tree and 069 mean/median progression and privacy context. No shared CSS/JS edits or other lessons. Actual projector/mobile and navigation verification pending. |
| 2026-12-05 | H446 068 · batch review correction | Maze-led backtracking and terminology | Teacher approved maze as primary New Learning context, replacing compulsory pruning vocabulary with dead end, a worked search tree and a fourth short independent maze question. Five cumulative maze frames follow choice, dead end, backtrack and success. Retained I Do weight problem with final search tree and distinct We Do practice-time problem; Q3 now applies backtracking to a number grid; Q4 uses a different maze for two marks. Notes and Exit aligned. | Implementation `4ad2ceb9473ff42d80051cb7b05ac2b4112c104d`; marks 3+3+3+2; 11-minute independent questions and 10-minute notes. Existing adaptive grouping treats visual Q4 as its own screen. Do Now, We Do, CSS/JS and all other lessons unchanged. Source checks passed, local visual/navigation review pending. |
| 2026-12-05 | H446 068 · I Do step 4 | Search tree clarity | Teacher found the total-only nodes confusing. Show selected bags and running weights, label take/skip decisions, number the two failed outcomes and successful outcome, shorten the text to the actual backtrack action. Keep the two failed branches so the tree accurately represents the search order. | Implementation `38d605a14bd0ec911530a8238cbcb309a9000e1c`; final I Do step only, all earlier steps, other phases, shared assets and lessons unchanged. Source verification passed; teacher visual check pending. |
| 2026-12-05 | H446 068 · I Do step 4 | Search tree connectors and return path | Teacher screenshot showed broken connectors where opaque label backgrounds covered lines. Replaced with continuous orthogonal connectors, labels positioned clear of lines, selected weights in nodes, numbered outcomes and dashed return arrow from the exhausted left subtree to the 1 kg decision. Shortened explanation. | Implementation `3701320573d0b9868796f59bbde4d0b9f48dd5bc`; final I Do step only, prior steps and all other phases/lessons/shared assets unchanged. Scope check passed; classroom visual confirmation pending. |

### Lesson 063 delivery-readiness decisions (5 December 2026)

The teacher wished to stay with Lesson 063 until ready for delivery. On 5 December the teacher approved its redesigned notes screen and requested Lesson 064 as the next pilot. After completing 064 revisions and receiving approval of its wrapped vocabulary brush, the active scope moved to 065 delivery-readiness review. Following teacher approval of 065, active scope is one whole-lesson batch 066–070; stop for review before another batch. The wider Autumn 2 review is not otherwise authorised. No blanket rollout or reopening of 063 is authorised. Prior agreed design decisions: use relatable context, stationary C# and matching progressive diagrams where appropriate; black-and-white conventional flowcharts with clear spacing; use specification vocabulary (logical condition rather than predicate; do not require short-circuit evaluation; Predict as a teaching prompt). I Do and We Do tracing: fixed source on LHS and progressive RHS trace table, matching line highlight; distinct guided scenario with small increase in difficulty. You Do answers: completed trace table for tracing tasks, preserve original marks and clearly distinguish unevaluated conditions. Class-check model answers: separate actual code from plain explanatory prose, reuse the existing phase formatter and reveal, keep prompt stationary, use established response routine. These are recorded decisions, not a blanket rollout. Vocabulary correction implemented (logical condition and Boolean operators in both phases); the coordinated I Do, main We Do and You Do Q1 variable-trace examples have been implemented, but classroom visual verification remains pending. Trace-table principle: use actual variable names and Output/return where applicable, record assignments in execution order, leave unchanged cells blank, and do not add rows for conditions that change no values. Distinguish trace tables from decision and test tables. Proposed general J277/H446 model-answer standard following teacher query: retain the exact full question and necessary source/context/diagrams/data on the LHS, complete answer and explicit marks on the RHS, no reliance on previous screens. Applied to 063 Q1–Q3; programming questions must contain sufficient original source and context, code answers must be formatted as code, boundary tests use test tables rather than trace tables, and allocated marks must match the task. No wider rollout authorised.

Process visual rule (062 accepted; apply in scoped New Learning batches where appropriate): use a contextual SVG as primary teaching resource for procedural/theory concepts, with one cumulative frame per explanation stage, prediction before reveal and standard phase navigation. Do not present comments-only pseudocode as executable code. Preserve genuine programming examples, CSS/JS and all other phases. Do not generalise legacy adapter migration as part of this content pilot.

Contextual pilot rule: establish why the concept is useful, then connect the existing code/mechanism to that same relatable context. Pair minimal heading/explanation edits with the SVG when explicitly authorised; preserve code and all other phases. No blanket text rewrite or broader gate change.

Update this log at each review checkpoint, including rejected or deferred proposals and verification limitations. Link relevant commits or PRs. Do not rewrite the history of prior approvals. No lesson edits are authorized by logging a finding.
