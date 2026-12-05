# Repository guidance for automated changes

## Mandatory lesson audit record (J277 and H446)

**Specification-first content gate:** before editing any lesson, identify the exact applicable OCR specification clause(s), inspect the current objectives, vocabulary, teaching and practice against them, and check relevant official OCR question/mark-scheme evidence for depth and expected terminology. Record specification references and evidence in the audit log. Correct routine inaccuracies, unnecessary named terminology and missing specification coverage before presentation work. Do not confuse technically valid enrichment with required examination content; retain supporting explanations when they help students earn marks. Authentic OCR questions/mark schemes remain protected; RHS-authored adaptations can receive scoped corrections without changing their original source attribution or intended marks. Use contextual application where the specification requires uses or evaluation. Only then apply shared presentation contracts. No incidental CSS/JS changes.

Before starting or resuming a lesson quality audit, read [docs/lesson-quality-audit.md](docs/lesson-quality-audit.md) and confirm the active course, batch, stage, baseline and outstanding fixes. Record review evidence, explicit approval decisions, scoped changes and verification at each checkpoint in that version-controlled log. Approved stages remain locked; log out-of-scope issues rather than fixing them. The log supplements, and does not override, the phase contracts and checks below.

## Mandatory learning platform architecture — all lesson changes

These standing instructions apply to H446, J277 and other numbered Learning Hub lessons. They apply to every automated coding session, including short requests such as "change lesson 45 to recursion". A content request does not authorise a redesign, framework migration or changes to shared presentation or behaviour. The teacher's current explicit scope and approved phase contracts take precedence; stop and flag a conflict rather than silently changing an established design.

### 1. Separate content, phase presentation and platform behaviour

- **Platform layer:** shared CSS/JavaScript owns navigation, classroom routines, branding, accessibility, common typography, responsive behaviour and shared lesson lifecycle.
- **Phase layer:** shared phase CSS/JavaScript owns each phase's layout, screen grouping, reveals, feedback and interactions. Use existing shared modules and markup contracts; the target is one maintained implementation per phase, reused across applicable courses. Do not introduce a new phase module or consolidate legacy modules as part of a content edit.
- **Lesson layer:** individual lessons supply subject content (questions, answers, examples, code, diagrams, objectives, vocabulary, skill references and agreed content metadata). They must not introduce presentation or behaviour overrides.
- Do not add, copy, expand or migrate lesson-local CSS, inline scripts, layout overrides, embedded event handlers or duplicate shared UI markup without explicit approval. SVG drawing attributes and code examples are content, not permission for local page styling or executable page scripts. Existing legacy exceptions are not templates for new work; do not remove unrelated existing exceptions during a content edit.
- Reuse the established phase HTML and existing approved SVGs/skills where suitable; do not clone an entire legacy lesson as a shortcut. Preserve asset loading and shared selectors/attributes. Read the actual consuming CSS/JS, not just a visually similar lesson.

### 2. Mandatory preflight — before any edit

1. Read this file and any applicable course/phase guidance. Inspect the target lesson, a current known-good example of the relevant phase, and the shared code that actually renders it.
2. Identify the scope: content-only, one approved phase, or an explicitly authorised shared architecture change. For content changes, freeze other phases and the shared CSS/JS; when repurposing an entire lesson, retain its established phase contracts. No incidental redesign, bulk rollout, unrelated audit or change to another course/NEA/Cloudflare.
3. Identify the authoritative content sources and downstream dependencies. Check which content is generated or overridden at runtime, and which authored HTML is only a fallback. Inspect both the displayed question and its answer reveal.
4. For a topic change, check the preceding and following taught lessons, curriculum grouping, Do Now references (including downstream retrieval of the changed topic), exam question mappings/banks, objectives, vocabulary, We Do skill mapping, Catch-Up and print resources. Modify only entries actually affected. Preserve unrelated records and approvals.
5. If the requested content cannot be represented by an existing shared component, stop at that boundary and explain the specific limitation. Obtain approval for a shared component change before implementing it.

### 3. Phase contracts to preserve

