# Pedagogical progression audit — J277 / H446

Started 2026-12-03. Current status: whole-course J277 I Do / We Do audit underway (14 December update below). Earlier batch records are historical.

## Current agreed plan — 14 December 2026

**Active workstream:** J277 I Do and We Do, together, across all 164 lesson slots. H446 follows as a separate whole-course pass. This supersedes the 3 December small-batch and intermediate-approval workflow below; historical findings are retained as evidence, not automatic instructions to edit.

### Phase status

| Phase | Current position | Central database |
|---|---|---|
| Do Now | Standardised; approved visual/technical reference | `do_now.csv` |
| Objectives | Standardised | `objectives.csv` |
| New Learning | Conceptual pass and sampled browser QA complete; live deployment sign-off pending | `new_learning.csv` |
| I Do | Existing content; whole-course audit started | `i_do.csv` planned |
| We Do | Existing content; audit alongside I Do | `we_do.csv` planned |
| You Do | Protected; separate later project | Planned |
| Key Vocabulary | Standardised | `vocabulary.csv` |
| Exit Ticket | Existing content; final alignment audit later | `exit_tickets.csv` |

New Learning database checkpoint: [6709a2c](https://github.com/computingdept/reepham-computing/commit/6709a2c253aaacb3077bed03d7db51b2fc34d5c1), 2,042 records covering 484 slots (J277 664 records/164 slots; H446 1,378 records/320 slots, including protected sessions). [Focused New Learning browser run](https://github.com/computingdept/reepham-computing/actions/runs/49289853801): 86/86 checks across 43 sampled lessons at two classroom resolutions. Live deployment still unverified; teacher observed four stages in H446 013 whereas main contains three. Keep this distinct from source/browser QA.

### Governing audit rules

- Presumption of retention: retain accurate, appropriately scoped, aligned examples; refine or replace only for a specific evidenced defect. No target number of changes.
- Do Now (especially Q4 worked answers) is the approved **visual and technical reference**, not You Do. Prefer its tested code steppers, line highlights, trace tables (including output), binary/hex grids, searching/sorting diagrams, logic gates/truth tables, flowcharts, enlargement and fixed navigation when a component actually needs improvement. Preserve already satisfactory components.
- Objectives, Key Vocabulary and New Learning are the pedagogical reference. OCR J277/H446 specification and examination evidence set the scope. Use OCR ERL for J277 programming models and C# for H446.
- New Learning explains the concept; I Do models a complete method; We Do applies it with progressively reduced support using a different example. Reinforce the same concepts without repeating a complete worked question/solution from New Learning or exposing the independent answer.
- You Do stays unchanged and is reviewed separately later. Do not reopen Do Now, Objectives, Vocabulary or New Learning in this pass; record dependencies for review if necessary.
- Audit the actual rendered model/guided examples, including codeModelling overrides, legacy HTML, early lesson adapters and Skills Builder integrations. Do not classify a lesson solely from fallback JSON or a lexical match. Record protected assessment/revision exceptions explicitly.
- Whole-course evidence gathering first, then review genuine exceptions (retain/refine/replace), targeted corrections and separate I Do/We Do database extraction, followed by classroom regression. No intermediate teacher approvals required; representative classroom review at the end. Automated flags are candidates, not verified defects or proof of OCR coverage.

### J277 audit checkpoint

- Initial reference tables and source routing inspected: 164 lesson slots, 490 objective rows, 664 New Learning rows. 152 distinct source paths in the objectives index; actual rendered overrides must be respected.
- Read-only audit script [28e1f92](https://github.com/computingdept/reepham-computing/commit/28e1f9210876c521474bebe787da54ef52e30790); workflow [74a016f](https://github.com/computingdept/reepham-computing/commit/74a016fd35af7c999ff3c71ca2d6fd8b4c403a50). [First whole-course run](https://github.com/computingdept/reepham-computing/actions/runs/49294454000) at this checkpoint: shards 1 and 3 completed (82 slots, 81 with no automated flag, one review candidate); shard 0 in progress; shard 2 failed during browser installation, not lesson validation. These are preliminary results only.
- No I Do/We Do lesson content changes have been made in the new pass; no shared CSS/JS or You Do changes. Review candidates and validate remaining slots before drawing conclusions. I Do and We Do central tables not yet created.

### J277 source-review checkpoint — 14 December (continued)

Reviewed 22 individual lesson data sources: 051–061 (excluding no slots), 063–068 and 096–100; comparison against objectives, New Learning, active codeModelling where present, and guided prompts. Review is provisional where a Skills Builder integration can change the rendered guided task.

| Lesson | Evidence and disposition |
|---|---|
| 068 | Retain. Automated shared-data flag is the 2×2 array declaration, not a duplicate question: Mia/9C, Ava/Blue and Leo/Gold are different scenarios. Common dimensions and indexing are deliberate reinforcement. |
| 051, 055, 057, 058 | Retain existing authored code examples provisionally: distinct contexts, correct sequence/selection/iteration patterns and progressive support. Confirm any active guided override in browser evidence. |
| 053 | Review objective coverage: current active helmet-hire model demonstrates casting and arithmetic but not MOD, DIV, exponentiation or comparison. Check actual guided Skills Builder content before choosing the smallest corrective action. |
| 056 | Review nested-selection coverage: active I Do and both guided code examples use ELSEIF chains; objective also requires nested selection. Retain the existing chain model; consider a genuinely different nested guided example, subject to actual browser evidence. |
| 060 | Review nested-loop coverage: the model and guided examples use one loop containing selection, while the objective includes nested loops. Preserve the working counting examples; verify independent requirements and consider a targeted guided example. |
| 052, 054, 059, 061, 063–067 | Inspect objective coverage and actual guided task before altering stored models (constants, NOT, trace-table practice, nested debugging, strings/length, validation, arrays and traversal/update). Source fields alone do not establish a defect. |
| 096–100 | Revisited historical proposals. Preserve the existing accurate worked scenarios; check whether staged guidance already addresses the old concerns. 099 has unit-conversion model and guided bits/bytes/file capacity; 100 has binary-to-denary model and guided reverse conversion/range. Distinct examples are not duplicates; do not automatically apply old preview proposals. |

Automated run 49294454000: two shards completed (82 slots; 81 no automated flags, one now explained). Shard 0 still running at the time of check; shard 2 installation failed. Attempt to rerun just shard 2 was rejected (HTTP 403: parent run already running). Retry after run completes. No teaching files edited; do not claim complete semantic audit or database consolidation yet.

### Completion gate and progress — 14 December

J277 is not complete until all 164 slots have a recorded retain/refine/replace/protected decision with evidence for objective alignment, OCR scope/language, distinct worked and guided examples, appropriate scaffolding and visual presentation. Check actual rendered overrides; automated screening alone does not meet the semantic gate. Record any remaining exceptions explicitly. Validate affected lesson phases and representative classroom navigation/reveals, verify protected phases are unchanged, and commit separate `i_do.csv` and `we_do.csv` with source traceability. Live deployment/classroom sign-off is a separate gate. Report counts for reviewed, retained, refined, replaced, protected and unresolved, without double-counting.

- Automated screening: 123/164 slots accounted for (120 no automated flag, two review candidates, one protected). Shard 2 retry accepted after original run completed: [run 49294454000](https://github.com/computingdept/reepham-computing/actions/runs/49294454000).
- Lesson 068: retain, shared dimensions are intentional.
- Lesson 001: confirmed exact New Learning/We Do duplicate conversion of 154. Changed only guided practice 3 to 169 (128 + 32 + 8 + 1 = 10101001); source arithmetic validated, browser recheck pending. [Commit 4d75256](https://github.com/computingdept/reepham-computing/commit/4d7525659af5dfe791a6d70d691f0d4bd180b21b). No New Learning, I Do, You Do, CSS, JS or diagram changes.
- Pending: semantic review of remaining sources and active guided overrides; decision ledger and central phase tables not yet complete.

### J277 second correction checkpoint — 14 December

All four initial browser audit shards have now completed successfully: 164/164 slots, 160 with no automated flags, 3 candidates (001, 068, 115), 1 protected (113). [Evidence](https://github.com/computingdept/reepham-computing/actions/runs/49294454000). These are screening results, not proof of complete pedagogical/specification alignment.

- 001: previous 154→169 guided correction retained; regression assertion added.
- 068: retained; array dimensions are not a repeated worked example.
- 115: changed I Do from pupils[0,1] (Ada, duplicated in New Learning) to pupils[1,2] (43, stored as text). Reused the existing staged table SVG geometry with updated row/column focus; retained the guided target pupils[2,1]. [5cb5c06](https://github.com/computingdept/reepham-computing/commit/5cb5c062cc1333b36096e4bc164fa2b0d60bde4c).
- 056: retained I Do and first guided ELSEIF example; replaced second similar age-band question with nested age/membership selection, addressing the objective and preparing pupils for the independent nested-selection question. [c480574](https://github.com/computingdept/reepham-computing/commit/c480574cc88fc1335f5fcd3a9c66ea45f05c6e01).
- 060: retained I Do and first guided counting example; replaced second similar counting example with two nested FOR loops (2 teams × 3 games) and selection. Six example scores yield count 4. [05a57e8](https://github.com/computingdept/reepham-computing/commit/05a57e85f09683d1571915fb2ae387a5abe7e1e9).
- 053: existing active Skills Builder guided configuration explicitly models DIV and checks MOD. Retain the existing helmet model for now; verify remaining comparison/exponentiation application in the wider lesson before deciding whether a further correction is justified.

Four lessons changed in total (001, 056, 060, 115); no other phase fields or shared renderer/CSS edits. All JSON changes structurally verified against original, targeted rendered regression assertions added [39df340](https://github.com/computingdept/reepham-computing/commit/39df3403bf63cf44017bf2fef4de73fbc96baba6); latest validation running. The audit workflow now also builds a compact 164-slot semantic-review evidence ledger from actual rendered lesson reports [bebf0c0](https://github.com/computingdept/reepham-computing/commit/bebf0c03fdd117907ff6eaca31fb328c232c43eb). The ledger records pending semantic decisions, not automatic approval. Database tables and final review remain outstanding.

---

## Historical locked scope and workflow (3 December; superseded)
- Audit I Do, We Do and You Do together, against the lesson objectives. Read source text, worked steps, guided prompts and independent questions/answers; check shared content overrides.
- I Do: teacher models the method and explains decisions. We Do: closely related but different example, active student responses before staged reveal. You Do: independent application, with retrieval/Code First retained.
- One year group per batch; first five lessons, then at most ten. Audit → report → approve → implement → verify/commit. Leave green content alone; no lesson edits during audit.
- Presentation and SVG/animation issues go into separate backlogs. No CSS/JS or diagram edits in this audit. Flag content dependencies if changes would affect an approved visual; do not silently redesign.
- Order: J277 Year 11, H446 Year 13, J277 Year 10, H446 Year 12. Assessment-only lessons excluded/recorded explicitly.
- Ratings: G = acceptable, A = improvement, R = substantive gap. Source inspection is not browser/classroom verification.

## Batch 01 — J277 Year 11, 096–100

| Lesson | I Do | We Do | You Do | Overall | Finding and proposed correction | Status |
|---|---|---|---|---|---|---|
| 096 Primary Storage | A | A | G | A | Model three separate feature→purpose/effect explanations and a defensible marking breakdown; guided short prompts before a complete explanation. | Awaiting approval |
| 097 Virtual Memory | G | A | G | A | Keep worked example. Break the guided answer into RAM demand → secondary storage → page movement → speed consequence; then fade prompts. | Awaiting approval |
| 098 Secondary Storage | G | A | G | A | Keep photographer worked example. Guide one archive decision via requirement → technology → reason/trade-off. Fade support on later examples. | Awaiting approval |
| 099 Storage Units | R | A | G | R | I Do only models decimal conversion; guided/independent practice also assesses bit/byte conversions and file capacity. Model a coherent capacity problem incorporating both factors; ensure reverse bit/byte direction is explicit. | Awaiting approval |
| 100 Binary and Denary | R | A | G | R | I Do models binary→denary only. We Do/You Do additionally require denary→binary and range. Model reverse method explicitly and guide both directions with a new value. | Awaiting approval |

Sources: lessons/j277/autumn2-096.json through autumn2-100.json, autumn2-rebuilt.js, code-first-master-20261021.json (main). Source We Do text contains guidance and full answers; renderer may reveal differently by lesson type, so actual classroom answer visibility/visual dependencies require verification. Current Code First bank overrides embedded tasks; retain central bank. Lesson 100 previous-question fallback uses earlier lesson retrieval. Current exam questions are labelled original OCR-style practice, not verified past-paper items.

## Separate backlogs
Presentation: not assessed in batch 01.
SVG/animation: not assessed in batch 01; if I Do examples change, check existing visual consistency before implementation.

## Next checkpoint
Approve or amend Batch 01 proposals before lesson changes. Next audit batch after closing Batch 01: J277 Year 11 101–105. No H446 lessons audited in this batch.

## Batch 01 preview — awaiting visual/pedagogical approval

Preview committed separately: `7349027cb41d0f9253f103f407e941e42b7c6c7c`. Open `http://localhost:8001/lessons/j277/pedagogy-preview/index.html?lesson=096#i-do` (change lesson to 097–100). Uses the existing classroom renderer with preview-only lesson text patches; ordinary lesson data, CSS, JS and SVG files unchanged. 096 revises I Do and We Do; 097–098 revise We Do only; 099–100 revise I Do and We Do. You Do unchanged. Stage counts/source integration checked, browser verification outstanding. Lesson 099 reuses its final conversion artwork for the extra file-count step; 100 existing diagrams may not illustrate reverse/range work, and existing guided visuals may show answers before the prompts. Record these as visual dependencies for separate review. Do not merge preview text into production lesson JSON until teacher approves. Next: local review of these five lessons; no further batches yet.
