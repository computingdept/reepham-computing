# H446 I Do review register

Updated: 28 November 2026. Scope: H446 I Do only. This is the ongoing record for the current review, not a claim that all H446 lessons have been audited or visually approved.

## Architecture (locked)
- GitHub main is the source of truth.
- Presentation: `assets/h446-lesson/i-do.css`; behaviour: `assets/h446-lesson/i-do.js`.
- Existing `lesson-classroom.css` imports I Do CSS; existing `lesson.js` imports I Do JS. Update the I Do asset versions in these shared loaders, not in individual lesson markup.
- The four converted lessons previously carried redundant pilot links. Those are removed; their outer shared-loader URLs were bumped once for this migration. Older browser caches may still require a hard refresh. Future conversions use the existing shared loaders; do not add lesson-specific I Do CSS/JS imports.
- Code-model opt-in: `.ido-example.h446-code-model`. Do not automatically convert specialist diagrams, trace tables, timed assessments or NEA.
- 35/65 for code-led modelling; 50/50 balanced; diagram-led layout based on the actual teaching need. Persistent code stays at top; compact explanation below; consistent size across reveals. DotNetFiddle light colours, numbered actual code, numbered-circle prose plans. For addressed LMC use `data-addressed-code="true"` and authored address identifiers, not a second gutter. One displayed row per instruction.
- Keep the original question and teaching goal; replace generic process graphics only where actual code/data/trace models teach the concept better.
- Individual lesson markup holds question, worked data, explanations, step order and highlight selections. Do not duplicate layout CSS/JS. Preserve all other phases and J277. Exclude NEA 161–180.

## Current review register

| Lesson | Correction / review finding | Status | Evidence |
| --- | --- | --- | --- |
| 123 | SQL vs C# actual order records; C# inheritance/override/polymorphism model, persistent editor and plan | Implemented; source checks; final visual check pending | b7bf783, f1b0585, d49f904 |
| 124 | DoublePlusOne(4) actual C# trace, parameter/local/return/output | Implemented; source checks; visual check pending | 1840b61 |
| 125 | LMC six-step accumulator/mailbox/output trace; addressed listing and current instruction highlight; remove doubled spacing | Implemented; source checks; visual recheck pending | 1840b61, 38afae3, 531213b |
| 126 | Immediate/direct/indirect memory lookup and result table | Implemented; source checks; visual check pending | 1840b61 |
| 127 | Lossless/lossy: generic process diagram and placeholder explanations | Reviewed; correction pending | Source inspection |
| 128 | RLE: generic process diagram and placeholder explanations | Reviewed; correction pending | Source inspection |
| 129 | Dictionary compression: generic process diagram and placeholder explanations | Reviewed; correction pending | Source inspection |
| 130 | Symmetric encryption: generic process diagram and placeholder explanations | Reviewed; correction pending | Source inspection |
| 131 | Asymmetric encryption: generic process diagram and placeholder explanations | Reviewed; correction pending | Source inspection |

All other lessons: not assessed in this register unless explicitly added later. Prior separate audits and changes are not automatically counted as approval for this review.

## Verification and continuation

Representative visual checks: 123 (both examples), 124 (short C#), 125 (LMC and trace), 126 (raw memory instructions). Confirm line breaks, screen fit, reveal behaviour, code position, and no overlapping text at classroom viewport. Source checks alone do not establish visual approval.

Next batch: 127–131, H446 I Do only. Update the register in the same commit as each completed batch, record retained examples and unresolved issues, and distinguish source-checked from visually verified. No parallel redesign of other phases.

