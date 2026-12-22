# Shared assessment response engine — import contract

The approved classroom presentation is frozen. This is a data/engine change, not another extraction or verification project.

## Canonical data

- Existing lesson question records: `data/database/you_do.csv`.
- Existing original model-answer candidates and exam banks stay in place; the registry references them by ID and source path. No canonical question, model answer or mark scheme is copied into a new table.
- `data/database/assessment-response-variants.json` is the central, versioned response extension relation (JSON, consistent with the repository's current file-based curriculum store; not a new SQL database). The former QA-only variant data file is removed. The nine existing variant records were compared automatically and are unchanged.
- Each group references a canonical question ID, fingerprint and source. It contains criterion IDs, framework/policy reference, optional response variants, evidence anchors, misconception/missing-evidence notes and review state. Different valid answers may share a variant kind but have unique IDs. Policies are data-defined, not derived from subject names.
- A changed canonical question, model or marking rule invalidates its response mapping automatically. Invalid/duplicate IDs, ambiguous or overlapping evidence, unknown labels and missing sources are held rather than silently guessed. This validates relationships; it does not automatically certify academic accuracy.
- Existing variants remain teacher-review candidates; visual approval of Lesson 116 is not blanket content approval.

## Import-facing neutral question record

For a new subject the generic source adapter accepts a canonical JSON source with `records` containing `id`, `marks`, `question`, `model_answer`, `marking_guidance`, and `annotation_config`. The central response group has `canonical_source: {kind:"question_record",path:"data/...json"}` and the same question ID. Existing sources use the legacy adapters and need no re-entry. The neutral adapter produces the same internal renderer contract; the fingerprint uses that normalized representation.

A subject may define its own named policy, criterion keys, short labels and visual tones in the central data. The canonical annotation config includes the matching fingerprint and `canonical_evidence` with criterion/anchor pairs. Point, PEE and AO use the existing visual styles; a custom History cause/impact fixture demonstrates a different policy without subject-specific renderer code. No grades are calculated automatically.

## Delivery

`assets/rhs-youdo/assessment-response-engine.mjs` resolves data, validates it, constructs optional stages and mounts a single response stepper. `assessment-lesson-adapter.mjs` reads the central opt-in lesson binding (lesson path, question ID, index and expected question count) and checks original lesson/source parity before installing. Lesson 116 uses a tiny compatibility bootstrap, not its own renderer. The generic core accepts resolved records from any subject; the current lesson-host adapter is restricted to the existing original-lesson card contract and one opt-in binding per page. A new host layout, exam-bank lesson binding or import source adapter still requires integration testing, not a new answer engine.

## Guardrails

No changes to original questions, marks, canonical models, existing shared annotation styling, student delivery, imports or CodeLab. The existing standalone point/PEE/AO preview uses the same resolver and stage builder. Automated central-data and cross-subject tests plus 12 original layout, 60 variants and 20 real-lesson reveal checks must pass before merge. No rollout until the relevant question content and host integration are accepted.