| Phase | Required approach |
| --- | --- |
| Do Now | Four retrieval questions for normal lessons: Q1 previous taught lesson true/false, Q2 earlier-learning MCQ, Q3 earlier retrieval, Q4 challenge. Match references to actual teaching. Keep question/answer screens separate. Use the established shared Do Now rendering and banks. |
| Objectives | Reuse shared objectives/vocabulary layout and term-definition reveal; do not create a bespoke panel. |
| New Learning | Use shared teaching/reference layout and reveal hooks; diagrams and examples are content. Keep a concise, meaningful fixed reference on the left and the current explanation with its matching visual on the right. Use code formatting for actual programming or appropriate instruction syntax, not ordinary explanations or conceptual comparisons. |
| I Do | Retain the original task/reference, EXAMPLE where present and shared stepped model/reveal behaviour. |
| We Do | Reuse the shared guided practice and Skills Hub mapping/launch components; use existing appropriate skills, allowing one skill to support multiple lessons. **Mandatory audit check (J277 and H446):** after guided practice, the final We Do stage must launch a relevant existing Skills Hub activity wherever one is appropriate. Inspect the actual target and supported topic/focus/difficulty parameters; check that the task practises the taught skill, and preserve or correct the mapping using the central component. Independent Skills Hub / lab practice belongs at the end of We Do, before You Do. Avoid duplicate student launch links; do not invent or force a lab where none is suitable. Record the checked target or reason for non-applicability in the batch audit. |
| You Do | Never place independent Skills Hub / lab practice or student lab launch links here. Retain Code First where the course/lesson requires it, separate independent questions from compact model answers, and use the existing shared screen-fit/grouping policy. Where adaptive grouping is enabled, let the controller choose 1–4 fitting questions; do not impose local group sizes, restyle cards or add bespoke navigation. Respect protected specialist/assessment routes and the applicable J277 mapping workflow below. |
| Vocabulary | Use the shared definition-first retrieval/reveal structure. |
| Exit Ticket | Use the established shared three-statement true/false question, answer and confidence stages where applicable; use existing approved legacy/specialist formats only where required. No custom exit controller or extra reveal sequence. |

**Shared H446 You Do question/answer structure:** separate essential given information from the task using existing shared question-context markup. Put each authored subpart on its own line, and repeat the full question on the answer screen. Mirror subpart labels in the model answer and use the existing `rhs-credited-points`, `rhs-credited-text` and `rhs-credited-mark` structure for explicitly credited points; marks must sum to the question total. For trace, draw and pathfinding questions show the necessary intermediate working or visual result. Keep level-based mark schemes intact. No lesson-specific styling, guessed mark allocations or premature answers; use the existing shared renderer and verify the question sheet and answer slides fit.

**Shared I Do / We Do screen-fit (J277 and H446):** approved standard two-panel classroom layouts use central panel-space measurement and adaptive diagram sizing. Preserve text, tables, code, navigation and reveal stages; retain diagram enlargement. Do not add lesson-specific sizing overrides to solve overflow: flag unresolved content for review, preserving accessible scrolling. Assessment, NEA and non-standard specialist layouts are excluded by the shared controller. Preview the previous layout with `?teaching-fit=0` if investigating a regression.

For H446, inspect `assets/h446-lesson/lesson.js`, `lesson-base.css` and `lesson-classroom.css` in that directory, plus the relevant phase assets. Current shared You Do assets include `assets/h446-y13/h446-you-do.css` and `assets/h446-y13/h446-you-do.js`; the current We Do skill stylesheet is `assets/j277/we-do-skills.css`. The actual loaded implementation is authoritative: these names describe the existing repository, not a request to reorganise files. Older README examples describing manual 3/2/1 grouping must not be used to override the current approved adaptive You Do implementation.

### Approved delivery-readiness batch workflow (5 December 2026)

Teacher-approved whole-lesson batches of at most five lessons may apply the established 063–065 standards across the existing eight phases. Preserve Do Now and approved material; retain shared CSS/JS and lesson titles; use context-first progressive diagrams when useful; ensure fixed prompts and delayed worked answers in distinct I Do/We Do/You Do contexts; align core vocabulary with specification terminology; provide self-contained answers and one mark per genuine credited point (avoid inflated totals); and, where the existing controller supports it, add an unmarked ten-minute final You Do note-taking stage using the shared four-prompt Define, Demonstrate, Explain, Remember template. Use the existing three-statement Exit Ticket. Record each batch and exceptions in the audit log, check scope and content, supply local links and stop for teacher review. Source checks are not classroom visual approval. Do not treat this as permission for blanket changes to other lessons or shared architecture.

