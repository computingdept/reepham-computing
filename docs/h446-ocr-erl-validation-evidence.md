# H446 OCR ERL pilot — execution evidence, 24 December 2026

Scope: school Computing only. C# remains default. This record is representative execution evidence, not certification of all 120 programs.

## Interpreter evidence
Automated historical live run 51604772614: 005, 013, 016, 025, 044, 101, 113 passed; 019 initially failed array byRef and was corrected. External bulk testing was subsequently blocked by provider browser verification; no bypass or automatic retries.

Teacher-reported manual results (A Level mode; some snippets isolate the relevant construct or use fixed inputs rather than the full saved program):
| Challenge | Observed output | Notes |
|---|---|---|
| 019 | 1,2,4,5 | corrected merge sort |
| 033 | 13 | file extension warnings |
| 085 | 11 / 11 / 22 | growable queue |
| 021 | 7,4 / True / 4 | linked nodes |
| 047 | 10 / 3,10,11,12,14 | BST deletion |
| 118 | 5:15:9 | corrected shared counters; prior repeated-global warnings |
| 035 | 7 / 10 / 11 | corrected local variable name and global reassignment |
| 010 | 10 / 5 / 8 | fixed input 5, byVal/byRef |
| 078 | 101 404 303 | 3D arrays and scalar byRef |
| 073 | 1 / 3 / 2 | shared counter and instance state |
| 004 | 10 / 20 / 30 / 40 / -1 | additional empty queue check |
| 097 | 2 / Empty / Empty | source/destination parameter names |
| 063 | Monday / Tuesday / Wednesday | isolated append example; file extension warnings |

Additional isolated tests: inheritance/overriding/super.new (10/50/30); indexing/left/substring/ASC (A/Ava/01234/7). Do not count these as separately executed full challenges.

20 distinct challenge IDs have some successful execution evidence. 100 do not have individual live execution evidence. File extension warnings are not suppressed. All 120 overlay entries authored. Static targeted scan found no remaining indented global or local declarations in code, reference or starter. Original C# bank blob 2c84ff8316a6b02fcaff0509d4f4b3c0bce167c1 identical between pilot and main at audit. Latest historical successful internal CI before final targeted corrections: 51622077355. Final correction commit 930a025435aa3defa66a5c9019e0b4490ab29f92 includes empty bracket input guard, traversal helper naming and file-extension reference notes.

## Outstanding
Recheck final internal CI and reconcile branch with current main before merge (main was eight commits ahead of the common ancestor at audit). External interpreter remains separate-tab execution; not automatic student marking. No claim of full live-execution coverage. Teacher acceptance required before wider release. J277 untouched; audit separately in GCSE mode after H446 sign-off.
