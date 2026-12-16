# Programming and algorithm student-answer validation — 2026-12-16

Scope: first semantic recalculation batch. Input CSVs on main at time of audit:
- j277-rhs-practice-drafts.csv: 225 records; blob 9a13012caf394276668f5f5832cb3fe8b5baf72f
- h446-rhs-practice-drafts.csv: 410 records; blob 71041d82771b9a868216f72a5261153a2245f910

Independently calculated outputs using JavaScript reference calculations and compared against model_student_answer. This is not compilation/execution of the stored C# or ERL answers. Checks of final outputs do not establish full mark allocation or every intermediate trace row.

| ID | Checked result | Status |
|---|---|---|
| RHS-J277-039 | ID Kofi2021xx | PASS |
| RHS-J277-040 | [-99,-27,-13,0,12,17,45,100] | PASS |
| RHS-J277-091 | terminal countdown value -1 | PASS |
| RHS-J277-148 | midpoint values 6 then 10 | PASS |
| RHS-J277-155 | ABCD1234, abcd, 2468 | PASS |
| RHS-J277-163 | score 4 | PASS |
| RHS-J277-201 | output counts 2 and 6 | PASS |
| RHS-J277-205 | [1,2,3,4,5,6,7,9] | PASS |
| RHS-J277-222 | final total 30 | PASS |
| RHS-H446-053 | k,n,I,t,s; pointer 4 | PASS |
| RHS-H446-129 | 3,2,20; head 2, tail 5 | PASS |
| RHS-H446-175 | 12,7,15 | PASS |
| RHS-H446-200 | 9 | PASS |
| RHS-H446-225 | 23 | PASS |
| RHS-H446-276 | 40 | PASS |
| RHS-H446-277 | 70 | PASS |
| RHS-H446-278 | 300 | PASS |
| RHS-H446-306 | [1,2,3,5,7,9,12,15] | PASS |
| RHS-H446-325 | 15 | PASS |
| RHS-H446-326 | sumTrail(10) | PASS |
| RHS-H446-327 | 10,5,6,3,6,7; nextFree 6 | PASS |
| RHS-H446-366 | (3,0), (9,0), (0,4), (3,0) | PASS |

22/22 record-level result comparisons passed (9 J277, 13 H446).

Review flags (not established answer errors):
- J277-198: question supplies input without an integer cast; answer reproduces the given skeleton. Check consistency with the agreed ERL input conventions without altering the missing-expression task.
- H446-173: input mixes commands and integers; check whether explicit integer conversion is required by the question's pseudocode conventions before changing the answer.
- H446-074: supplied traversal skeleton appends a trailing space; don't silently change the question or the five blank answers. Check whether output format needs tightening in a future question review.
- H446-221/222: given routine accepts empty strings and zero despite the function name isPositiveInteger; line-identification and explanation answers remain valid for the supplied routine. Flag question naming/requirements separately.

Outstanding: remaining algorithm and programming cases; compile appropriate C# snippets with fixtures, validate ERL against the specified language conventions, check trace row completeness and linked diagrams, H446 readability, renderer integration, classroom review. No question, source marking guidance, student answer or presentation changed by this audit.
