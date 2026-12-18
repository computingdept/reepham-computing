# Central question model — classroom validation and release gates
17 December 2026 | Isolated branch: `central-question-read-model-2026-12-17` | Implementation checkpoint: `4ee144d2f7684bca9c955b37413259fe728cb35b`

## Status
Architecture and existing preview-controller connections implemented; source-level validation passed. Native Node suite, real browser module execution, teacher/projector fit and release approval are **not** complete. This is a test handoff, not a release authorisation. Do not expand content, change tariffs, or merge to main to make a preview pass.

| Source-level verification | Result |
|---|---:|
| Bank primary answers | 635/635 (225 J277 + 410 H446) |
| Original lesson primary | 1/1 |
| Alternatives | 15/15 |
| Total answer output comparisons | 651/651 |
| Point / banded / unclassified bank primary routes | 361 / 34 / 240 |
| Lesson keys / You Do inventory | 484 / 1,847 |
| Indexed placement-mode relationships | 480 |
| Existing H446 detached preview modes matched | 183/183 |
| J277 candidate placement activations refused by detached placement bridge | 297/297 |
| Existing H446 point controller scope | 177 placements / 81 lessons |
| Existing J277 eligible point controller scope | 144 placements / 53 lessons |
| Existing specialist student-answer scope | 12 mode records |
| Existing alternative classroom picker | L162, two choices |

Counts are not additive classroom coverage: modes can overlap. J277 existing baseline bank substitution retains its own host/rolling guards and does not depend on the preview flag; candidate flags are not teacher approval. All eight authoritative lesson/bank/marking/mapping source blobs unchanged from C1/D1. Synthetic Science, History and Geography are fixtures only.

## 1. Native regression gate — OPEN
Run in an isolated checkout, Node 20+ (prefer current supported LTS), from repository root. Do not run a server from the live/main checkout or replace main to test.
```bash
git fetch origin central-question-read-model-2026-12-17
git worktree add --detach ../reepham-central-review origin/central-question-read-model-2026-12-17
cd ../reepham-central-review
# Bash: stop on first failure. PowerShell users should check $LASTEXITCODE after each node command.
set -e
for f in data/database/verify-central-*.mjs; do
  echo "=== $f ==="
  node "$f"
done
python -m http.server 8000
```
If port 8000 is occupied use a separate port and adjust links. The native scripts exercise Web Crypto where included. Confirm secure context (localhost) and actual module load. No automatic publish. Record Node version, commit, each result and failures.

## 2. Browser and projector gate — OPEN
All rows initially **NOT TESTED** on this branch. Prior approvals on legacy renderers do not satisfy new-route validation. Open each path on the isolated server. Compare the existing preview (remove only central-question=1), central preview, and baseline with no query flags. Disable cache with DevTools open and reload. In Network confirm the intended central module loaded successfully; in Console confirm no central fallback warning or module/hash errors. Identical appearance alone is insufficient because the legacy fallback can look identical. Test actual navigation and answer interaction.

| Priority | Lesson | Query | Expected check |
|---:|---|---|---|
| 1 | H446 070 | exam-feedback=1&central-question=1 | Q1 original ID, 3 ticks, Q2/Q3 working intact |
| 2 | H446 270 | exam-feedback=1&central-question=1 | Q4 9 marks, AO labels and levels, no individual ticks |
| 3 | H446 271 | exam-feedback=1&central-question=1 | Q1–4 marks 4/4/3/1; specifically check earlier Q2 text/fit revisit and legacy-rule override |
| 4 | J277 155 | exam-feedback=1&central-question=1 | 8-mark PEE, levels, no ticks; adjacent point-marked answers |
| 5 | J277 162 | exam-feedback=1&central-question=1 | RHS-J277-214 choice 1/2, six ticks each, no question/marking/nav movement |
| 6 | H446 182 | student-answer=1&central-question=1 | recursion trace, original trace accessible in details |
| 7 | H446 185 | student-answer=1&central-question=1 | existing data table |
| 8 | J277 100 | student-answer=1&central-question=1 | 221 to binary grid unchanged, supporting working, two excluded visual cards intact |
| 9 | J277 129 | student-answer=1&central-question=1 | OCR ERL code presentation; existing four-question review preserved if explicitly requested |
| 10 | H446 181 | student-answer=1&exam-feedback=1&central-question=1 | existing student-answer precedence |
| 11 | J277 096 | exam-feedback=1&central-question=1 | point ticks, Code First/check and seven-stage host guards |
| 12 | H446 268 | exam-feedback=1&central-question=1 | mapped prose including legacy rule, specialist table excluded |

URL pattern `http://localhost:8000/lessons/{h446|j277}/lesson-NNN/?QUERY`. Start with rows 1–5; complete all before release. Check normal screen and projector/fullscreen, zoom, wrapping, black answer ink, green ticks above anchors where applicable, existing answer lines, all marks, teacher details, no horizontal overflow, bottom navigation, and clicker forward/back/zoom after main reconciliation. Confirm no unrequested subject fixtures are exposed. Failure tests: block central module request, block source request, block required stylesheet; check exact documented legacy/original fallback and no partial H446 replacement. Check central-question=1 alone does not activate new previews. Keep protected J277 timed lessons untouched (e.g. 113). Record results rather than correcting visual issues speculatively.

## 3. Revisit register — separate content work, OPEN
Authoritative detailed queue: [exam feedback implementation](../exam-questions/exam-feedback-implementation-2026-12-16.md#classroom-integration-revisit-register--16-december-2026).
Recounted 116 rows across the historical 181–320 tables, including grouped ranges:
- 53 specialist/visual (S), 44 other format (F), 20 prompt/layout mismatches (M): 117 linked deferred occurrences.
- 197 unlinked original/supplementary cards (U).
- 314 recorded deferred occurrences total. Historical register counts, not distinct question IDs or a fresh eligibility count; includes three existing earlier pilot entries (181/224, 182/325, 185/044) now centrally connected in their existing student mode but not cleared for other formats. No entries removed.
- Year 12: 466 exam inventory records; one original L070 Q1 connected, remaining 465 not connected through this original-question pilot. No near-match substitutions. 93 separate non-exam/protected records remain outside automatic conversion (84 practical + 3 teacher-checked + 4 external + 2 protected).
- 1,546 inventory exam occurrences without explicit row links in the placement adapter are a separate count and may overlap controller mappings; do not add to 314 or 465.
- J277 two of 146 approved point IDs excluded by existing eligibility, L100 visual holds preserved; 32 other bank banded records and 14 other alternative records not classroom-enabled by this work. Do not clear existing source/wording holds.

## 4. Main reconciliation and approval — OPEN
At checkpoint main `446731a2c308cc11e834fe23298488995855f760` had independently changed 14 paths since common base `bd48d60399af25bfe11a61e98fa2ecfde71028e8`; implementation branch changed 25, no overlapping changed paths in that comparison. Not a merge test: main changed shared H446/J277 classroom navigation/zoom and Coding Lab. Recheck current main at release time, preserve its changes, review conflict-free integration in a separate test branch, repeat regression and browser checks including clicker. No deployment or default flag change without teacher approval. Keep rollback to the existing preview route available. Stop expanding the architecture here.

| Gate | Status |
|---|---|
| Source regression | PASS |
| Native suite and Web Crypto | OPEN |
| Browser/projector and interaction | OPEN |
| Reconcile latest main and regression | OPEN |
| Teacher approval | OPEN |
| Release | NOT AUTHORISED |
