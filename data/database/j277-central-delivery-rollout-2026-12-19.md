# J277 central delivery rollout — inventory baseline, 19 December 2026

Read-only preflight at 3e68d4abef3c91de116035710392e77973fea712. Counts are existing records, not validated delivery or newly approved content. No default activation, curriculum edits, visual replacements or PDF publication.

| Register | J277 rows | Distinct lesson IDs |
|---|---:|---:|
| lessons.csv | 164 | 164 |
| catchup.csv | 820 | 164 |
| objectives.csv | 490 | 164 |
| new_learning.csv | 664 | 164 |
| vocabulary.csv | 698 | 164 |
| do_now.csv | 656 | 164 |
| i_do.csv | 735 | 164 |
| we_do.csv | 1,136 | 164 |
| visual_assets.csv | 2,471 | 163 |
| visual_assets_coverage.csv | 1,312 | 164 |

All 164 lesson routes are mapped. All have records in objectives, new learning, vocabulary, Do Now, I Do and We Do. Nine protected Catch Up lessons must retain existing routes: 018, 035, 050, 094, 113, 120, 143, 156, 157.

Visual occurrence classifications: 828 staged SVG, 907 static SVG, 483 interactive steppers, 129 external SVG, 78 trace tables, 45 terminal simulations, 1 animated SVG. Coverage rows: 1,304 captured DOM; 8 protected or nonstandard. These are capture evidence, not a count of unique reusable source assets or complete interaction states. Preserve distinct placements and original authoring owners.

Q4 records: 147 worked answers, 17 authored fallbacks. No broad replacement of existing renderer formats. L155 uses a specific two-step worked answer; other formats require their own adapter checks.

Rollout gates:
1. L155 final visual registration regression and main merge first.
2. Construct a per-lesson, per-phase reconciliation report from original owner paths and exact IDs; distinguish mapped, compatible, specialist, protected, unresolved and approved states.
3. Select one representative lesson from each existing delivery/renderer family, not a random batch. Validate exact content, existing markup/visual behaviour, point/banded marking, Learn mastery and Print layout. Keep specialist and protected routes separate.
4. Expand compatible families in small isolated batches; no silent fallback, no broad flag removal, no rewriting of verified answers, no automatic publication.
5. Validate J277 before H446 rollout; log unresolved relationships and teacher approvals.

L155 is the only full central-delivery pilot at this point; broader existing Learn previews do not constitute full rollout. Assessment placement and exit ticket source reconciliation remain explicit work items.

## Delivery-family classification

The per-lesson metadata register records exact authoring paths, I Do/We Do stage and example counts, code presence, existing Q4 renderer signature, visual occurrence categories and assessment candidate IDs/approval/visual decisions. It contains no duplicated teaching prompts, answers or artwork. Classification groups (mutually exclusive; protected routes take precedence):

- authored_learn: 29
- generated_erl_execution: 50
- generated_fallback_q4: 7
- generated_specialist_widget: 10
- generated_worked_stepper: 58
- protected: 9
- validated_pilot: 1

30 distinct Q4 structural signatures. First candidate IDs are inventory examples, not approval or proof of compatibility. Before selecting representative lessons, compare exact authored source fields and live renderer output. Reproducible native inventory verifier checks the register against the current source snapshot, without publication or changes to any curriculum records. L155 pilot merged in PR #185; this branch remains isolated.

## L032 representative preflight — Firewalls and Network Security

