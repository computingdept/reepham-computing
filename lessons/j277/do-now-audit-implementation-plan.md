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
