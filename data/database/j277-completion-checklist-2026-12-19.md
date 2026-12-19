# J277 completion and release checklist — 19 December 2026

Scope: isolated branch `central-delivery-j277-rollout-2026-12-19`. All existing ordinary routes, protected lessons and content remain authoritative until teacher review and explicit merge approval. This is an initial integration pass, not whole-course certification.

## Verified workstream coverage

| Phase / source | Evidence | Outstanding |
| --- | --- | --- |
| Do Now | 656 reconciled; 593 projections; 46 authored fallbacks and 17 protected Q4s; 389 Learn refs, 343 Print refs | Preserve fallback ownership; verify outstanding specialist Learn/Print relationships |
| Objectives | 153 exact lesson owners; 139 shared classroom routes | 9 protected, 2 review, other renderer paths |
| New Learning | 151 exact lesson owners; 139 shared classroom routes | 9 protected, 4 review, other renderer paths |
| Vocabulary | 153 exact lesson owners; 139 shared classroom routes | 9 protected, 2 review, other renderer paths |
| I Do | 701/735 stages implemented and validated in isolated previews | 34 protected, preserve existing owner |
| We Do | 1,077/1,136 stages implemented and validated in isolated previews | 59 protected, preserve existing owner |
| Learn examples | 446 selected existing placements; L100 actual mutation passed | Other original independent activities intentionally retained |
| Print examples | 516 selected existing supported placements | Page capacity, remaining exceptions and independent activities |
| You Do | All 225 bank records and 297 candidate placements exact; 148 point, 4 banded, 73 unclassified; 12 alternatives | Existing approval/visual checks stay in place; original captures distinct, no bulk candidate promotion |
| Code First | 154 existing master records; three SQL exceptions | Distinct generated Learn tasks retained; no forced substitution |
| Exit | Existing summary reads objectives, vocabulary and lesson sequence; 032/031/164 browser checks passed | Protected deck test corrected; native audit pending. Historical 163 proposed summaries not current authority |

## Release gates

- [x] Five-job validation green at commit 97566597561f28cf3032c8e55b784cc30780df0d (run 50493968101), including native assessment consumers and exit ownership. Repeat on reconciled candidate.
- [ ] Review actual generated Learn/Print independent assessment source report and exact placement counts.
- [x] All 1,778 non-protected I Do/We Do stage placements implemented and validated in isolated preview suites; 93 protected records remain unchanged. This certifies scoped teaching fields, not blanket authority over code, diagrams or all execution frames.
- [ ] Resolve remaining core and older classroom renderer paths without overwriting authored pages.
- [ ] Confirm 28 Print review-required issues individually; 108 automated passes are review-only, not publication approval. Three earlier bulk renderer paths plus earlier authored editions need separate handling.
- [ ] Reconcile visual occurrence relationships and all retained specialist models; preserve original visuals and controls.
- [ ] Document final per-resource source references and exceptions; verify combined flags and default-route parity.
- [ ] Reconcile branch with current main; inspect conflicts, rerun full regression and representative classroom visual checks.
- [ ] Obtain explicit teacher approval before merge or publishing. Keep H446 separate.

## Latest evidence

Run 50486419437: all five jobs green for examples.
Run 50487343445: all five jobs green for assessment selection.
Run 50488389854: Print, Catch Up, classroom passed; protected guided deck test corrected on next commit. Native result pending when recorded.

## Subsequent progress
Run 50488738779 all five jobs green: independent Learn/Print assessment source and protected Exit Summary checks validated. Added a preview adapter for 85 of the 133 code-owner-review stages (21 trace, 46 sizing, 18 suffix), awaiting validation; 48 still need specialist investigation. Protected records remain intentionally unchanged.

Run 50489938913: all five jobs green. 1,279 example stages validated; 592 remain (including 223 skill runtime stages, 93 protected stages). Added full remaining Skills Builder runtime preflight and isolated mutation tests; pending results, no new connection claim.

