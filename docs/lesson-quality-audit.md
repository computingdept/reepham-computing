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

Propose changes with evidence before implementation. Record explicit teacher decisions (accept, reject, revise or defer); silence is not approval. Mark a stage L only after the accepted result is verified. Record approval date, baseline and implementation commit, evidence and any limitations. Approval applies only to the named lesson/stage. Reopen a locked stage only with explicit permission and a recorded reason. If a dependent stage needs checking, log that dependency without silently broadening the scope.

Before any commit, inspect the diff and test affected behavior; a source check is not a browser test. Do not claim browser verification or deployment without evidence. For approved shared CSS/JS changes, verify representative J277 and H446 lessons and check affected locks. Preserve existing specialist and assessment routes.

## Active scope

No batch selected. Stage D (SVG accuracy) is the first active review stage at the teacher's request (2026-12-04). Inspect existing artwork locally before proposing fixes; defer all other gates and freeze teaching content and shared CSS/JS. No individual lesson approvals inferred.

## Lesson status register

Add one row for each confirmed lesson in the active batch. Record individual stage statuses; do not mark a course or batch as approved based on a sample.

| Course / lesson / phase or preview | Baseline commit | A | B | C | D | E | F | Evidence / next action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| J277 — batch not selected | — | NS | NS | NS | NS | NS | NS | Select scope |
| H446 — batch not selected | — | NS | NS | NS | NS | NS | NS | Select scope |

## Outstanding review items

These are reported review targets, not verified defects in every lesson.

| Scope | Stage | Finding / review target | Status | Evidence / next action |
| --- | --- | --- | --- | --- |
| J277 / H446 | B | Repeated or superficially varied I Do and We Do examples; ensure independent You Do transfer | Open | Identify specific affected lesson IDs and compare actual rendered tasks |
| J277 / H446 | B | Context or difficulty jumps | Open | Check progression against taught method |
| J277 / H446 | C/F | Previously standardised You Do typography | Verification required | Check actual wrapping and classroom readability |
| J277 / H446 | D/E/F | SVG, spacing and fitting concerns | Not started | Log exact lesson, phase and defect for the relevant pass |

For each new issue record course, lesson ID, phase, gate, exact defect, proposed fix, evidence, status and related commit when available.

## Decision and change history

| Date | Course / lesson | Stage | Decision / change | Baseline / implementation commit and evidence |
| --- | --- | --- | --- | --- |
| 2026-12-04 | J277 / H446 | Setup | Establish audit register and separate gates; no individual lesson approvals | Documentation only |
| 2026-12-04 | J277 / H446 | D | Teacher selects SVG review as first audit; batch not yet selected | Read-only local review; no lesson changes |
| 2026-12-04 | J277 / H446 | D | Original local visual review tool recovered; half-term filter added using curriculum hub programme mappings | Local HTML supplied for installation; no lesson changes or SVG approvals; syntax and mapping checks passed, local browser not yet verified |
| 2026-12-04 | J277 / H446 | D | Corrected disabled half-term filter with verified curriculum-range fallback | JavaScript syntax and all four year-group range checks passed; local browser verification pending; no lesson changes |
| 2026-12-04 | J277 / H446 | D | Teacher approves adding missing-SVG proposal, no-SVG-required and investigate decisions, visual-status filtering and refine/replace choices to the local review tool. H446 036 is a specialist guided mind-map route, not eight missing phases. | Updated local HTML supplied; JavaScript syntax passed; browser test blocked by environment; teacher local verification pending. Existing lesson content and artwork untouched. Proposals require approval before implementation. |

Update this log at each review checkpoint, including rejected or deferred proposals and verification limitations. Link relevant commits or PRs. Do not rewrite the history of prior approvals. No lesson edits are authorized by logging a finding.
