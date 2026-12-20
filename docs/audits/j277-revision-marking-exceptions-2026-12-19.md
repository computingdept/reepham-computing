# J277 revision guide: marking exceptions and assessment overview
Review of the seven unannotated answers in 76de48a745526248afe8634a0ecb27ff04866376. Baseline 5cd141c85b9cb9fbf8fc06fc49c4c703c546fc39.

## Central changes
- RHS-J277-136, RHS-J277-002 and RHS-J277-172: two marks each, anchored to existing verified working and final answer. Current and pinned record fingerprints matched. Six unique, non-overlapping text anchors checked; all 361 prior configurations preserved exactly as data. No question text, model answer or tariff altered.
- Marking presentation manifest updated to refer to the new central configuration blob, with three dispositions changed to point.
- New course-keyed assessment_components.csv records both J277 papers; OCR v3.1 (2026), specification pp. 5 and 23 checked. Total 160 marks / 100%; Paper 2 sections 50 + 30. Generator reads this central table, not a hardcoded revision-guide copy. Command words remain in command_words.csv.
- Existing banded response/PEE and all H446 configurations unchanged.

## Four remaining exceptions (not falsely ticked)
- RHS-J277-175: SVG has five answer rows; five row-level ticks required. Check visual/text consistency.
- RHS-J277-225: six marks; two separate loop criteria and paired messages. Existing review notes require positive whole-number ticket requests to align demand and defensive model. Clarify the question centrally and re-verify before anchoring; do not add a mark for the extra positive check.
- RHS-J277-153: SVG has eight rows. Four ticks, each representing a complete adjacent pair, not eight individual ticks.
- RHS-J277-098: mark the three correct gate stages on the actual diagram, subject to the existing whole-circuit cap. No marks on descriptive substitute text.
- Existing SVG files inspected structurally, not visually rendered. Their content not changed.

## Validation limitations
Record fingerprints, anchor uniqueness/offsets, mark counts, arithmetic and assessment metadata totals checked in this review. Full Node generation and browser/PDF tests have not run; container cannot access the GitHub checkout. The existing generated HTML preview is intentionally unchanged until a clean regeneration. Teacher review and final publication approval remain outstanding.