This candidate is not a clone of L155. Exact owner inspection:
- Objectives (3), New Learning (4), vocabulary (4) match the current lesson JSON verbatim. I Do has one model with four stages; row prompt is the authored title + question and row stage text is the authored heading + explanation. Retain headings, marks and topic-specific generated visual.
- Q3 is a two-step mesh illustration (simple-diagram reveal 1/2). Q4 is a DNS two-step worked answer (comparison-table, network-process, text). Both central records' question, worked structure and source references match the existing reviewed Q3/Q4 bank. Q3 final value is a shorter display label, not identical to the stored answer; preserve both. Reuse existing validWorked/replaceWorkedDoNow and navigation, not L155's code-only projection.
- Classroom We Do is p1:security:firewalls in assets/j277/we-do-skills.js, installed by the lesson loader. The rendered we_do.csv capture includes the skills builder, not the three original guided examples in autumn2-032.json. Learn's first original guided example is intentionally different. Do not replace either with the other. Retain current skill variant and authored source, separately reference both when later reconciled.
- Assessment map is unmapped, teacher_approved false. Code First master 032 is authoritative for the current classroom. Captured You Do J277-032-YD-02 is previous lesson retrieval (3 marks), YD-03/04/05 are authored exam questions (2/4/6 marks) in lesson JSON. Keep the existing source/marks; no new bank question identities or invented OCR provenance.
- Ten visual occurrences: Q3 stepper with nested mesh SVG, Q4 stepper, four generated New Learning SVGs, one generated I Do SVG, two generated You Do SVGs. The authored data is diagram specifications, not inline SVG strings. Exact label and spec references required, including nested visual/widget relationship. Classroom only; no inferred Learn/Print visual consumption.
- Exit ticket summary status proposed, not equivalent to the existing true/false prompt. Keep separate.
- First adapter gate: exact read-only source/renderer preflight for core content, I Do and Q3/Q4. No classroom or Learn/Print activation until a representative browser/print check is designed and passed. Skill and assessment remain separately scoped.

### L032 core/model connection — 19 December 2026
Run 50472707273 passed all five jobs, including L032 preflight and 164-lesson classification. Connect opt-in L032 objectives, knowledge, vocabulary and I Do model to classroom and Learn via shared selection; validate authored model headings, exact row identity and retained visual slots. Keep specialist classroom We Do, independent Learn We Do, retrieval renderer, assessment, visual ownership and exit content unchanged. Add native parity/mutation checks and browser I Do stage mutation in both routes; no Print wiring or main merge. Only L032 opted in with central-delivery=1 (Learn also requires existing curriculum/central-question flags). Latest validation pending.

### Bulk core migration approach — 19 December 2026
L032 opt-in Lesson/Learn connection passed all five jobs in run 50474305685. Stop one-lesson-at-a-time migration. First batch: objectives, New Learning, vocabulary across all 164 J277 lessons. Native scan reads every original JSON owner (from exact classification paths), compares exact table values/order/source paths per component, protects nine existing routes, and records non-JSON/owner/content exceptions. No guessed eligibility, no automatic rewriting. Generic adapter exercises one in-memory text mutation for every matched lesson/component, requiring all other authored fields to remain identical. Stage titles and vocabulary term identity changes are held for review. Audit output is a CI artifact, not activation or published content. After report, register verified compatible placements in bulk; separate renderer families and Learn/Print delivery gates remain explicit.

### Bulk core register and opt-in classroom connection — 19 December 2026
Run 50474912514 passed all five jobs. The downloaded native report confirms objectives 153 exact/9 protected/2 review, New Learning 151/9/4, vocabulary 153/9/2; 457/457 isolated component mutations. 151 lessons match all three; 139 use the Autumn2 renderer. Persist exact 139 identities and stage/term/objective counts from the validated artifact (no duplicate teaching content); native tests compare every registered relationship to the current audited owner. New central-core=1 classroom preview only: all three core tables for the registered IDs, unchanged layouts, all other IDs retain existing delivery. 12 fully matched separate-renderer lessons held for adapter, 001/002 non-JSON, 004/009 New Learning source-path discrepancy, nine protected routes unchanged. Four representative browser mutation/default-route checks, latest validation pending. Existing L032/L155 central-delivery previews retain their existing paths. Learn and Print bulk wiring remain separate; no main merge or publication.

### Bulk Learn and Print core connection — 19 December 2026
Run 50475662997 classroom cascade passed representative 003/031/100/164 central objective mutations and ordinary route isolation; Print pilot, classroom and Catch Up jobs also passed, native still pending at inspection. Rechecked the downloaded run 50474912514 artifact: all 139 IDs and counts match the registered cohort; 001/002 and 004/009 exceptions correct. Extend the generated Learn route (126 lessons) behind curriculum=1&central-question=1&central-core=1: use the existing shared selection and verify exact register parity; retain all other activities and mastery. Authored Learn retains its existing exact mapping adapter. Add a Node review-only export using the same core registry, then existing Gold PDF renderer for 136 eligible lesson IDs (003/019/020 earlier renderer pending). Preserve additional teaching-bank content, tasks, answers, assessment and layout; report overflow and source mismatches, never publish. Automated bulk Print is review-only, not full central lesson approval. Latest validation pending.

