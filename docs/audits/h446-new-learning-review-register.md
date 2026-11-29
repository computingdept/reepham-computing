# H446 New Learning review register

29 November 2026. Audit only. Scope: H446 Years 12 and 13, excluding 161–180 and J277. Actual numbered folders checked: 300 eligible. Source baseline: c8d412df435a4fb44a982eeabfa55717c6580474. Completed source audits: 1/300. Browser and independent OCR specification verification outstanding; no visual approval implied.

## Architecture and review gate

Read the existing H446 I Do review register and shared new-learning.css, new-learning.js, and their lesson-classroom.css/lesson.js loaders. Retain central navigation, persistent reference, staged explanation, approved flowchart/code opt-in and duplicate count suppression. Shared CSS uses .9fr/1.1fr desktop grid, hidden overflow and a later 24–30px paragraph rule; test short projector heights before changing anything. Existing animation/visual data inventory not yet verified; do not propose a competing renderer. Keep New Learning for concepts and I Do for application; avoid revealing identical practice answers. No implementation authorised.

## Completed source reviews

### 001 — Data types & unsigned binary
- Source: c8d412df435a4fb44a982eeabfa55717c6580474, lessons/h446/lesson-001/index.html. Read objectives and full New Learning, I Do, We Do, You Do; compared Do Now context.
- Retain: persistent quick reference (five data types, eight unsigned weights, range); four short stages with accessible purpose-based explanation and correct arithmetic. Prior knowledge anchored in familiar identifiers and Do Now. Objectives and independent conversions broadly align. No actual program or animation needed; arithmetic is appropriate.
- High priority, lesson content: stage 1 gives string justification for "0042", identical to We Do example 1 and You Do station identifier. Stage 2 gives 00101101 = 45, identical to I Do and We Do skill check; stage 3 gives 74 = 01001010, identical to We Do example 2. Stage 4 also supplies the range and nine-bit answer reused in We Do example 4. Repetition can support recall, but exact reuse undermines evidence of independent application. Keep rule/reference, use distinct illustrative values in New Learning, preserving later phases. Range rule itself should remain explicit.
- Medium priority, potential central pattern: align weights and bits in a reusable place-value grid if existing components do not already provide one; current separate weight line and bit string require mental alignment. Do not add a new SVG merely for decoration. Check other number lessons first.
- Screen fit: short stages likely manageable, but fixed-height reference with hidden overflow and large shared paragraph typography is a source risk at short viewport heights; browser/projector test pending. No actual clipping claimed.
- Specification: lesson footer 1.4.1 and linked OCR June 2017 question provide local alignment evidence; official specification and paper not independently checked. No enrichment concern identified from source.
- Consequences: change only New Learning examples after approval; preserve objective, arithmetic method and subsequent tasks. Central grid, if justified, requires cross-course regression testing.
- Status: source audit complete; visual/spec verification pending.

## Recurring candidates (not yet established)
Exact answer reuse across phases; reusable binary place-value representation; fixed-height projector fit. Confirm across further lessons before central changes.

## Next batch
002–010, in ascending order. 299 eligible source audits remain. No other files changed by this audit.
