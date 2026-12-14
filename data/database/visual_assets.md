# Central visual teaching asset register

One shared, qualification-independent register of asset **usages** (one visual at one lesson, phase and DOM location). The original lesson sources and image files remain authoritative in GitHub. Do not copy image binaries or SVG markup into CSV files.

## Initial scope
J277 and H446: Do Now, Objectives, New Learning and Key Vocabulary. J277 additionally: I Do and We Do. Add H446 I Do/We Do and both courses' You Do/Exit Ticket through visual_assets_scope.json at phase closeout. Protected/nonstandard routes and NEA are recorded in coverage rather than forced into standard lessons. No changes to Skills Builder.

## Files
- visual_assets.csv: ID, course/lesson/phase, example/stage order and locator, asset type, label, exact rendered source path and commit, DOM locator, linked image path where present, animation evidence, content/path fingerprint, candidate reuse count, independent QA status.
- visual_assets_coverage.csv: every in-scope lesson/phase, source revision, capture status, count, and reasons. Missing or failed capture is not treated as zero visuals.
- visual_assets_scope.json: agreed phase scope.
- scripts/inventory_visual_assets.cjs and scripts/merge_visual_assets.py: read-only Playwright inventory and deterministic merge. The GitHub Actions workflow refreshes after lesson/asset changes and can be dispatched manually.

## Interpretation
An asset ID identifies a usage, not a universal reusable component. Identical rendered-markup fingerprints or linked paths provide reuse candidates only. Stage-associated SVGs are not automatically animated SVGs; explicit SMIL/CSS animation evidence is required for that classification. JavaScript-driven SVG changes not observed in the initial DOM are not proven static. Interactive hosts, trace tables, terminal simulations and canvas are separately registered. DOM locators point into a reproducible rendered page at the recorded commit; inline SVG authoring file provenance is not established by that locator. Linked files are registered by path, not content hash. Coverage inventories hidden authored stages and phase-entry DOM; it does not exhaustively play every animation, discover every dynamic image or CSS background, or inspect deferred iframe content. Visual review remains pending; automated inventory is not approval. Existing phase content tables remain intact. Capture failures retain earlier rows and flag stale evidence in the coverage ledger.

## Initial inventory checkpoint

Capture source 70a06fd70f5fe470c5b71761126f10d6e34ea6b7; generated register commit 8ca15134b8a4aa3576ab2246cf77f6c28c07cdc7. 2,912 registered usages (J277 1,652; H446 1,260), no duplicate usage IDs. 2,170 captured phase slots, 94 protected/nonstandard slots after correcting the six J277 113 timeout rows using the existing protected revision audit; no other failed slots in this capture. The original capture source is retained in the coverage rows. The scope now explicitly excludes J277 113 from future standard phase capture. This correction is classification only, not a recapture.

Counts by captured type: 1,295 static SVG, 1,001 staged SVG, 2 explicitly animated SVG, 491 interactive stepper, 76 trace table and 47 terminal simulation. No separately linked image, video or canvas usages were detected in this pass; this is not proof that none exist. All usages remain review_pending. Runtime-only states and classroom fit still require review.