## Green teaching-stage checkpoint and Print triage — 19 December 2026
Run 50493968101: all five jobs passed. Delivery-cascade log explicitly confirms all 27 bespoke binary prose-slot mutations, original code/calculations/visuals/default isolation; all final Skills Builder and code families passed. 1,778/1,871 stages connected (95.0% overall; 100% of non-protected stage placements). No release or main merge. Individual preview validation is not the combined-flag release gate.

Print regeneration in the same green run: 136 Gold review PDFs (108 automated checks passed, 28 review-required), three earlier renderer paths pending. A successful Print job deliberately reports exceptions rather than granting publication approval. Review artifact 17312142581. The 28 affected lessons split into disjoint groups:

| Group | Lessons | Count |
| --- | --- | ---: |
| Vocabulary capacity only | 024, 026, 028, 031, 036, 038, 040, 043, 053, 062, 070, 076, 077, 078, 079, 087, 095, 098, 099, 104, 142, 159 | 22 |
| Model-step capacity (one also has vocabulary overflow) | 101, 111, 124, 126, 151 | 5 |
| Exam question/answer overflow and source mismatch | 114 | 1 |

Prioritize 114 source mismatch and handwriting space, then review shared vocabulary and model-step capacity against existing four-page format. Do not truncate content, shorten answers, shrink handwriting space or change page count merely to pass automation. Confirm actual generated pages and preserved intentional print-specific activities. Branch compare at green checkpoint: diverged, 32 ahead/53 behind main, 55 changed files. Reconcile on an isolated candidate, rerun combined flags/default and full regressions; teacher approval before release.

### Explicit Print vocabulary selection — 19 December 2026
The existing Gold renderer uses `d['v'][:4]` but validation flagged any lesson with more than four terms. Register the already rendered term-order identities for all 136 eligible editions; select actual vocabulary records by stable lesson/order, preserving the full classroom database and all other fields. For the 23 capacity cases (22 vocabulary-only plus 126), compare all four generated pages with the old full vocabulary input and selected input: exact text and pixel parity required. No template, published PDF, font size or handwriting space changes. Source hash and original placement checks remain. Pending CI; expected 22 fewer review-required booklets, not yet certified.

### Existing Print worked-example selection — 19 December 2026
Run 50496764697 Print job passed, confirming 130 automated checks passed, 6 review-required, 3 earlier pending. Registered all 23 vocabulary capacity selections with exact four-page text/pixel parity. Delivery-cascade timed out waiting for the separate-guided preview after earlier successful run; retain release blocker and investigate on next regression. The five model-capacity cases use the original first-five renderer selection; register those exact existing model identities and 101's five knowledge identities, with unchanged text and pixels across four pages. 126's prompt explicitly asks about fetching (PC/MAR/MDR) and its first five stages complete that scope; 101,111,124,151 omit later working/results or test categories and retain an explicit pedagogical review rather than being mislabelled complete. No rewriting or publication. Pending CI; 114 separate exam overflow review remains.

### Existing master review / Lesson 114 — 19 December 2026
Run 50497102951 passed all five jobs, including the previously timed-out browser test. Print: 131 automated passes, 5 review-required, 3 earlier pending. Lesson 114 existing published Gold edition blob fc702a01ed8385e1973dbf5ae9b2d0d7178ca38a is identical on main and preview branch, and historical audit records four pages/pass. Current source contains full OCR ERL trace, identifier construction and debugging questions (4+6+6 marks). Standard generic preview lacks space for these full questions and marking answers, creating source mismatch; do not publish it or reduce writing space. Added read-only actual master inspection for all five remaining exceptions: exact normalised question/answer and model-stage presence, full line-level checks, page text, rendered images, source digest and disposition. Preserve existing published editions while reviewing evidence; do not count these as centrally regenerated passes or assume historical audit proves current-source parity. No changes to released PDFs or lesson sources.

