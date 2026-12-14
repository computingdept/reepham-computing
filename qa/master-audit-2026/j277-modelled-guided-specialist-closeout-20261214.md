# J277 I Do / We Do — specialist presentation closeout

Existing latest rendered ledger (capture source 765d087a6683e85180452a5fac53b78840044a18; database consolidation a1c6d31473df7c90d048e8e01565505a2f4c077b) contains 164 lesson slots: 161 without automated flags, 2 review candidates (056 and 060), 1 protected (113).

Reviewed the specialist captures: 001 arithmetic / introductory print, 059/080/107 authored trace grids, 061/123/125/131/148/162 debugging, 074/119 random and mixed guided tasks, 116/129 subprograms and their authored reveals, 130 SQL comparison. Retain existing formats and authored code; no blanket conversion into the construction-only pilot. No content changes in this checkpoint.

Both regression flags concern nested-construct patterns. Captured ERL spans concatenate adjacent lines (e.g. endifelse and next teamprint(count)), because the display uses block layout. The source for both lessons contains the correct line breaks and four-space indent levels; both existing nested structure assertions pass on the authored source. Correct the audit extractor to join ERL line spans using newline separators and preserve leading whitespace. Do not remove or relax the assertions. Other trace table capture unchanged.

The database files and rendered ledger have already been consolidated at a1c6d314; however, the last capture flattens ERL source lines in the migrated practical routes. Fresh browser capture and regenerated i_do/we_do tables are still required to verify this fix. Do not change status to signed off before that capture and visual fit/navigation checks. No other lesson phase, Skills Builder, H446, or database content changed in this checkpoint.
