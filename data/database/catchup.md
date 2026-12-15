# Catch Up content reference register

`catchup.csv` is a planning and reconciliation register for existing Learn routes, not a runtime configuration or a copy of the curriculum. Scope: 164 J277 and 300 H446 routes (001–160 and 181–320); the H446 NEA block 161–180 is excluded, matching qa/catchup/audit.cjs.

Each row identifies a lesson stage by (course, lesson_id, stage_order). Five stage names follow the existing engine. Candidate source tables identify shared curriculum data to review, selected by course and lesson_id; they are not approval to import all records or a claim of exact content parity. Lesson-specific example/question/term selectors will be resolved during reconciliation. Objectives, essential knowledge and vocabulary sit alongside the worked example in I Do. The review stage may draw on exit-ticket summaries, but existing review/mastery questions must not be replaced by summaries.

Legacy source is the existing generated J277 builder or authored JSON. Blank specialist_content and visual_reference mean not yet reconciled; they do not mean the lesson has no specialist content or visuals. Keep the legacy source intact until replacement is explicitly validated. Nine protected J277 lessons retain existing content; H446 036 and 037 are mapping exceptions and remain unchanged pending separate review.

Review statuses: protected_existing; mapping_exception_existing; partial_preview_connection (some J277 source connections exist, not full parity); authored_reconciliation_pending; candidate_pending_review. No status in this initial register implies live integration or print parity.

Retain existing 80% mastery, scoring, written practice and specialist visuals. Target 10–15 minutes for independent Catch Up; verify rather than assume timing. Learn and Print should eventually consume approved selections from the same authoritative register, but this commit does not change either renderer or publish a new student experience. Audit exact references, content parity, question scoring, protected routes, and browser/print rendering before enabling consumption.

## Exact preview retrieval references

`preview_question_refs` records semicolon-separated `do_now.csv` question IDs that the existing J277 curriculum preview selects, not additional questions or live approval. Q1/Q2 are included for the 155 eligible lessons; Q3 is included only when the source meets the preview builder's text-only constructed-response conditions. Empty fields preserve the existing configuration; Q4 and other unselected slots remain legacy fallbacks. These IDs were checked against the source bank, but the register is not yet consumed by either renderer. Protected routes and H446 remain unchanged.