### 3a. Mandatory I Do → We Do scenario progression (J277 and H446)

Applies to every normal taught lesson in Years 10–13, including programming and theory. The purpose is transfer of learning, not copying the worked example.

- I Do: teacher models a complete worked example (scenario A).
- We Do: teacher and students apply the same knowledge and method to a meaningfully different scenario (scenario B), with guided steps and progressively reduced scaffolding. Do not reuse the I Do question, context, data, code and answer as the guided task; changing only a name or number is normally insufficient. For abstract skills without a natural real-world context, use a materially different problem instance or input structure that requires independent application.
- You Do: independent application to a distinct task or scenario C. Preserve approved Code First, exam-bank mappings and specialist assessment contracts; flag conflicts rather than rewriting approved independent practice without separate authorisation.
- Keep the same learning objective and method; do not introduce untaught knowledge or unnecessary difficulty. Ensure each scenario's prompt, code, diagram, data, reveal and expected answer agree. Retain the established OCR ERL/code formatting and shared phase presentation.
- Mandatory preflight and review: compare the actual rendered I Do and We Do scenarios (including runtime overrides, staged visuals and answer reveals). Flag exact duplication, superficial variation, inconsistent diagrams/data, premature answer exposure or inappropriate progression.
- Existing lessons: audit separately across J277 Years 10/11 and H446 Years 12/13. Record lesson ID, topic, I Do scenario, We Do scenario, status (pass / superficial variation / duplicate / mismatch / specialist or not applicable / needs review), evidence and proposed correction. Check semantics manually; a text similarity check is only a screening aid. Preserve approved examples and specialist routes unless a correction is explicitly in scope.
- Scope for this audit is content quality only: no CSS/JS, shared renderer, SVG styling or other phase changes. Log findings and any separately authorised corrections in GitHub; do not claim an unreviewed lesson passes.

### 3b. Programming execution demonstrations (J277 and H446)

When explicitly demonstrating execution, start at the main program or actual entry point, not at the first displayed subprogram declaration. Keep the complete source stationary and highlight one executed line at a time in genuine control-flow order, including calls, parameter binding, returns to the caller, and repeated loop lines. A function's return may bypass its closing declaration; do not highlight it as a separate executed statement simply because it is the next source line.

Update local variables, returned values, caller assignments and screen output at the appropriate execution step. Do not expose final values before they are produced. Preserve syntax colouring, line numbers and the established left/right layout. Use the existing bottom Next/Back controls to navigate the execution frames before changing teaching slides; no separate lesson-local controls.

The opt-in J277 New Learning execution contract is already piloted in Lesson 129 (authored nlCodeVisual.execution frames and named data-nl-exec-value fields; shared assets/h446-lesson/new-learning.js controller). Reuse it where supported; H446 uses C# and must respect its actual entry point and shared renderer. This is a rule for appropriate execution demonstrations, not permission for an automatic bulk retrofit or shared architecture changes.

### 3c. Code construction reference panels (J277 and H446)

For I Do and We Do code construction from scratch, keep the question fixed on the LHS (with a concise context visual only when helpful). Construct the program progressively in the RHS editor; do not duplicate a starter listing on the LHS merely as decoration. Preserve meaningful starter code for debugging, tracing existing code or genuine completion tasks. Use the established 35:65 fixed-code layout where supported, language-appropriate syntax colouring, line numbers and the normal bottom reveal navigation. Guided practice should start with a clear prompt and reveal answers only after students attempt them. Show actual screen output using the consistent monitor design at the appropriate final reveal. Lesson 129 pilots the optional J277 showStarter:false and initialPrompt content fields; do not bulk remove existing starter code or alter H446 renderers without a separate approved scope.

### 3d. Vocabulary sequencing (J277 and H446)

