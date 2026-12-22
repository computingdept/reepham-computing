# Assessment presentation — approved reference

22 December 2026: teacher confirmed H446 Lesson 116, Question 3 is brilliant and agreed to freeze the presentation and progress the assessment work. Approval is visual for this real-lesson pilot, not blanket authorisation of other response content or all mark allocations.

Reference: [PR 222](https://github.com/computingdept/reepham-computing/pull/222), [successful browser run 51126576816](https://github.com/computingdept/reepham-computing/actions/runs/51126576816). Existing 20 reveal stages and 12 original-layout cases passed. Preview remains opt-in at `/lessons/h446/lesson-116/index.html?assessment-variants=1#you-do`, Question 3.

## Frozen requirements

- Fixed question on LHS (40% desktop), RHS (60%) progressive reveal; unchanged classroom navigation, clicker, floating annotations and independent answer-pane scrolling.
- Model answer terminology; no actual student submissions, no fabricated student provenance.
- Correct model; alternative correct approach, misconception and missing evidence only when pedagogically justified. Reuse existing marking guidance verbatim. Do not convert PEE or AO labels into automatic marks.
- No change to canonical question, answer, marking records, normal lesson delivery, shared CSS/JS, unrelated imports or other streams for this sign-off.

## Initial bank inventory (read-only)

| Course | Existing question records | Non-empty model answers | Configured banded examples | Starred question numbers |
|---|---:|---:|---:|---:|
| J277 | 225 | 225 | 4 | 4 |
| H446 | 410 | 410 | 30 | 29 |
| Total | 635 | 635 | 34 | 33 |

The additional configured H446 item is RHS-H446-050; retain as configured pending review. Counts describe the adapted RHS banks, not all original lesson questions. Presence of text does not establish correctness, suitability or classroom approval. The 34 configured banded records are the first review queue, not a claim that the other 601 are all point-marked or need variants.

## Remaining acceptance gates

1. Real J277 lesson with PEE, mapped to RHS-J277-015 or another verified suitable existing question; teacher-only opt-in until acceptance.
2. Real H446 extended response with AO1/AO2/AO3, mapped to RHS-H446-014 or another verified suitable existing question; teacher-only opt-in until acceptance.
3. Audit suitability question-by-question, preserving canonical data and recording held or unsuitable questions. Do not manufacture four variants for every question.
4. Regression and teacher content sign-off before wider activation; no drift.

Imports work is separate and is not blocked by this review branch. No changes to imports are included.
