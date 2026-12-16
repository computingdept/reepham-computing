# Programming validation — second batch, 2026-12-16

H446 source: data/exam-questions/h446-rhs-practice-drafts.csv, blob 71041d82771b9a868216f72a5261153a2245f910.

20/20 behavioural test groups passed across 13 additional distinct model student answer records. C# method bodies were executed using JavaScript-compatible syntax and state fixtures; C# local declarations and Console output were adapted for RHS-H446-333. Pseudocode blank answers for 384, 218 and 404 were inserted into equivalent JavaScript implementations. These are not native C# compilation or an OCR pseudocode interpreter test.

| RHS-H446 ID | Behaviour checked | Result |
|---|---|---|
| 330 | Empty stack accepts zero; last slot succeeds; full rejects without mutation | 2/2 |
| 400 | First enqueue; wrap at index 5; full rejects without mutation | 3/3 |
| 395 | Object identity retained; last slot accepted; full rejects | 2/2 |
| 071 | Getter returns exact node reference or null | 1/1 |
| 072 | Mutator changes value, not next reference | 1/1 |
| 073 | Constructor sets head to null | 1/1 |
| 155 | Explorer constructor initialises all four fields | 1/1 |
| 156 | Money and experience updates; unsupported type leaves fields unchanged | 1/1 |
| 269 | Views increment; rating unchanged | 1/1 |
| 333 | Empty stack; partial stack with zero; exactly 20 successful pops maximum | 3/3 |
| 384 | First/last/absent/empty and restricted inclusive range | 2/2 |
| 218 | Head/middle/tail/absent and empty linked list | 1/1 |
| 404 | Exhaustive all 32 binary rows against independent run-length calculation | 1/1 |

Review flags from first batch remain open. Additional question-skeleton flags:
- RHS-H446-332: given program reports full after an attempted push fails, not immediately after successful insertion of the last available item. Model blanks match the given skeleton; clarify wording in future question review.
- RHS-H446-157: array access at position >= 50 is safe only if the given AND expression short-circuits. Consider specifying short-circuit semantics or nested IF in question review; current blanks match the supplied skeleton.

Cumulative: 22 earlier recalculation checks plus 20 behavioural groups = 42 passed groups; 35 distinct records across both batches. Still outstanding: remaining programming cases including native C# compilation, complete ERL validation, other algorithm traces, diagram checks, H446 readability, renderer integration, classroom visual review.

No student answer, question text, marking guidance or lesson presentation changed in this batch.
