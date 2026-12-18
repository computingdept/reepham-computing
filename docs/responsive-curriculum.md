# Responsive Curriculum — strategic design and presentation log

18 December 2026 · Working discussion · Not implementation approval

## Strategic purpose

A teacher-led, AI-supported process for **managing and continuously improving a curriculum**, not simply generating lessons. AI generation is one capability. The Responsive Curriculum is the strategic ambition; Curriculum Manager is a provisional name for a possible tool.

**Standardise the infrastructure, not the teaching.** Preserve subject ownership, professional judgement, effective existing provision and choice of delivery format. Common access and useful relationships between resources matter more than uniform lesson design.

## Why import before generate?

Established departments may have years of investment in schemes of learning, PowerPoints, worksheets, assessment and third-party platforms. Requiring them to abandon these creates an unnecessary barrier. A department with effective independent provision is not inherently a problem; fragmentation becomes an issue when it limits pupil access, curriculum continuity or creates duplicated work.

Proposed cycle: **Import → Structure → Evaluate → Improve → Deliver → Reflect → Repeat**.

- Start with a scheme of learning and existing resource links/files; preserve originals and access restrictions.
- Extract/map lesson sequence, objectives, essential knowledge, vocabulary, explanations, examples, practice and answers to shared data structures where evidence exists.
- Record source provenance (e.g. file and slide), coverage, confidence and review status. Distinguish extracted content from generated suggestions; missing information stays missing until reviewed.
- Review and approve structured content with the subject team. Coverage is not quality.
- Address the team's chosen gap rather than imposing every possible output. Generate missing resources only as useful and subject to review.
- Keep original PowerPoints usable. Generated presentations or web lessons can be optional outputs. Updating arbitrary original PPTX files with fidelity to animations, equations, embedded media, diagrams and speaker notes is a separate, unresolved problem.
- Where shared content changes, refresh direct dependencies deterministically and flag semantic dependencies (questions, explanations, model answers) for review. Never silently change live assessments.

## Department onboarding: graduated, voluntary and benefit-led

| Level | Engagement | Potential value |
| --- | --- | --- |
| 0 Register | Provide or link scheme of learning | Curriculum map |
| 1 Connect | Link existing lessons and resources | Access and continuity without replacing teaching |
| 2 Structure | Extract and review existing content | Searchable curriculum, coverage and gap analysis |
| 3 Enhance | Choose a specific need and approve additional resources | Catch Up, revision, retrieval, cover or accessible resources |
| 4 Respond | Maintain shared content and review dependent resources | Continuous improvement |

Different departments can remain at different levels. Maths is an illustrative example of a potentially well-established department, not an assertion about its actual needs or systems. Ask what problem they want solved; e.g. curriculum-aligned catch-up after absence. If they already have effective provision, connect it rather than duplicate it. Do not measure adoption by abandonment of PowerPoint.

## Presentation storyline (January discussion, proposed)

1. Existing curriculum islands: separate approaches can be strong; show the specific opportunities for connection without criticising departments.
2. Common infrastructure with subject autonomy: connect the curriculum, not necessarily the classroom delivery.
3. Low-friction onboarding: register/link/import an existing unit; preserve originals.
4. Curriculum coverage dashboard: show extracted, partial, missing, and review-required content; presence is not quality.
5. Choose one improvement need; generate/reuse a useful resource such as catch-up for absent pupils.
6. Show one teacher-approved change and its impact on linked resources; distinguish automatic refresh from review required.
7. Position the technology as an enabler of curriculum leadership, inclusion and workload reduction, not a mandate to switch platforms. Ask for permission to evaluate, not approval for rollout.

Illustrative screens, counts and outputs must be labelled as such. Demonstrate only what is tested. No claims of proven workload savings or educational outcomes until evaluated.

## Christmas pilot — provisional, for further discussion

Original Bronze/Silver/Gold proposal focused on one lesson, then AI generation, then four lessons. Revised import-first framing is a candidate, not a frozen specification.

- Bronze: one existing non-Computing lesson with a small scheme/context; preserve original presentation; map evidenced content into isolated structured records; show one useful connected resource and one controlled edit/dependency update.
- Silver (time permitting): import a four-lesson unit, show gaps, generate a missing resource or content component and teacher-review it.
- Gold (stretch): demonstrate incremental improvements and controlled cascading updates across the unit, potentially with multiple output formats. One-click generation from scratch remains an optional capability, not the headline.

Use existing central question model and presentation contracts where suitable. Do not change live J277/H446, migrate production data, alter renderer defaults, introduce a new subject-specific schema, or start AI backend work on the basis of this note.

## Open questions for further discussion

- What is the minimum useful onboarding offer for a department already satisfied with its own provision?
- Should departments link originals, upload copies, or choose both? How are versions, permissions, copyright and source ownership maintained?
- Where should teachers author improvements: existing PowerPoint/Word files, shared curriculum records, or both? How can re-import identify changes without overwriting teacher-approved improvements? Avoid dual authoritative sources.
- Which data fields are genuinely common to all subjects, and which are optional or subject-specific? Do not force Computing's phase sequence on practical or other subject pedagogy.
- Which resource should the first pilot improve, and what existing subject materials and specialist review are available?
- How can onboarding effort, review workload, accessibility, curriculum alignment and pupil benefit be evaluated against the current approach? Agree success criteria, capacity and costs before wider trial.
- Which existing systems should be linked rather than recreated? How will access and restricted assessment material be protected?
- What can be demonstrated reliably in January, and what is explicitly future vision?

## Related architecture evidence

- [Central question model and migration audit](../data/database/central-question-model-2026-12-17.md)
- [Catch Up content reference register](../data/database/catchup.md)

This is a living strategic discussion log and a source for a later presentation, not the presentation itself. Keep future decisions and changes dated. No implementation or release authorized.