- Objectives introduces the new technical terms students need in New Learning, including terms used in code explanations, diagrams, labels and execution frames. Give short, accurate definitions in a prerequisite-aware order using the existing shared Objectives vocabulary component and reveal behaviour.
- New Learning explains and demonstrates the terms in context before students are expected to apply them. Do not assume unfamiliar terminology merely because it appears in a code listing or diagram; make the meaning explicit when first used. Keep prerequisite concepts ahead of dependent ones wherever practical.
- I Do and We Do model and guide accurate application; You Do checks independent application. Key Vocabulary retrieves the same core terms introduced in Objectives, using the existing definition-first retrieval flow, rather than introducing new technical terms at the end.
- Check the authored vocabulary and the actual rendered teaching sequence together. Keep the term list concise, use shared content sources where supported (J277 lesson.v feeds both phases), and preserve existing layouts, reveal navigation and approved phase contracts. This rule is not permission for a bulk retrofit.

### 3e. Code First difficulty and paired mini-whiteboard tasks (J277)

Code First is an achievable bridge from We Do to independent exam practice, not an unmodelled synoptic challenge. Use the taught method with a distinct scenario and a small, purposeful progression (e.g. predict, then complete). Avoid adding untaught data structures, parameter patterns or unrelated complexity. The Lesson 129 opt-in paired_tasks pilot shows two short tasks side by side when readable on a projector, then repeats both original prompts/code with the respective answers below on the next screen. Narrow screens stack the pair. Preserve single-task presentation by default, exam bank mappings, assessment routes and the other seven phases. No bulk rollout without classroom review.

### 4. Single source of truth for content

For H446 Do Now, inspect these existing sources and the corresponding runtime loaders before editing a question:

- `data/do-now/q1-published/h446.json` — previous-lesson true/false.
- `data/do-now/q2-published/h446.json` — earlier-learning MCQ, four options, correct index and source lesson.
- `data/do-now/h446-q34-sources.json` — Q3/Q4 taught-source references and any reviewed replacement prompts/answers.

Do not add a second list of MCQ options or other generated controls to the lesson HTML. Follow the known-good authored fallback markup contract; the shared renderer must produce exactly one set of choices. Keep authored fallback text, answer reveal, central bank and taught-source reference consistent, including after runtime replacement. For other courses inspect their own equivalent sources rather than assuming H446 paths apply.

When a lesson is repurposed, synchronise the applicable hub titles/specification mapping, relevant exam/skill metadata, Catch-Up page/configuration and affected downstream retrieval references. Do not leave an old print/catch-up link presented as current; if a replacement has not been generated, mark the outdated resource superseded in the catalogue while preserving its historical file. Check approvals and do not publish draft questions as approved.

### 5. Required checks before commit and publication

- Review the diff against the agreed scope. A content-only change must not modify shared CSS/JS, add local styling/behaviour or touch unrelated lessons, except specifically identified dependent content records.
- Verify the eight phases, shared asset references, valid HTML/JSON, matching prompts and answers, correct marks, retrieval sources, all skill/diagram links and curriculum/Catch-Up consistency. Confirm no duplicate generated controls or authored fallbacks, and no premature answer exposure.
- Verify actual browser rendering at classroom-projector and narrow/mobile widths for each affected phase, including forward/back navigation, reveal states, readable diagrams/code and no avoidable scrolling. A source check is not a browser test. If rendering is unavailable, explicitly say so and do not claim visual approval or a fully verified rollout.
- Keep content edits small and reversible. Report exactly what changed, which shared components were left untouched, the GitHub commit, checks actually run and remaining limitations. Do not claim deployment or successful visual testing solely from a commit.
- If any of these checks reveal a conflict, fix the affected content or request approval for a separate shared-phase change; never patch global styling to hide a defect confined to one lesson.

This guidance is mandatory for new and edited lessons. Existing legacy code is migrated phase by phase only under a separately agreed scope.

## J277 You Do — mandatory preflight

**Before modifying any J277 You Do UI, question content, answer text, diagram, loader, CSS, or JavaScript:**

