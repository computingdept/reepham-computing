# Python Coding Lab opt-in review

Five pilot IDs: 30, 32, 34, 37, 40. Same central challenge records and tests; no central database edits. The normal route remains OCR ERL. The integrated review is opt-in with workspace=1, python-pilot=1, id=32 (lang=python selects Python directly). Unsupported IDs retain OCR ERL. Switching reloads the page and explicitly warns to save editor code first. Evidence storage is separated by language. Existing trace renderer and end-check are reused with Python-specific line numbers and authored answer rows. Python solution is displayed through the existing SVG renderer. The existing screenshot-based OneNote workflow is retained and language labels changed; automatic source retrieval is not implemented. Browser validation, trace marking review and OneNote clipboard validation are required before wider activation.

## Batch 02
Ten additional Level 1 variants (28, 29, 31, 33, 35, 36, 38, 39, 41, 42). Central questions and tests remain unchanged. Python range upper bounds are exclusive; loop trace rows use the actual input count and cumulative sums. Still opt-in. Original standalone five-question preview remains unchanged. Browser and clipboard review remain required.

## Batch 03
Ten additional Level 1 variants: 46, 47, 48, 49, 50, 51, 54, 56, 62, 63. Python slices exclude the stop index; 2D indexing uses two pairs of brackets. 31 standalone CPython output/error checks passed using equivalent model code and original test data, with input prompts suppressed. The 51 out-of-range case correctly raises IndexError. Trace dimensions and line ranges checked; browser and clipboard review still outstanding. No database or H446 edits.
