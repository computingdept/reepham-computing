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

The initial CSVs are schema-only until the first successful inventory run; no invented asset counts or approval claims.
