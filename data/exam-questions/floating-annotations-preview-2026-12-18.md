# Floating annotations — 18 December 2026
Preview branch only. Main and published classroom lessons unchanged.

## Scope
- H446 Lesson 053: four original lesson records H446-053-YD-01 through 04; read from existing you_do.csv; verified against lesson HTML and fingerprints. 4+3+2+2=11 explicit credits. No new OCR links or marking scheme changes.
- H446 Lesson 270: existing RHS-H446-014 nine-mark banded response; seven stored AO labels (2 AO1, 3 AO2, 2 AO3); no point ticks.
- Shared point and banded preview CSS: inline wrapping retained; absolute annotations; line height reduced from 2.25 to 1.85 (code 2.15 to 1.85). Existing font sizing retained. No question or answer database changes. Existing preview flags retained.

## Checks executed
- Actual renderer functions executed against repository source data: all four 053 fingerprints passed, prompts matched HTML, all 11 ticks generated, original answer text preserved. Existing 070 selection still generates 3 ticks. 270 banded response generates seven AO labels, zero ticks, unchanged answer text.
- Isolated Chromium fixture reproducing the answer text, anchors and updated CSS: widths 390, 768 and 1366 px. All five answers matched the height of equivalent unannotated text at the same line height; zero horizontal overflow. Desktop screenshot visually checked. Fixture uses system fallback font, not school Kalam font; not a full classroom render.
- No claim of full-site browser or navigation regression testing. Live site cannot be accessed from test container. Before any default rollout, test actual classroom pages, question/answer reveal, screen fit, handwriting font, zoom and alternate/specialist layouts. Keep existing preview and placement guardrails. Do not infer new assessment objectives or fabricate mappings.

Branch commit before this audit: a1f9426a24e0b8f864cdffeea120646f9e5d6eaa.

## Classroom controller checkpoint
- Branch comparison against main: seven files changed, no CSV/JSON question or marking data changes, no change to the main lesson controller.
- Executed the original h446ShowQuestionSheet and h446ShowSingleAnswer functions in a mocked DOM harness based on the four actual card records in each lesson (053 and 270). For each lesson: both two-question sheets hid all solutions; seven forward/back answer-index transitions showed exactly one answer and one card; returning to the question sheet hid every answer. Adaptive grouping returned 1+1+1+1, 2+2, 2+2 and 4 for maximum fitting group sizes 1, 2, 3 and 4 respectively.
- These are controller-level tests, not a full browser integration run. The classroom controller, timed-assessment safeguards and reveal sequence are unchanged. Existing opt-in previews and original answer fallbacks remain active.
- Container cannot resolve GitHub or retrieve the live site; a real classroom page/font/zoom regression remains outstanding. No default enablement, merge or deployment has been performed. 

## Approved main integration
18 December 2026: user approved the preview and requested main integration and local links. Fast-forwarded main to 4a01163d81ceb503312c18b8d0b0a4661b596d90 without force. The earlier preview-only statements describe the pre-merge checkpoint. Existing exam-feedback=1 opt-in remains; normal lesson delivery, database content and global release flags are unchanged. Full classroom browser verification and broader J277/H446 rollout remain outstanding.

## J277 PEE classroom integration
- Correct mapped lesson IDs are 141 (RHS-J277-015, 084, 178) and 155 (130). Existing 015 wording hold preserved; 084, 178 and 130 connected to the shared banded renderer under the existing exam-feedback=1 preview flag. No new answers, annotations, tariff or source changes.
- All four stored PEE models produced their existing 6, 6, 5 and 7 labels and no point ticks when the actual renderer was executed. The three classroom candidates provide 18 labels. JS syntax checks passed for changed scripts; actual classroom browser checks not executed.
- J277 preview uses updated shared floating tick and banded CSS; generated script cache key refreshed. Main commits de0d573781ecbbf95f6eb271c8c0f9ebf53598a6 and 0afb413aad0572ffc5098459d4c2c684f4db66c6. No global default enablement. Other placement and visual review holds remain open.