1. Read `docs/j277-youdo-mapping-workflow.md`.
2. Read the applicable records in `data/exam-questions/j277-youdo-lesson-map.json`.
3. Fetch the referenced `rhs_question_id` rows from `data/exam-questions/j277-rhs-practice-drafts.csv` and inspect any matching existing SVGs.
4. Respect the mapping's status and `published_bank_override_enabled` flag. Do **not** publish proposed questions as approved.
5. Preserve the classroom contract: Code First → **repeat the Code First question and starter code with its answer below** → **four exam questions together on one screen** → **answer 1, answer 2, answer 3 and answer 4 on separate full screens**.
6. Change only You Do. Protect all other seven phases, H446 and Cloudflare. Verify real browser rendering before claiming success.

No unrecorded question choices or implicit SVG reuse. If the mapping is incomplete, update the mapping as a proposal and leave the live lesson content untouched until the relevant approvals.

## Approved SVG artwork workflow (27 November 2026)

- Improve SVGs by category: retain, refine or replace, review in teacher-approved batches of up to five lessons, commit, then provide local links for spot checks. Request individual approval only for materially new design problems. Do not reopen lesson phases, create dashboards or perform unrelated audits. Reuse identical approved artwork when the teaching purpose matches.
- Flowcharts: Start at top, End at bottom aligned with Start, correct OCR symbols, orthogonal connectors, clear arrowheads, Yes/No labels with clear space, consistent variables, no crossings through symbols, independent output exit paths and a clean merge before End. No decorative frame or redundant title/footer.
- For each programming flowchart, author matching code alongside the artwork (J277 OCR ERL; H446 C# or appropriate syllabus language). Never infer code from SVG at runtime. In New Learning only, an approved SVG/code pair toggles on click or keyboard activation in the same reference area. Clicking again restores the artwork. No extra buttons, links or pop-ups. Non-opted-in artwork retains normal zoom. Do not reveal code early in I Do, We Do or You Do.
- Use the shared New Learning behaviour and stylesheet, not lesson-local scripts/styles. J277 authored visual records may supply approvedFlowchartSvg and flowchartCode; the shared renderer emits the opt-in figure. Pilot: Lesson 056 step 3. Pilot accepted by the teacher; continue approved artwork batches without separate phase changes. Continue the SVG review, not a phase redesign.

## Mandatory educational SVG quality standard (4 December 2026)

Applies to existing and new educational SVG artwork across J277 and H446, in every teaching phase, as each separately scoped review reaches it. The test is whether the visual clarifies the taught concept or process more effectively than text alone. Do not require an icon, animation or new SVG where the existing representation is already effective.

- Theory: use recognisable, concept-specific context, relationships and meaningful visual cues; no decorative icon quotas or text panels masquerading as explanatory diagrams.
- Programming: code is primary. Preserve exact taught language and scenario (J277 OCR ERL; H446 C# unless an existing syllabus-appropriate example explicitly uses another notation). Visualise actual execution, per-object/variable state, references, control flow and output where these clarify the code. For an existing execution demonstration, keep code stationary, highlight the genuine current executed line from the entry point and synchronize state/output with the step, using the existing shared behaviour and section 3b. A static concept diagram can remain static if effective; no automatic animations, code rewriting, invented state changes or premature answers. If the existing shared contract cannot support a proposed execution visual, record a separate dependency for approval; do not modify shared behaviour or add local scripts in the SVG pass.
- Algorithms: emphasise correct decisions, data movement and intermediate states; use existing reveal mechanisms when useful. Technical diagrams (trees, circuits, graphs, tables, flowcharts) prioritise standard notation and accuracy over added icons. Preserve assessment question meaning, protected routes, answer timing and exam mappings.
- Classify each inspected occurrence: retain (effective, no change), refine (same teaching, clearer visual), replace (inadequate existing representation), add (missing visual with a specific pedagogical purpose), or no SVG required. Phase-not-found and specialist routes are investigation/manual-review items, not missing artwork by default.
- Apply through the existing audit, one course/year/half-term/phase and at most five lessons per batch, with an exact baseline and occurrence identifiers. Inspect authored and runtime content. Commit routine in-scope SVG refinements directly to main only in teacher-agreed batches, then supply local links and record verification pending. Materially new designs, new SVG additions, changed execution behaviour, altered teaching content and shared architecture require separate explicit approval. No unrelated edits, bulk substitutions, automatic approval, or reopening locked artwork. Log and defer layout, fitting, content and behaviour dependencies to the appropriate gate. The standard has course-wide applicability but does not enlarge the current active edit scope.