### Bulk retrieval — 19 December 2026
Runs 50475662997 and 50475933649 completed all five jobs successfully. Core Print review generated 136 booklets: 108 automated passes, 28 review-required, 3 earlier renderer pending. All 656 J277 retrieval records reconciled against published Q1/Q2 and reviewed Q3/Q4 source snapshots and original authored fallbacks. 328 published-bank + 265 reviewed replacements = 593 central projections; 46 authored Q3 fallbacks and 17 protected Q4 records remain original. 181 worked answers retain exact nested steps, resources, execution frames and structured tests (L129 scalar answer deliberately blank). Opt-in central-do-now=1 adapter feeds existing shared Q1/Q2/Q34 renderers and ERL stepper using one central CSV fetch; preserve existing sequence/format checks, H446 and normal routes. Added full native bank equality and renderer acceptance tests and representative real browser mutations for Q1/Q2, Q3 mesh, Q4 DNS and L129 ERL. Latest CI pending. Learn and Print retrieval coverage remain separately mapped; do not flatten rich worked answers or release booklets automatically.

### Retrieval validation correction and delivery coverage — 19 December 2026
Run 50477522857: classroom, Catch Up, Print and actual delivery cascade jobs passed; native retrieval test failed only at an incorrect L129 execution-frame count (expected 19, actual 20). Correct the assertion to match the original unchanged record. Full bank equality and existing renderer acceptance reached this assertion successfully. All 656 retrieval rows accounted for in Learn: 389 already registered (310 Q1/Q2 and 79 text Q3), 180 worked records awaiting a suitable independent-learning projection, 51 authored fallback records retained and 36 protected slots unchanged. The existing L155 Q4 opt-in is separate from the broader register. Do not convert worked records to generic distractors or remove their visual/code content. Extend existing 136 Gold Print review editions using the exact same registered Q1/Q2 and eligible text Q3 identities and existing connect() adapter; retain original Q4 and other unregistered questions. Source hashes cover retrieval and Catch Up register; report actual PDF exceptions separately. No default activation or publication. Latest CI pending.

### Bulk I Do and We Do — 19 December 2026
Run 50478670285 passed all five jobs. Do Now: 656 reconciled, 593 classroom projections, 63 retained fallbacks; 389 existing Learn references, 343 Print retrieval placements in 136 review booklets. Print remains 108 automated passes, 28 review-required, 3 earlier renderer pending. Start bulk example owner reconciliation (735 I Do, 1,136 We Do). Group by existing exact lesson/example/stage keys. Strict text-and-diagram matches require the authored question/title/heading/body and guided final answer to match every captured row. Separate code models, skills runtime, protected lessons and alternate renderers; no guess from rendered concatenation, no formatting changes, no code rewriting. Native regression checks full original lesson equality and every matched stage mutation (including final guided answer dependencies) across the whole course. Output a review-only placement report with all exceptions. Latest CI pending; no route activation in this checkpoint.

### Skills Builder owner audit — 19 December 2026
Run 50479492962: four regression jobs passed; native bulk example result not yet available at inspection. Read the actual shared classroom skill configuration map and the older inline configurations for 001/002. 309 captured skills stages across 134 J277 lessons: 88 configurations append practice without replacing guided teaching (86 shared-loader, 2 inline), 32 replace the guided deck with existing specialist runtime, 14 earlier owner paths still require inspection. Add read-only automated owner register and exact appended-answer check; no change to skill questions, teaching, launch links or renderer. Do not activate examples until full native reconciliation passes.

### Bulk text example connection — 19 December 2026
Runs 50479492962 and 50479778891 passed all five jobs. Verified 429 I Do stages in 100 lessons, 462 guided We Do stages in 66 lessons, 891 isolated mutations; union 106 lessons. Register exact identities and stage counts extracted from native artifact 17305964395, not new teaching text. The existing authored headings retain their structural role. Opt-in central-examples=1 applies these placements in the shared classroom loader only; existing L032/L155 delivery pilot path remains unchanged. Native register equality against all 891 audited stages and browser L100 I Do/We Do mutation/default isolation/skill retention checks added. 217 matched code stages still need specialist delivery, and 88 appended skill answers matched exactly but are not yet connected. Learn/Print examples and other exceptions remain separate. Latest validation pending; no main merge or publication.

