# Pedagogical progression audit — J277 / H446

Started 2026-12-03. Status: Batch 01 source audit complete; proposed corrections awaiting approval. No teaching, visual or technical files changed.

## Locked scope and workflow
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
