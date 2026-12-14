# J277 I Do / We Do — validation checkpoint, 14 December 2026

Scope: 164 lesson slots across Years 10 and 11. I Do and We Do only. No Skills Builder development, New Learning changes, or H446 changes.

## Evidence
- Rendered content source: 50dc224ab569b0473eff44de6b205b6ede9c6b74.
- Database and audit consolidation: 6b7954b60acccb110d99f4f50578a619ae1562e3.
- The review ledger contains 163 standard lessons with no automated flags and one protected lesson (113).
- No literal [object Object] remains in captured I Do or We Do content.
- Prompt and final-answer screening completed in the previous pass; corrected 082–086, 106 and 107 now included in the capture.
- i_do.csv: 734 J277 records, 164 lesson slots, including one protected record.
- we_do.csv: 1,134 J277 records, 164 lesson slots, including one protected record.
- All J277 rows in both tables carry the same rendered source commit above. Both tables are synchronised to the last content change.
- Existing row status rendered_review_pending is deliberately retained. Automated checks do not certify every objective, all intermediate steps, or projected classroom presentation.

## Representative classroom review
Use the usual local server. Inspect the existing question-left/solution-right layout, reveal order, bottom navigation, visual enlargement where applicable, and screen fit. No redesign required.

| Lesson | Phase | Check | Local URL |
|---|---|---|---|
| 002 | I Do | Binary addition and carry | http://localhost:8000/lessons/j277/lesson-002/index.html#i-do |
| 013 | We Do | Flowchart guided trace | http://localhost:8000/lessons/j277/lesson-013/index.html#we-do |
| 056 | We Do | Nested selection, progressive ERL | http://localhost:8000/lessons/j277/lesson-056/index.html#we-do |
| 066 | We Do | Array update, loop and mean | http://localhost:8000/lessons/j277/lesson-066/index.html#we-do |
| 072 | We Do | Text file writing | http://localhost:8000/lessons/j277/lesson-072/index.html#we-do |
| 082 | We Do | Repaired linear-search answer reveal | http://localhost:8000/lessons/j277/lesson-082/index.html#we-do |
| 086 | We Do | Repaired merge-sort answer reveal | http://localhost:8000/lessons/j277/lesson-086/index.html#we-do |
| 090 | I Do | Combined logic | http://localhost:8000/lessons/j277/lesson-090/index.html#i-do |
| 106 | We Do | New independent flowchart inputs 105, 60 | http://localhost:8000/lessons/j277/lesson-106/index.html#we-do |
| 107 | I Do | Trace-table reveal | http://localhost:8000/lessons/j277/lesson-107/index.html#i-do |
| 129 | We Do | Different function example | http://localhost:8000/lessons/j277/lesson-129/index.html#we-do |
| 150 | We Do | Progressive construction from scenario | http://localhost:8000/lessons/j277/lesson-150/index.html#we-do |

## Remaining closeout limitations
A whole-course objective-by-objective sign-off is not established. Specific examples to check against the complete lesson before any further edit: 020 constants and data types; 053 MOD/DIV/exponentiation and comparison; 068 field data types; 071 array-return objective versus specification and supported ERL; 116 scope; 130 file and string coverage. I Do/We Do need not individually repeat every declarative objective, and the protected assessment/revision routes must remain protected. These are potential coverage gaps, not claims that the complete lessons omit the concepts. No source changes are made by this report.

Classroom projection and interactive step-by-step visual QA are not verified by the aggregate rendered audit. Local links are preview targets, not tested connections from this environment. Complete targeted checks before changing database review statuses to signed off. Skills Builder is deferred, not a blocker.
