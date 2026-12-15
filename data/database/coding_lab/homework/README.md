# Homework source mapping

Recovered from the original Year 10 and Year 11 six-week homework PDFs (50 pages each). All 48 challenge references were matched against the central bank. Week titles and order are taken from page 2; design mode and toolkit availability were checked against all 48 design pages. Source page numbers refer to the existing PDFs, not future imposed printing pagination.

The seven Year 10 completion exercises are transcribed in flowcharts.json, with original blank positions, fixed labels, symbol types and directed edges in three reusable templates; model answers checked against existing ERL code. Exact printed positioning, code scaffolds, adapted wording and printed test subsets still need extraction or rendering validation. Do not generate or publish replacement booklets from this mapping alone. Independent planning permits a flowchart or structured algorithm steps as in the original.

Homework is a separate consumer of the content database; student progress and the existing online flowchart Skills Hub are untouched. This mapping deliberately does not modify the Coding Lab runtime or manifest.

The graph transcription retains original flowchart notation (INPUT/OUTPUT) and equivalent loop logic, rather than rewriting the existing ERL solutions. It is structured data, not a pixel-identical reproduction of the original drawings. No student-facing render has changed.

## Code and test source transcription

`code_test_scaffolds.json` records all 48 original code-and-test pages: writing-line counts, printed partial code, toolkit wording, the original testing instructions, three test slots with their visible values and the optional extension. Missing test rows in parsed text are represented as blank slots, provisionally at the end; exact blank placement, toolkit formatting, indentation and source/model test equivalence require visual and semantic review before printing. Printed test inputs, classifications and prefilled outputs are preserved as source evidence, not treated as corrected model answers; some differ from the central bank. The original model code is not copied into independent homework records. No generated booklets or runtime changes are included.

## Reconciliation against model bank

`reconciliation.json` links every supplied printed test to the central implementation test row(s), retaining input fingerprints so future changes are detectable. Seven wording aliases and two combined invalid-input sequences are explicitly distinguished from exact matches. Student-defined test slots remain blank. All printed code masks match the existing model code after allowing only input-prompt wording differences. Prefilled outputs match (one uses slash notation for two output lines). Six printed test-type conflicts are recorded, with proposed homework classifications, not changes to central content. The proposed classifications and full-sequence tests need review before publication. A generator must use these references, not silently copy or override model outputs. Exact print placement and toolkit formatting remain outstanding.

## Test classification review — 15 December 2026
All six flagged printed test classifications reviewed: 119/120 for ride height, 4/5 for quiz score, five zero goal counts and four zero page counts are Boundary. Five original printed labels are retained; the zero-page label changes from Not applicable to Boundary. Zero goals and zero pages are meaningful lower limits in their scenarios. The reconciliation record preserves original source evidence and records the reviewed homework classification separately; the generator uses it for already-prefilled type cells, never fills student blanks, and leaves central bank tests and outputs unchanged. Combined test sequences and visual/publishing approval are separate outstanding work. The original PDFs are unchanged.
