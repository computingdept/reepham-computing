# J277 I Do / We Do — exception review, 14 December 2026

Evidence: `j277-modelled-guided-review.csv` at checkpoint `254b81f9ce8ac4f307431d68c2853bc403121b67`. All 164 lesson slots represented: 160 without automated flags, three review candidates, one protected (113). Absence of an automated flag is not semantic sign-off.

| Lesson | Disposition | Evidence / next check |
| --- | --- | --- |
| 065 | Source correction applied; render pending | Existing authored guided coding asks pupils to read and update library loans. The skill pilot replaced it with a read-only array trace. Set `preserve:true` with a class check to keep the authored model and append skill practice. Verify outputs 2 then 4. |
| 068 | Shared-number flag dismissed | I Do uses Mia / 9C; We Do uses Ava / Blue and Leo / Gold. Matching 2×2 dimensions support transfer rather than repeating the question. No lesson change needed. |
| 075 | Source correction applied; render pending | Authored guided model builds username/password authentication, but the pilot replaced it with a PIN trace. Preserve the authored model and append skill practice. Verify Accepted/Rejected cases. |
| 113 | Protected | Leave synoptic revision unchanged. |

Targeted renderer commit: `6b91ce8972138205d91e71b1716fdf3bdd10c753`. No changes to authored lesson objectives, New Learning, I Do, or You Do. Only two pilot configuration entries changed.

The existing rendered review CSV and central I Do / We Do tables remain historical evidence until the corrected lessons are rendered and the affected rows regenerated. Do not mark them verified based on source inspection alone. Full objective-by-objective semantic review and classroom display checks remain outstanding; do not reopen otherwise satisfactory lessons merely to standardise wording.

## Follow-up: authored coding versus trace-only guided practice

A cross-course screen of the 164 captured rows found seven cases where I Do had a coding scaffold but We Do consisted entirely of skill examples. 065 and 075 were addressed above. Source inspection identified four more authored We Do sets hidden by the skill pilot; these have been restored through the existing preserve mechanism in commit `1407efb45ab7ea8d304e02d9821d9a9e4a7d9ba9`:

| Lesson | Restored pupil activity |
| --- | --- |
| 019 | Write input/output programs, with progressively less scaffold. |
| 051 | Write quantity/price programs rather than only tracing preassigned values. |
| 052 | Input, update and output variables in different contexts. |
| 055 | Construct and test IF/ELSE price selection. |

066 has no authored coding We Do; its existing skill trace genuinely models array traversal and accumulation. Retain it for now; check whether guided array updates and average calculation are adequately covered elsewhere in the lesson. No claim of full objective coverage yet.

The four restored activities require fresh browser verification and updated rendered evidence/database records. The original skill links remain appended to their authored examples. No other phase or lesson content changed in this batch.

## 066 follow-up: objective coverage

Source inspection confirmed that the skill-only guided activity did not explicitly require pupils to update an array element and calculate the mean. The Code First activity does cover these actions, but cannot substitute for guided instruction. Added one guided ERL program correcting the second reading of [12, 15, 17, 16] to 19 and calculating the mean (64 / 4 = 16). The existing array skill is supplementary via preserve:true. I Do retains the existing progressive accumulation structure but uses distinct data [6, 3, 8, 5, 2], total 24, avoiding the example data in New Learning. Added regression assertions; not yet executed in a browser. No New Learning, objectives, vocabulary, You Do or H446 changes. The rendered evidence and central phase tables must be refreshed before sign-off.

### Targeted browser regression gate

Added explicit checks for the restored authored We Do examples in 019, 051, 052 and 055, supplementing the existing 065/075 checks and new 066 checks. The audit accepts a QA_LESSONS filter and writes targeted output separately, preserving the whole-course historical capture. With the current checkout served locally, run:

```sh
QA_ORIGIN=http://127.0.0.1:8000 QA_LESSONS=019,051,052,055,065,066,075 node qa/master-audit-2026/j277-modelled-guided-audit.cjs
```

Do not regenerate or certify rendered database records until actual browser evidence is available. Full semantic review remains separate.

## Refreshed whole-course evidence and further dispositions

The consolidated rendered capture at 8bc5536e51bf97aa92db06b3ddb82627d1326543, source fe14c7c5422ed30647084fdfa562c8f8df8cdfd0, covers 164 lesson slots: 157 without automated flags, six flagged, one protected. The core guided coding activities in 019, 051, 052, 055, 065, 066 and 075 were present. 066 includes the independent array update and mean, plus the supplementary skill. Supplementary skill slides were not captured for 052, 055 and 065; the source configurations have preserve, URL, check and answer, so do not rewrite the core models. Investigate rendering/installation separately before claiming all supplementary links are present.

