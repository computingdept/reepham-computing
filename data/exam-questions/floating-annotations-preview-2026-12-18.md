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
