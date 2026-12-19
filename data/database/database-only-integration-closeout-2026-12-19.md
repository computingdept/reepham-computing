# Database-only closeout and remaining integration work

Evidence: [successful run 50527028616](https://github.com/computingdept/reepham-computing/actions/runs/50527028616), both jobs green at 422a83e795e206f9536fe81fae65a6d30fd28a6a. This is structural/source validation, not proof of full live delivery.

| Component | Verified scope | Remaining work |
|---|---|---|
| Core database | 24,709 lesson foreign keys, zero structural defects | Semantic review of candidate relationships and missing vocabulary prompts |
| Lesson delivery | J277 L155 scoped opt-in dependency simulation; existing H446/J277 exit summary source mechanism; existing authored routes retained | Exact default-route consumption per phase and classroom parity not established; no general activation |
| Worked examples | 3,934 active stages have existing tracked authoring paths; 46 protected | Exact field/slot relationships, especially 4 nonstandard H446 interactive groups |
| Visuals | 134 tracked linked files | 4,702 inline/runtime occurrences retain their source routes; exact owner pointers not established wholesale |
| Assessment | 635 bank questions, five originals, 15 alternatives, 484 existing placement references in extracted scope | 1,542 unresolved inventory exam occurrences, 268 bank IDs unplaced in this extracted scope; do not equate OCR provenance with exact content identity |
| Marking | 361 point, 34 banded bank configs | 240 unclassified bank configurations including RHS-J277-129; defer individual moderation |
| Learn | 464 configuration parity checks, 453 eligible preview exports, 11 protected | 1,215 of 1,812 eligible retrieval slots explicitly selected; 597 others remain outside the explicit selection (231 carry existing legacy IDs); complete independent practice/mastery selection not verified |
| Print | 453 review-only source exports; 443 catalogue entries; 1,736 tracked edition paths | 21 routes lack catalogue entries (may be bespoke/protected); published PDF parity unverified |
| Cascade | Four objectives changed only their four review-source payloads, 449 others unchanged, source restored | Full live classroom/PDF cascade beyond the tested scope remains outstanding |
| Revision | Explicitly excluded | Separate chat |

The new offline report joins the previously validated artifacts by stable lesson identity and emits a per-lesson integration worklist with existing source references, selectors, retained asset IDs, unresolved occurrences, protected routes and existing edition references. No copies of teaching content. No new authoring owner. The current default classroom presentation remains untouched.

## Next release decision
Do not merge this branch as a claim of full integration. Keep the structural/source audit as the baseline. Prefer reconciling remaining selectors from existing evidence before any separately approved minimal delivery wiring. Where presentation code would be required, log the exact dependency and stop for approval. Final moderation follows integration; protected/specialist resources remain intact. Recheck current main before any eventual merge; revision work may have advanced independently.