- 063 and 072: browser evidence confirms authored code-writing tasks were overridden by skills traces. Restore via existing preserve mechanism; keep skills supplementary. 064 already showed its authored activity but had a non-preserve configuration; explicitly preserve it to avoid replacement. All three now require fresh rendering.
- 067 and 068: matching array dimensions are declarations, not duplicated task data. 067 uses theatre seats for the teacher model and a numeric grid for guided trace; 068 uses different pupil/member records. Dismiss these two flags semantically; do not alter the examples simply to evade matching dimensions.
- 113 remains protected.

No changes to New Learning or shared layout/stepper code; renderer edits are limited to three We Do pilot entries. The refreshed database remains evidence of the preceding render, not verification of these new edits.

## Year 11 practical transfer review

Confirmed five cases in which the existing I Do includes actual OCR ERL but the guided answer is only a prose plan or fault description. Preserve the I Do and the original guided scenario where appropriate, using the existing persistent-code We Do component to expose the complete ERL progressively. 128: array update/count and valid indices; 131: inclusive FOR boundary; 150: input and count passes; 160: stored array count (distinct from 150 input task); 162: threshold bug and boundary retest. Expected outputs checked by inspection, browser regressions added but not run. 130 retains deliberate same-dataset SQL/ERL comparison with changed filter; separate file/string coverage belongs to the wider objective review. No other phases changed.

## Latest rendered evidence and targeted transfer improvements

The refreshed audit at d2a12c8645bcbdddcedff91b3f3fb5e1bc6cc83e covers 164 slots (158 without automated flags, five review candidates, one protected). All five recent Year 11 code models and restored 063/072 guided tasks are present. Four supplementary skill flags (051, 052, 064, 066) fluctuate between captures; 068 is a known dimension-only match. Added a page-ready and skill-installation wait to distinguish early capture from actual installation failure; this is a hypothesis, not a verified fix. Added seven guided tasks for confirmed practical-transfer gaps: 067 two-dimensional grid update, 069 constructing a function, 074 random selection, 080 trace and repair, 117 file write, 119 random iteration/selection, 122 authentication. Reused the existing code modelling component and retained skills links; only three We Do pilot configurations changed. The existing I Do models remain unchanged. 071 array-return objective requires separate specification/coverage review rather than adding unverified syntax. All new changes require rendered validation and database regeneration. New Learning and other phases frozen.

## Scope freeze and latest rendered review

User decision: Skills Builder refresh is deferred until the lesson phase databases are finalised. Supplementary skill installation and availability are not I Do/We Do completion criteria; existing links stay. Latest rendered capture 845f20e4219869a65bbf10d39aff02da8cc9f521 (source 1a10298c9db87f7da71f9a3a237f6955a665c8e7) covers all 164 slots: 162 no automated flags, 067 flagged solely for shared array dimensions [2,3], 113 protected. Dimension equality is not repeated task data: 067 teacher model uses theatre seats, guided uses numerical grid. Suppress only this known false positive and the previously reviewed 068 [2,2] match; leave general duplicate detection intact. Removed supplementary skill checks/waits from regression gate, not the activities themselves.

Prompt-level review identified five additional existing authored code-writing tasks overridden by trace-only guided activities: 020 assignment, 053 arithmetic/casting, 057 FOR, 058 WHILE, 068 records/arrays. Restore the existing authored activities through the established We Do preserve mechanism, keep links, add content regressions. No new examples or changes to I Do, other lesson phases, layout or stepper. Fresh rendering and database sync required. This is not a full semantic sign-off.

## Full-course rendered evidence and final-answer screening

Latest capture 5deb119b76a78092d0a50c64e15e98185bb961f7 (source 857d0d042248a3cd5adbaea2ff3747cb388a7425): 163 lessons with no automated flags, one protected (113). Reviewed the captured I Do and We Do prompts and final answers for all lesson slots, without reopening New Learning or the deferred Skills Builder. Seven final guided answer stages across 082–086 displayed [object Object]. The authored marking-point answers already exist in w; copy these into the relevant wSteps instead of passing a diagram object as explanation. Existing visual configurations retained; these require classroom visual review. 106: independent guided test inputs 105 then 60, with the existing staged SVG updated consistently; 107: add omitted print(total) to guided prompt. Regression assertions added. 020 final alternate input of 10 is an explicitly labelled additional test, not an incorrect initial solution. Same table reuse with different queries/coordinates (115/118/130) is purposeful. The 071 array-return objective remains a specification/coverage review item; no unverified syntax added. This is a prompt/final-answer screen, not exhaustive objective-by-objective or screenshot sign-off. Fresh rendered capture and database regeneration still needed after these source changes. No other phase changed.
