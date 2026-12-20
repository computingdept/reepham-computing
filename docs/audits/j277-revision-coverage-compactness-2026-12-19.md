# J277 revision guide — coverage and compactness review
Review date: 2026-12-19. Preview checkpoint: 009ffc6b84295ef2549bb55a375dee659cdc615e.
Teaching snapshot: 9e3ce8cefdad43231a1042f3efedc972cb2f0ae4.
Visual snapshot: d4e5c7b1eac12aa0f06bddd9e76acc4ca739ef19.
Status: teacher-review recommendations, no source or guide changes authorized by this audit alone.

## Current projection
Counts from the actual preview and central selection register. Knowledge paragraphs include the six-record L101 recap. Counts are not a claim of full semantic specification coverage or print page count.

| Section | Vocabulary rows | Knowledge paragraphs | Worked examples | Exam questions | SVGs |
|---|---:|---:|---:|---:|---:|
| 1.1 | 11 | 12 | 3 | 3 | 4 |
| 1.2 | 37 | 52 | 8 | 10 | 30 |
| 1.3 | 40 | 36 | 2 | 4 | 5 |
| 1.4 | 19 | 20 | 2 | 3 | 2 |
| 1.5 | 13 | 12 | 2 | 2 | 4 |
| 1.6 | 14 | 20 | 1 | 2 | 4 |
| 2.1 | 40 | 81 | 3 | 6 | 16 |
| 2.2 | 58 | 105 | 3 | 6 | 11 |
| 2.3 | 27 | 32 | 2 | 4 | 3 |
| 2.4 | 7 | 12 | 1 | 2 | 4 |
| 2.5 | 11 | 12 | 2 | 3 | 2 |
| Total | 277 | 394 | 29 | 45 | 85 |

## Compactness priorities
- 2.1 and 2.2 together have 186/394 knowledge paragraphs (47.2%), but only six selected worked examples.
- 29 distinct central knowledge references appear in more than one section: 1.2/2.2 (5), 2.1/2.2 (12), 2.1/2.3 (8), 2.2/2.3 (4). Shared reference is a review flag, not proof of redundant educational content. Preserve required context; move to primary topic and cross-reference only where appropriate.
- 1.2 contains 30 SVGs, including complete ordered representations and the L101 recap. Review duplicated explanations in the recap; do not remove visual stages solely to reduce pages.
- Preserve original sequences, source IDs, specification relationships and central content. Use selection/placement metadata rather than a separate revision content store.
- Actual PDF length and readability are untested. No fixed page limit applied.

## Worked-example breadth — existing candidate records
These are candidates verified to exist by central i_do/we_do record inspection, not new selections or approved independent examples. Review full stage text, code, original visuals and overlap with existing illustrations before adopting.

| Area | Existing candidate | Purpose |
|---|---|---|
| Binary addition | i_do:002:1 | Column addition with carry |
| Hexadecimal | i_do:003:1 | Binary to hex |
| Binary search | i_do:083:1 | Trace low/high/mid |
| Bubble sort | i_do:015:1 or i_do:084:1 | Complete single pass; choose one |
| Insertion sort | i_do:085:1 | Complete trace |
| Merge sort | i_do:086:1 | One consistent array, split through final sorted result |
| Counted loop | i_do:057:1 | OCR ERL FOR and accumulation |
| Condition-controlled loop | i_do:058:1 | OCR ERL WHILE and validation |
| Arrays | i_do:065:1 or i_do:067:1 | Indexing/update; choose based on need and existing visual context |
| Functions | i_do:069:1 | Parameter, return and call |
| Procedures | i_do:070:1 | Procedure call |
| File handling | i_do:072:1 | Open/read/close; guided writing candidate we_do:072:1 |
| SQL | i_do:073:1 | SELECT/FROM/WHERE and returned records; already has linked knowledge illustrations |
| Compound logic | i_do:090:1 | Intermediate output and combined gates |

One existing storage capacity requirement is explicitly without its own selected model; related capacity explanations and calculation illustrations exist. Do not equate absence of a separate model with absence of teaching coverage. The current selection is 29 examples across 30 requirement groups. These candidates are not a comprehensive list of all possible gaps; full semantic moderation and visual verification remain pending.

## Recommended sequence
1. Review cross-topic duplicates and relocate only genuinely redundant presentation, retaining references.
2. Prioritise complete independent worked examples for algorithm traces and core programming constructs; reuse or replace existing examples where this reduces duplication. Do not automatically add all candidates.
3. Address existing exam overview/metadata and answer presentation holds.
4. Regenerate and visually inspect the online guide and A4 print output. Assess page count before further expansion.

No changes to the preview, lesson source, selection registers or curriculum records in this review.