### Disposition of final five generic Print exceptions — 19 December 2026
Read actual existing master page text from artifact 17313269425, run 50498853519. L101 original model ends with 00100011 (35); L111 shows all insertions and final [1,3,4,5,7]; L124 and L151 include all four test categories. The three exam pairs match the current source in all four editions. L114 existing Code First and three shorter exam questions/answers are intentionally separate for retention purposes, but do not match today's classroom bank; no evidence that the current generic preview can print the larger tasks without truncation. Preserve all five published originals as explicitly recorded Print-specific exceptions with SHA-256, path, lesson identity and no automatic replacement; `j277-print-retained-editions.json`. Enforce exact retained-file identity and recorded exam-source relationship in the Print audit. This is a controlled fallback, not a claim of fully database-generated content or teacher approval. 131 eligible automated passes, five existing editions retained, three earlier renderer paths still pending. Latest delivery-cascade timed out on 048 separate-guided flag after previous all-green run; no code or renderer changed in this Print-only checkpoint. Main remains unchanged. Next: reconcile with main and final combined regression, retain original editions for other unresolved legacy paths rather than expanding scope without approval.

### Main reconciliation candidate — 19 December 2026
Retained-edition Print checks passed in run 50499433090: 131 regenerated passes, five protected original editions, three earlier-renderer paths retained outside the batch. Three prior 048 timeouts after earlier green runs motivate a deterministic intercepted database fixture built directly from the exact checked-out CSV (same mutation and full stage/visual/default parity assertions). Assert the intercepted request happened and collect error diagnostics; no production code change or weakened content check. Reconciliation: compared full blob trees against common ancestor 3e68d4abef3c91de116035710392e77973fea712; 58 integration changes and 10 main changes, zero overlaps. Carry the 10 exact main blobs into the development tree; two-parent merge commit with original branch 994304f1f8efdeebcccf4eb6f6a91a5b31eedbb4 and main 28e29cdc07925502a297973edd11b9146f75ef17. No changes to main or deployment. Combined-flag, reconciled regression and explicit teacher approval remain release gates.

### Reconciled regression corrections — 19 December 2026
Run 50499915967: classroom, Catch Up, Print passed. Native failed only at the frozen rollout classification after main's visual inventory changes; delivery cascade 048 requested its intercepted source but timed out waiting for the status marker. Inspection shows `renderLesson` calls `document.open/write/close` after setting the marker on the temporary document. Move both successful core/guided markers to the actual rendered document, retaining existing content and default-route behavior. Recalculate only the `visuals` fields in the classification from the exact reconciled CSVs: 2453 J277 visual occurrences, 1312 phase coverage records, 17 changed lesson counts/types (034, 061, 081, 088, 093, 096, 102, 103, 108, 125, 126, 136, 138, 139, 152, 154, 162); no other classification fields or source CSV changes. Add a representative combined-flags browser case for 048 and assert default isolation. Pending validation, no release.

### Combined adapter source ordering — 19 December 2026
Run 50501444382: native, classroom, Catch Up and Print passed. Individual guided browser regression passed; combined 048 timed out. Inspection confirmed the loader previously appended retrieval-bank teaching additions before validating the core owner shape; nine registered routes contain such an independent addition (026, 029, 034, 048, 052, 053, 054, 070, 071). Apply central core against the original JSON owner, then retain the existing retrieval bank append; do not loosen shape checks or modify teaching content. Add all 139 baseline checks and nine targeted core mutation checks for supplementary teaching, plus actual combined 048 browser concept parity. No default-route content change or release. Pending final regression.

### Final combined content parity check — 19 December 2026
Run 50502351969 passed native, classroom, Catch Up and Print. Combined 048 now successfully rendered with both core/guided markers, all five stages and the original supplementary diagram/teaching text; the new browser assertion compared temporary redundant `.nl-stage-count` text before/after the shared controller removed it. The log shows every teaching title, explanation and diagram text is identical, with only `1 of 5` ... `5 of 5` differing. Compare complete stage text (including primary step label, heading, explanation and visual text) while removing only the transient duplicate counter from both snapshots; keep guided stage, visual and default isolation assertions. Test-only correction; no runtime change. Final CI still required, no live deployment.
