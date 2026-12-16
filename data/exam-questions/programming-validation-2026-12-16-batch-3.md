# Programming validation — batch 3, 2026-12-16

Inputs unchanged: H446 blob 71041d82771b9a868216f72a5261153a2245f910; J277 blob 9a13012caf394276668f5f5832cb3fe8b5baf72f.

## H446: 19/19 record-level checks passed
- 067, 116, 207, 302, 371: reconstructed BST insertion links.
- 069, 210, 303, 382: independently calculated traversal orders.
- 372: unsuccessful lookup path and null termination (checked named nodes and null in prose).
- 059, 125, 212, 315, 381: independent shortest-path search; checked final distance, predecessor, route, and A* g/h/f and expansion order where applicable.
- 044, 136: all insertion sort stages.
- 305: executed completed bubble-sort logic on 50-element sorted, reverse and duplicate/negative arrays.
- 048: executed modified descending quicksort on six representative cases including empty, singleton, duplicate, negative and all-equal values.

## J277: 16/16 record-level behavioural groups passed
Executed translations of stored ERL answers using input/output and file fixtures, not a native ERL interpreter.
- 046: zero scores and nonzero average.
- 050: inclusive booking bounds, invalid room, empty name.
- 052: basic and premium prices.
- 055: both parking rates and sentinel.
- 104: three questions, two correct.
- 106: all eight alarm Boolean input combinations.
- 115: matching endpoint records and absent date.
- 160: movement and clamping both boundaries.
- 162: first/last/absent names.
- 164: inclusive height range and just-outside values.
- 169: negative scores and immediate sentinel.
- 209: exclude zero and close file.
- 214: PIN length and forbidden values.
- 216: password equality and inequality.
- 220: zero and three ticket prices.
- 225: insufficient stock, zero/negative requests and exact sellout.

Initial translation harness incorrectly replaced NOT inside string literals for 050 and 164; corrected token handling and reran both groups successfully. No answer defect.

ERL conventions checked against Cambridge OCR J277 specification v3.1 May 2026 section 3c (iteration, files, arrays, subprograms): https://www.ocr.org.uk/Images/558027-specification-gcse-computer-science-j277.pdf. J277-113 opens and appends to a file; existing-file assumption should be explicit if required. Do not add newFile automatically without checking intended marking. Previous casting flag remains open.

Cumulative 77/77 test groups passed (22+20+19+16), covering 70 distinct records. This is not whole-bank certification: remaining programming cases, native C# compilation, full ERL review, diagrams and other QA outstanding. No original questions, marking guidance, student answers or lesson rendering changed.
