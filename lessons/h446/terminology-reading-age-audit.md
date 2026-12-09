# H446 terminology and reading-age audit

## Standard
- Aim for a reading age of 12 in teacher-authored explanatory prose and instructions; this is a writing target, not a measured readability score.
- Retain exact OCR H446 technical terms, definitions, required knowledge and academic challenge.
- Simplify surrounding prose, not the computer science. Retain useful supporting technical language when appropriate.
- Do not rewrite original OCR questions or mark schemes.
- Review in context before changing; preserve lesson structure, code, diagrams, navigation and links.
- Screen, correct, verify, record, then move on.

## 2026-12-09 — Year 12 first pass
Scope: full HTML source of numbered lessons 001–160; protected NEA periods 161–180 excluded.
Method: selected-term screening, followed by contextual checks and targeted edits. Not a full sentence-by-sentence readability assessment; catch-up pages, external labs, rendered diagrams and browser checks are still outstanding.

| Lesson | Correction |
|---|---|
| 023 | Separate chaining → plain explanation of several values at the same hash index |
| 031 | Subsequently → then |
| 064 | Race condition retrieval → shared-data risks |
| 072 | Auxiliary memory → extra memory |
| 074 | Asymptotic growth → growth as input size increases; retain Big O |
| 076 | Auxiliary space → extra memory and space complexity |
| 077 | Auxiliary O(1) → extra memory O(1) |
| 080 | Auxiliary O(1) → extra memory O(1) |
| 081 | Auxiliary space → extra memory |
| 082 | Lomuto → partitioning using the last value as pivot |
| 084 | Admissible heuristic → explain why the heuristic should not overestimate remaining cost |
| 085 | Auxiliary memory → extra memory |
| 088 | Auxiliary space → space complexity of extra memory |
| 100 | Parallelism → parallel processing; simplify GPU explanation |
| 101 | Amdahl's law and critical-path jargon → limits of parallel processing; retain numerical example |
| 102 | Data parallelism → parallel processing; explain dependencies and transfer time |
| 140 | Auxiliary structure → data structure helping DBMS find rows quickly |

Retained: sign extension and underflow where useful to binary/floating point, instantiate for object creation, and legal terminology for Computer Misuse Act offences. Parallel processing is explicitly required in 1.1.2(c); Big O and time/space comparison in 2.3.1.

Verification: all 160 files retrieved for screening. All 17 edited sources retrieved again and checked for the targeted removed terms; no remaining matches in those targeted rechecks. Lesson 084 question and answer were checked together. No browser rendering or formal reading-age testing performed.

## Next
Year 13 lessons 181–320, including known flags in lessons 242 and 301. Then verify catch-up and skill resources, review diagrams and run readability/visual checks.
