# Review-only coding homework generator

Run `node tools/coding_homework/generate.mjs OUTPUT_DIRECTORY`. It reads the central bank and homework records, generates two 52-page A4 HTML drafts and a page map. Cover, schedule, routine, 24 facing pairs (even Design / odd Code & Test), back cover. Print with booklet imposition on A3 duplex after approval; not pre-imposed. The workflow runs the existing homework tests and structural generator tests and uploads artifacts only, never publishes. The original PDFs and live site are unchanged. Source test values are retained pending classification review. The flowchart layout and toolkit are initial drafts, not pixel-identical. Browser overflow, PDF page counts, blank positions, toolkit formatting and physical print checks remain outstanding.

## Automated print checks
The review workflow renders both drafts using Chromium print media, checks the DOM for overflow and footer collisions, creates PDFs and checks physical page count, A4 dimensions and sequential printed footers with Poppler. Audit JSON and draft PDFs are uploaded even on validation failure. These checks do not replace visual inspection or physical duplex booklet testing. No publishing is enabled.

## Handwriting review rule
Review-only: full-width code tables with 7.5 mm handwriting rows and a maximum of 14 writable lines; compact top toolkit retains original example text. Seven longer Year 11 exercises use explicit line masks in homework/print_code_policy.json, deriving all supplied code from the central implementation. No source scaffold, challenge, model, test or published booklet is altered. The partial-code masks are a pedagogical review decision, not yet teacher-approved. Print and visual validation required.

## 16 December 2026 — dense print corrections
The first 14-line draft passed all structural and PDF pagination checks, and every Year 10 page passed overflow inspection. Three Year 11 code pages (27, 43, 51: challenges 04, 16, 05) overflowed. These three masks are now 10, 6 and 10 student-written lines respectively; other lines remain legible, supplied verbatim from the original model. The dense pages have slightly tighter surrounding gaps and 10 mm test rows; the full-width 7.5 mm handwriting rule is unchanged. New print and teacher visual checks remain required. No publication.

## Trace table trial
Five short Year 10 sequence/selection code pages now include trace tables below testing. The print_trace_policy.json file lists assignment IDs only. The renderer reads the input, model headings and execution line numbers from the central implementation trace; student cells remain blank. Model line references are intentional scaffolding. Trace rows are 7 mm, code handwriting rows remain 7.5 mm. No source challenge or trace is modified. Iteration traces (14–23 rows in early tasks) and other assignments are excluded from this initial trial rather than compressed or silently truncated. Print workflow and teacher visual review are required before expansion.

## Whole-homework trace audit
All 48 assignments classified: 23 full traces, 11 initial contiguous excerpts, 14 omitted with documented reasons. Excerpts stop at the stated teaching point and do not claim to be full traces. File/random prompts are preserved from the original trace context. No code or trace data is duplicated; no changes to the frozen bank, writing rows or page count. This is a review draft; automated print validation and teacher visual review remain necessary.

## Trace print-fit correction
Workflow 49764047466 passed model-linked trace regression and 52-page PDF checks for both books, but reported 25 overflowing pages. The new policy uses 16 full traces, 5 meaningful prefixes and 27 online-only traces. Four crowded exercises have shorter meaningful prefixes; remaining large overflows are omitted rather than reducing code-writing space. Minor overflows are addressed by tighter surrounding spacing and concise repeated instructions. Code rows remain 7.5 mm and trace rows 7 mm. No source content changed. Requires another successful print workflow and visual approval.
