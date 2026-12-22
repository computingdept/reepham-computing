# Import-first onboarding — first implementation

Existing strategic design: [Responsive Curriculum](../../docs/responsive-curriculum.md), [shared PowerPoint standard](../../docs/powerpoint-to-online-learning-standard.md), [central question model](central-question-model-2026-12-17.md).

Start with existing resources, not AI generation. This adapter accepts a local PPTX and explicit stable source/course/lesson IDs. It produces a deterministic, unpublished source capture outside the repository, preserving original bytes, slide order/native IDs, paragraph text, notes, relationship references, SHA-256 provenance and review flags. It does not infer lesson phases or alter Computing. A capture is evidence, not a second authoritative curriculum database.

Example from repository root:

    python3 tools/curriculum-import/import_pptx.py ~/Documents/lesson.pptx --source-id history-unit1-lesson1 --course-id HISTORY-KS3 --lesson-id 001 --output ~/curriculum-staging/history-001-v1.json

Use --previous with a prior capture and a new output path for revision comparison. Same input is deterministic; existing output is never overwritten with changed content. Source-level changes including assets or layout trigger review even if extracted text is unchanged. Default access is restricted; nothing is uploaded. Notes, private links and extracted text must remain access-controlled.

Source capture → reviewed mapping to existing course/lesson identities → central curriculum component records → approved dependent outputs. Map blocks by source/native slide ID and source fingerprint. A department may retain its original PPTX as authority; do not allow simultaneous editing of competing authoritative text. No mandatory Computing lesson phases. Missing content remains missing. Existing assessment engine consumes reviewed canonical question records with explicit policies.

This commit implements capture and revision comparison only. Scheme-of-learning ingestion, teacher review/mapping, approval/version transfer, link-only resources, worksheet adapters and dependency updates remain subsequent stages. PPTX extraction does not render diagrams, equations, animations, embedded media or table layout faithfully; these require the preserved original and review. No real non-Computing PowerPoint supplied yet; tests use synthetic History/Maths slide packages. No production data or classroom delivery changed.

Run: python3 -m unittest discover -s tools/curriculum-import -p 'test_*.py'
