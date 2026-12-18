# Responsive Curriculum — Impact Explorer
18 December 2026 · Stage 3 checkpoint

## Isolation
Branch: demo/responsive-curriculum-impact-explorer. No main branch changes, production database writes, classroom renderer changes or deployment. The engine holds a read-only source snapshot and computes immutable in-memory state transitions. It does not write the underlying HTML or CSV files.

## Evidence
Source: J277 Lesson 001 Binary and Denary, J277-VOC-039, status definition_reviewed_candidate.
The fixture in engine.mjs includes exact source paths, blob SHAs and locators for every record. 28 dependent/control records:
- 4 explicitly bound exact preview mirrors: three real HTML locations, one lesson vocabulary record (definition and retrieval prompt treated as one logical record).
- 10 lesson-level retrieval links, not term-level dependencies; one lacks question text in the inspected record and is flagged.
- 12 candidate objective-vocabulary mappings (nine lessons including 001).
- 1 related Catch Up explanation.
- 1 unrelated Denary control.

For the specific reviewed illustrative wording refinement, results: 4 automatic sandbox preview updates, 15 review, 9 unaffected (eight numeric retrieval items and Denary control). For arbitrary edits all indirect links are flagged for review; only the independent control is unaffected. These are explicit deterministic policies, not AI semantic judgement. Candidate mappings are never auto-updated. Review decisions retain/defer only; AI proposals and approval of amended indirect content are not implemented.

## Validation
12/12 checks executed against the engine functions and actual extracted fixture in JavaScript before commit. Source module and browser integration not independently executed. To rerun in a Node environment:
```sh
node --input-type=module -e "import {fixture,runTests} from './prototypes/impact-explorer/engine.mjs'; console.log(runTests(fixture))"
```
Tests: immutability, exact mirrors, complete accounting, review and unaffected preservation, fail-closed arbitrary changes, stale mirrors, invalid/no-op changes, review audit, invalid review, rollback, overlapping transactions.

## Next gate
Build a standalone single-screen Impact Explorer consuming engine.mjs, with real before/after content, animated actual result transitions, source links, teacher decisions and rollback. No main changes. Verify browser rendering and then add separate AI-assisted proposals and PE fixture. Do not claim live propagation, AI integration, or cross-subject validation until separately proven.
