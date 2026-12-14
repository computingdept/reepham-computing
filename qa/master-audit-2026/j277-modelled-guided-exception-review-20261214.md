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
