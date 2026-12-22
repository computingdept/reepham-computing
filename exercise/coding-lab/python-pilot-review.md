# Python Coding Lab opt-in review

Five pilot IDs: 30, 32, 34, 37, 40. Same central challenge records and tests; no central database edits. The normal route remains OCR ERL. The integrated review is opt-in with workspace=1, python-pilot=1, id=32 (lang=python selects Python directly). Unsupported IDs retain OCR ERL. Switching reloads the page and explicitly warns to save editor code first. Evidence storage is separated by language. Existing trace renderer and end-check are reused with Python-specific line numbers and authored answer rows. Python solution is displayed through the existing SVG renderer. The existing screenshot-based OneNote workflow is retained and language labels changed; automatic source retrieval is not implemented. Browser validation, trace marking review and OneNote clipboard validation are required before wider activation.

## Batch 02
Ten additional Level 1 variants (28, 29, 31, 33, 35, 36, 38, 39, 41, 42). Central questions and tests remain unchanged. Python range upper bounds are exclusive; loop trace rows use the actual input count and cumulative sums. Still opt-in. Original standalone five-question preview remains unchanged. Browser and clipboard review remain required.

## Batch 03
Ten additional Level 1 variants: 46, 47, 48, 49, 50, 51, 54, 56, 62, 63. Python slices exclude the stop index; 2D indexing uses two pairs of brackets. 31 standalone CPython output/error checks passed using equivalent model code and original test data, with input prompts suppressed. The 51 out-of-range case correctly raises IndexError. Trace dimensions and line ranges checked; browser and clipboard review still outstanding. No database or H446 edits.

## Batch 04
15 additional variants: 55, 57, 58, 59, 64, 65, 66, 69, 70, 71, 72, 73, 74, 75, 76. 44/44 standalone CPython output tests passed on the corresponding model solutions using supplied inputs and suppressed prompts. Python Boolean outputs are rendered with True/False capitalization in the Python view only. Constant names use Python uppercase convention, with matching trace column names. Trace row dimensions and line ranges checked; interactive trace accuracy and browser/clipboard behavior still require review. No central database, H446 or shared CSS edits.

## Batch 05
Six additional variants: 52, 53, 60, 61, 67, 68. Standalone CPython checks: 9 file cases (including blank lines and no final newline), 18 forced random boundary cases and 300 actual random executions, all passed. The sample files use the documented WebTigerPython/WebEduPy files message; file-system sidebar enabled and main.py pinned after acknowledgement. The sample file is loaded only on explicit confirmation because files replaces the workspace. Browser file creation/edit/save/run and evidence copying still require user verification. Trace random prompts and temporary test instructions now refer to randint. No central database or H446 edits.

## Batch 06
16 more variants: 43, 44, 45, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89. 51/51 standalone CPython output checks passed on equivalent model programs, prompts suppressed and narrative expectations expanded into exact output lines. Trace dimensions and source line bounds checked. Constants and trace headers match. Nested function flowcharts supplied. Preview eligibility now reads pilotIds from the integration module rather than a duplicate HTML list. User confirmed previous sample-file loading. Browser trace marking and OneNote end-to-end remain outstanding. No central database or H446 edits.

## Batch 07
18 additional variants (90–107). Converted DIV to //, MOD to %, AND/OR to lowercase, constants to uppercase and count-controlled loops to exclusive-stop range. Trace row dimensions and line bounds checked. Standalone executable validator added for exact stored variants and original test cases; its run result is not yet recorded. Challenge 97 inherits the original assumption of a positive starting count (zero would not progress); hold any requirement change for separate source review. Browser trace/OneNote verification outstanding. No central database or H446 edits.

Batch 07 review correction: original challenge 100 development check says 1465 minutes for 23:50 + 25 minutes. Correct value is 1455 (finish 00:15 next day). Python trace and development check corrected; OCR ERL source retained unchanged pending source review.

## Batch 08
30 additional variants (108–137). Casts, string slicing, Boolean syntax, loops, constants and leading-zero preservation. Trace rows matched to original execution lines and remapped to Python lines; dimensions and bounds checked. 93 source tests included in the reproducible batch validator; execution result not yet recorded. Existing source assumes positive reading counts in 124/133, non-zero denominator in 128 and positive question count in 131; logged for later source review rather than changing tasks. Browser trace marking and OneNote verification outstanding. No central database or H446 edits.

## Batch 09
40 additional variants (138–177). Covers arithmetic, exponentiation (** rather than ^), integer division and remainder, casting, string slicing, Boolean operators and iteration; original trace execution rows remapped to Python lines, dimensions and bounds checked. 125 source tests prepared in the reproducible validator (execution result not yet recorded). Python-only expected display overrides for whole-valued floats in 145, 155, 164 and 170; source test values unchanged. Empty-string trace notation documented for 142. Positive/non-zero divisor assumptions in 139, 164 and 172 retained for later source review. No central database, H446, shared CSS or HTML edits. Browser trace marking and OneNote verification outstanding.