### Bulk examples regression hold — 19 December 2026
Run 50484004418 failed the earlier L155 visual isolation assertion (changed indices 0 and 4; expected 4 only), before reaching new L100 example tests. Classroom, Catch Up and Print jobs passed; native still running at inspection. Potential deferred zoom decoration race identified in the existing SVG capture routine, not yet proven. Wait for page load, zoom installation and two animation frames before both captures; preserve exact SVG comparison, save actual differing markup on failure. No renderer/content changes, no weakening of assertion. Further example rollout held pending the regression result.

### Specialist example connections — 19 December 2026
Run 50484252400 passed all five jobs, including the strict L155 visual comparison and L100 registered model/guided example cascade. Register the previously audited 217 code stages (99 I Do, 118 We Do), and 86 appended skill answers owned by the shared loader; two static inline owners remain separate. Opt-in central-specialist-examples=1 only. Connect code question/explanation fields while verifying exact existing executable code; code/trace/scaffold changes are not enabled by this adapter. Connect only the appended skill answer and retain its existing task/link/runtime. Native tests require exact original lesson parity, all 217 explanation mutations and 86 answer mutations, and exact registry equality. Browser checks L019 and L100. The explanation boundary uses existing authored stage title and must pass full parity; any mismatch blocks the batch. Latest validation pending. No published changes.

### Specialist browser regression hold — 19 December 2026
Run 50485110169: existing classroom, Catch Up, Print and earlier cascade assertions passed, but specialist L019 explanation wait timed out; native result pending at inspection. Fixed-code renderer has repeated invisible measurement spans. Scope the assertion to actual stage paragraphs and check exact text, with HTML/screenshot diagnostics on failure and explicit load-error detection. Scope L100 skill mutation to its actual captured row rather than the first matching text anywhere in the CSV. No production content or renderer changes. Specialist batch remains unvalidated pending both native and browser results.

### Verified specialist source parity and example delivery — 19 December 2026
Run 50485110169 native job passed all 217 code explanation and 86 skill answer mutation tests. Run 50485418276 browser artifact 17308617740 contains actual L019 rendered HTML showing the central changed explanation in `.nl-exec-status` and unchanged ERL code in `.nl-erl-code`, confirming the previous locator targeted the wrong renderer. Correct the browser assertion to the actual construction stepper and retain diagnostics. Also connect registered text examples to generated Learn via the existing lesson owner projection and the bulk Gold Print export; preserve independent mastery tasks, specialist content, and the existing Print page limits. Print records stage counts only for model stages within existing five-slot capacity and guided final answers, not all classroom steps. Learn counts model stages and first guided hint only. Existing pilot flags retained; new batch validation pending. No publication or content rewriting.

### Example delivery and You Do audit — 19 December 2026
Run 50485872840: Print, classroom and Catch Up jobs passed. Bulk Print emitted 343 retrieval placements and 516 supported example-stage placements in 136 review booklets (108 automated passes, 28 review required, 3 earlier renderer pending). 446 generated Learn example placements selected; representative L100 Learn mutation and 80% mastery checks passed. L019 specialist actual explanation and unchanged ERL code and L100 changed appended answer passed; last browser assertion could not find the deliberately hidden practice-slide link through the accessibility tree. Assert the DOM link's original text, href and target instead; no slide visibility change. Native result pending. Begin separate read-only bulk You Do owner audit: 775 captured occurrences across 164 lessons, 154 Code First master entries, 225 bank IDs, 72 earlier candidate placements and 225 additional Year 11 placements. Preserve capture IDs separately from question-bank IDs and existing approval gates. Marking adapter classification: Year 11 148 point configs, 4 banded configs, 73 bank-only; earlier 51 point and 21 bank-only. These counts do not grant visual/marking approval or publication. Check explicit provenance, tariffs, unique allocation and current approval states; no rewriting or activation.
