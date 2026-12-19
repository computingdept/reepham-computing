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
