# Examiner-standard mark allocation review — initial pass, 16 December 2026

## Scope and checks
- Compared all 410 H446 and 225 J277 RHS draft records with their canonical catalogue question IDs and marks. All 635 matched; no missing IDs. This is a database reconciliation, not an independent re-mark of all 635 answers.
- Screened the 1,847 records in data/database/you_do.csv for 10-mark labels or inline subparts. Seven records matched: H446-098-YD-01 (a 10-mark subpart within 15 marks), H446-222-YD-01/02/03, and H446-250-YD-01/02/03. The 635 RHS bank rows contain no individual 10-mark questions. These populations overlap and must not be added to claim a unique question count.
- Independently inspected OCR June 2022 H446/01 Q5(e)(iii), page 24, and H446/02 Q5(c)(i), page 20. The first supports one mark for a complete comparison where both sides are required; the second groups trace evidence and treats the final path plus total cost as a single award. Official paper references:
  - https://www.ocr.org.uk/Images/676943-mark-scheme-computer-systems.pdf
  - https://www.ocr.org.uk/Images/676944-mark-scheme-algorithms-and-programming.pdf
- June 2023 H446/02 mark-scheme PDF was not accessible in the review tool. Do not claim it was verified.

## First correction
Record H446-222-YD-02, lesson 222, Q2 (original RHS Dijkstra practice, not a verbatim OCR item).
- Old maximum: 10. New maximum: 5. Part (a) 8 -> 4; part (b) 2 -> 1.
- Award one mark for each complete expansion stage: A (B=2, C=6); B (C=3, D=9); C (D=5, E=12); D (E=8). One mark for the final route A-B-C-D-E and total cost 8 together.
- This is an adapted RHS allocation benchmarked to OCR, not an official OCR scheme. All existing graph inputs, route and numerical working are preserved.
- Validated that prompt subpart totals and answer allocations both sum to five. Other lesson phases and questions unchanged. Browser verification remains outstanding.
- The historical you_do.csv capture and its evidence files are not overwritten with newly attributed evidence in this commit. The correction ledger below identifies the current live-source allocation for the next capture refresh.

## Whole-bank review rules
Retain official source-linked question maxima unless the adapted task itself demonstrably assesses less. Do not automatically reduce every mark total. Award by complete credit condition, not sentence count. Check dependencies, comparison pairs, grouped rows, method/accuracy and follow-through, alternatives and level-of-response criteria against the source question and scheme. Strengthen weak model answers where the original maximum is valid. For internally authored tasks, benchmark against comparable OCR questions and update prompt, marking rule, answer and assessment total together. Flag protected or formal assessment totals separately before changing them.

## Remaining review
- H446 098 and 250 and the other two 222 questions: individual mark-allocation review outstanding. No blanket reduction; in particular avoid changing formal assessment totals without accounting for reporting.
- Source-by-source model-answer and award-condition review for all 635 bank records and the remaining live You Do question records: outstanding. The 1,847 capture rows include Code First and grouped/assessment stages, not 1,847 unique OCR questions.
- Review status is not approval for publication or automated scoring.
