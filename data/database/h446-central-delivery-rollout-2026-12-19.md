# H446 central delivery — 19 December 2026

## Scope
Begin independently from current main (28e29cdc07925502a297973edd11b9146f75ef17). Do not activate central preview flags, publish booklets, rewrite lesson content, alter C# execution, or change J277. J277's last regression remains a separate release gate. Reuse shared readers only after checking H446 owner identity and renderer parity; H446 is not a renamed J277. Keep this branch isolated until reviewed. Reconcile shared changes with the eventual J277 release before any merge.

## Existing database baseline
320 mapped routes; 903 objectives, 1,378 new learning records, 1,401 vocabulary records, 1,200 retrieval records, 1,043 I Do stages, 1,066 We Do stages, 1,500 Catch Up placements, 410 exam questions, 2,368 visual occurrences and 2,560 visual phase coverage records. Counts are inventory, not evidence of connected delivery. See h446-central-delivery-baseline-2026-12-19.json for exact coverage and owner groups. Objectives, vocabulary, Do Now and Catch Up cover 300 routes; excluded routes: 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180. Check intended NEA protection, do not invent missing content.

## Implementation order
1. Core and retrieval: confirm exact existing placements and owner families; preserve existing C# and diagrams. Validate representative authored HTML and shared renderer owners before applying broad changes.
2. I Do / We Do: reuse exact owner adapters where compatible, leave protected and specialist layouts intact; retain authored code, traces and independent answers. No captured text flattening.
3. You Do: preserve the 410 bank records, selected questions, ticks, AO/PEE, level-of-response and original practice. Validate current source relationships, not a new question bank.
4. Catch Up Learn and existing Print (eight-page H446 editions): explicit resource selections and original layout; no replacement of bespoke or stale editions without review. No generic four-page J277 renderer.
5. Combined real-browser regression and reconcile with main. Keep revision-guide work separate until shared source selection is ready.

Only report connected coverage after exact source and rendered checks. Preserve existing published content where no safe relationship is demonstrated, with explicit exceptions. No feature development or redesign.

## First implementation batch
All 320 actual authored HTML routes classified in browser DOM (protected NEA and protected Catch Up routes excluded from edits). Check objective identity, all three vocabulary positions, and unique full-record plain New Learning paragraphs. Rich/aggregate records retain existing authored layout. Lesson 001 only: opt-in query `?h446-central-core=1`; validate three objectives, six vocabulary records and exact New Learning stage 3, retain code/visuals; test source mutations and default-route parity. No bulk activation or live changes. J277 final run 50503255017 passed all five suites. H446 workflow pending; use actual inventory results to scope larger batches rather than guess coverage.

## Whole-course exact placement batch
Run 50504943212 stopped at 161 because the original scan attempted to fetch an intentionally absent NEA HTML route. Repository tree and lessons.csv confirm 161–180 have no authored classroom page; 036/037 have protected Catch Up ownership and specialist guided pages. Explicitly exclude all 22 protected IDs before any HTML request. Audit the other 298 original HTML owners in batches, derive exact guarded text-placement plans from central record keys, test all eligible mutations and reverse them to confirm complete unchanged markup outside mapped slots. Retain rich/aggregate prose and code. Export placement plans and coverage as CI artifacts; use validated plans for bulk classroom activation later. No live change, no new teaching content. Existing isolated L001 runtime remains the only enabled preview. Pending CI results.

## Core audit results and Do Now batch
Run 50507199726: whole-course DOM audit and 2,810 source mutation checks passed (879 objectives, 1,101 vocabulary, 830 New Learning), 22 protected routes. 22/298/526 additional objective/vocabulary/knowledge rows require placement review. The browser mutation case navigated to the identical URL and retained the preceding document; add unique query parameter to force fresh navigation. Do Now: all 1,200 source_record_json entries exactly match the three existing bank sources; 300 Q1, 300 Q2, 249 replacement Q3, 300 replacement Q4, 51 authored Q3 fallbacks. Add course-gated opt-in `h446-central-donow=1` using the existing renderers and central CSV projection, native whole-bank parity and isolated mutation check. Existing rich working, metadata, fallback and normal URLs unchanged. No release. Browser validation remains necessary.

## Retrieval shape correction
Run 50507619304 stopped at H446-L002-Q3: the strict check treated absent optional JSON fields as unequal to empty CSV values. Inspection of all 309 worked records confirms 236 scalar finals, 73 expected-results table finals, 187 absent optional notes; all final values and notes agree when optional fields are interpreted correctly. Preserve both existing shapes and exact structured code/resources, no content edits. Add shape counts to whole-bank parity and actual browser comparisons (001, 010, 181, 270), including isolated Q1 mutation and ordinary route preservation. Keep core and retrieval gate open pending full validation. No redesign.
