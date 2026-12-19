# H446 C# Coding Lab: 120-challenge expansion plan
Date: 18 December 2026

Status: PLANNING ONLY. Baseline database blob: 809bc860d3d6895a7969d7bc3cbdb852ece2e7a4. All 48 current challenge and implementation records retained; 72 proposed entries are not implemented or released. IDs 049–120 are proposed suffixes, subject to collision checks before implementation. No live changes, renderer changes, J277 changes or printed booklet changes.

## Primary curriculum allocation
Every existing record is counted exactly once by its primary learning focus; secondary links are not included in totals. P = procedural C#, O = object-oriented C#. The allocation is a teaching recommendation rather than an OCR requirement.

| Area | Existing P IDs | Existing O IDs | New P | New O | Target |
|---|---|---|---:|---:|---:|
| Fundamentals | 001 | — | 9 | 2 | 12 |
| Validation, strings and files | 009,033,036 | 039 | 5 | 3 | 12 |
| Subroutines, scope and recursion | 003,010,035,043 | 032 | 4 | 3 | 12 |
| Arrays, records, lists and tuples | 028,034,041,042 | 008 | 4 | 3 | 12 |
| Stacks and queues | 004,012 | — | 2 | 4 | 8 |
| Linked lists | — | 021,046 | 2 | 2 | 6 |
| Trees and BSTs | — | 022,023,024,030,047 | 2 | 3 | 10 |
| Graphs | — | 031,045 | 2 | 2 | 6 |
| Hash tables | — | 029,048 | 2 | 2 | 6 |
| Searching | 002,011 | — | 0 | 2 | 4 |
| Sorting | 017,018,019,020 | — | 0 | 4 | 8 |
| Dijkstra, A* and backtracking | 025,026,027 | — | 0 | 3 | 6 |
| Object-oriented principles | — | 005,006,007,013,014,015,016,038,040 | 0 | 1 | 10 |
| Complexity and debugging | 044 | 037 | 4 | 2 | 8 |
| Total | 24 | 24 | 36 | 36 | 120 |

## Difficulty progression
| Level | Existing | Proposed additions | Total |
|---|---:|---:|---:|
| 1 | 4 | 15 | 19 |
| 2 | 13 | 18 | 31 |
| 3 | 13 | 26 | 39 |
| 4 | 18 | 13 | 31 |

This adjusts the earlier indicative 20/30/40/30 distribution slightly to match the actual allocated tasks. Levels are provisional and should be reviewed against prerequisites, not forced to a quota.

## Proposed challenge index
| ID suffix | Paradigm | Level | Title | Intended coverage |
|---|---|---:|---|---|
| 049 | Procedural | 1 | Shop receipt | quantities, prices, total and change |
| 050 | Procedural | 1 | Journey time | minutes conversion and arrival |
| 051 | Procedural | 1 | Grade band | multi-branch selection and boundaries |
| 052 | Procedural | 1 | Divisibility report | modulo and Boolean conditions |
| 053 | Procedural | 1 | Times table | count-controlled iteration |
| 054 | Procedural | 2 | Menu until exit | sentinel-controlled loop |
| 055 | Procedural | 2 | Retry code entry | post-condition loop and attempt limit |
| 056 | Procedural | 2 | Competition statistics | selection, iteration and counters |
| 057 | Procedural | 3 | Multi-round tournament | nested loops and state |
| 058 | OOP | 1 | Trip fare calculator | object calculation method |
| 059 | OOP | 1 | Round score tracker | two objects and iteration |
| 060 | Procedural | 1 | Password length checker | length and validity |
| 061 | Procedural | 1 | Product code formatter | substring and concatenation |
| 062 | Procedural | 2 | Repeat until valid | type/range validation and retry |
| 063 | Procedural | 2 | Append and read diary entries | temporary text files |
| 064 | Procedural | 3 | Clean a marks file | malformed rows and valid counts |
| 065 | OOP | 1 | Validated product name | bounded nonempty string |
| 066 | OOP | 2 | Contact record parser | delimited fields and malformed records |
| 067 | OOP | 3 | File-backed task register | load/add/save/reload using temporary files |
| 068 | Procedural | 1 | Reusable area function | parameters and return values |
| 069 | Procedural | 2 | Swap and calculate | value vs ref parameters |
| 070 | Procedural | 3 | Recursive digit sum | base case and reduction |
| 071 | Procedural | 3 | Euclidean algorithm | iterative and recursive GCD |
| 072 | OOP | 1 | Method inputs and results | instance methods and returns |
| 073 | OOP | 2 | Shared ticket numbering | instance vs static state |
| 074 | OOP | 3 | Recursive nested boxes | recursive object count |
| 075 | Procedural | 1 | Array inventory | create/traverse/min/max |
| 076 | Procedural | 2 | Fixed-capacity ordered list | logical insert/remove by shifting and count |
| 077 | Procedural | 2 | Classroom seating editor | insert/remove logical occupants in 2D row |
| 078 | Procedural | 3 | Warehouse stock editor | insert/remove logical entries in 3D storage |
| 079 | OOP | 1 | Student record collection | add/remove/display typed records |
| 080 | OOP | 2 | Editable shopping list | indexed insertion/removal and traversal |
| 081 | OOP | 3 | Coordinate history | list of tuples, replacement and entry insertion/removal |
| 082 | Procedural | 2 | Stack bracket checker | nesting and empty conditions |
| 083 | Procedural | 3 | Queue service simulation | create/traverse/update array queue |
| 084 | OOP | 2 | Undo history class | push/pop/peek and non-destructive listing |
| 085 | OOP | 3 | Customer queue class | enqueue/dequeue/peek and listing |
| 086 | OOP | 3 | Browser history | two coordinated stacks |
| 087 | OOP | 4 | Bounded circular queue class | wraparound, full/empty and FIFO listing |
| 088 | Procedural | 3 | Index-linked list | parallel arrays and next indices |
| 089 | Procedural | 4 | Index-linked list editor | insert/remove and reuse slots |
| 090 | OOP | 3 | Doubly linked list | traversal and insertion in both directions |
| 091 | OOP | 4 | Doubly linked list editor | head, tail and middle removal |
| 092 | Procedural | 3 | Array-based binary tree | indexed links, preorder and inorder |
| 093 | Procedural | 4 | Array-based tree search | indexed BST insertion, search and deletion |
| 094 | OOP | 3 | Tree preorder and inorder | both traversals |
| 095 | OOP | 3 | General tree editor | child insertion and named subtree removal |
| 096 | OOP | 4 | BST range query | bounded ordered traversal |
| 097 | Procedural | 3 | Adjacency matrix network | directed/undirected creation, edge editing and neighbours |
| 098 | Procedural | 4 | Graph depth-first traversal | visited state, cycles and disconnected components |
| 099 | OOP | 3 | Two-way network editor | undirected edge removal and traversal |
| 100 | OOP | 4 | Network components | connected components |
| 101 | Procedural | 3 | Hash table occupancy | fixed-size linear probing, display and search |
| 102 | Procedural | 4 | Hash table with deletions | tombstones, slot traversal and collision chains |
| 103 | OOP | 3 | Chained hash dictionary | separate chaining insert/find/remove |
| 104 | OOP | 4 | Hash table rehashing | resize, rebuild and load factors |
| 105 | OOP | 2 | Record finder | linear search by key and first match |
| 106 | OOP | 3 | Sorted catalogue finder | binary search by key and missing outcome |
| 107 | OOP | 2 | Rank scores with bubble sort | sort objects by numeric key |
| 108 | OOP | 2 | Insert ranked entries | insertion sort and stable tie order |
| 109 | OOP | 3 | Merge sorted orders | merge sort objects and tie policy |
| 110 | OOP | 4 | Quicksort product catalogue | partition objects and duplicate keys |
| 111 | OOP | 3 | Backtracking puzzle solver | undo unsuccessful object-state choices |
| 112 | OOP | 4 | Delivery route planner | Dijkstra on graph object, route and cost |
| 113 | OOP | 4 | Heuristic grid route | A* with consistent admissible heuristic and unreachable case |
| 114 | OOP | 3 | Equipment hire system | cooperating classes, composition, encapsulation and polymorphic pricing |
| 115 | Procedural | 1 | Debug a bill calculator | syntax/logic faults and boundaries |
| 116 | Procedural | 2 | Debug loop boundaries | off-by-one and runtime index errors |
| 117 | Procedural | 3 | Compare sorting work | comparison/swap counts across inputs |
| 118 | Procedural | 4 | Repeated calculation cache | recomputation, memoisation and space/time trade-offs |
| 119 | OOP | 2 | Debug an account class | instance/static state and invalid changes |
| 120 | OOP | 3 | Compare data structure choices | instrument list/hash lookup and workload trade-offs |

## Coverage and release gates
- Prioritise gaps in array/list/record editing, general tree deletion, undirected graph editing and traversal, hash traversal, explicit debugging, and repeated foundational programming practice.
- C# arrays have fixed size: insertion/deletion is logical within allocated storage. Tuples are fixed-arity values: replace values or insert/remove entries within a collection, not tuple arity.
- All eight named OCR standard algorithms already have an existing challenge; planned OOP variants offer a different application context rather than redundant syntax-only rewrites.
- This covers practical C# programming aims, not a claim of complete H446 specification coverage or learner mastery. The 17 December final coverage audit remains the basis for residual curriculum gaps.
- Before adding records: preserve IDs 001–048 and verify prerequisites, story self-containment, expected I/O, method contracts, edge cases and language/runtime suitability. Avoid revealing solutions in story fields.
- For each new challenge: model implementation, starter, I Do design, We Do scaffold, You Do test cases, independently verified trace, automatic marking and evidence export using existing schema. Written reasoning is teacher-reviewed where appropriate.
- Work in bounded batches; automated checks must pass and classroom review must confirm real editor execution, file handling, trace checks and OneNote paste before release. Do not promote pilot or edit booklets as part of planning.

## Accepted file-handling limitation — 18 December 2026
User approved continuing the expansion without making external-editor filesystem access a blocker. Actual .NET Fiddle file creation/read/write permissions remain unverified; restrictions are possible, not established. Where needed, use explicitly labelled in-memory sample lines and display intended output contents, with equivalent parsing/validation and trace tests. Retain genuine C# System.IO model solutions and a local IDE practical route. Student-facing wording: 'The online editor may restrict file access. This activity simulates file contents so you can practise processing the data. Use a local C# IDE to practise creating, reading and writing actual files.' Simulation checks are evidence of data processing only, not proof of successful file I/O. Record real filesystem testing separately as pending; do not mark it passed. This exception supersedes the requirement for actual external-editor file I/O as an expansion blocker only; other classroom and release gates remain. Preserve the existing 48, existing schema, J277 and booklets.

## Challenge wording and OCR terminology — 18 December 2026

Approved during development of challenges 101–104: challenge descriptions must be self-contained, using specification terminology or evidenced examination terminology, explaining unfamiliar concepts and defining required observable behaviour without giving the C# implementation away. Clarity takes priority over brevity. OCR H446 section 1.4.2(b–c) covers hash tables and associated operations; H446/01 June 2019 Q5(d) mark scheme accepts linear probing (successive locations until free) and chaining as collision-resolution methods. These are examination-evidenced terms, not separately named specification requirements. Challenge 101 explains collision, probing and wraparound with IDs 10, 17, 24; 102 explains deletion markers and why search must continue beyond them; 103 explains linked chains; 104 explicitly labels resizing, rehashing and load factor as extension content. Do not treat these extension terms as required OCR vocabulary. Existing 100 records unchanged. New 12 expected outputs checked with independent logic, not compiled C#; actual execution remains pending.

## Expansion population complete — 18 December 2026

Development branch `h446-expansion-049-051`, database commit `348285ee406818fa0dcd3ee2db4286f67df2a174`. Final counts: 120 challenges, 60 procedural, 60 OOP, 399 stored executable test definitions, 477 worked trace rows. All original 48 main-branch challenge and implementation records are unchanged by deep comparison. All 120 IDs have unique implementation relationships and populated code, starters, reference, requirements, scaffold, test definitions, and trace structures; planning design or class descriptions present. Structural checks passed. Expected outputs were calculated or checked using separate JavaScript models and manual reasoning during drafting; some outputs were generated from the reference model itself. These are not actual C# execution results or independent verification of all trace values. Full C# compilation/execution, trace-content moderation, renderer integration and school classroom acceptance remain pending. Actual external-editor filesystem execution remains unverified; approved simulation guidance is not proof of disk I/O. Main database remains at 48. No release to main, J277, printed booklets or interface in this expansion. Next gate: execute the C# validation suite against all 120, correct any failures and independently moderate worked traces before classroom/release approval.

## Compilation validation preparation — 18 December 2026

Existing CI only triggered on main and its structural tests expected 48 challenges, 24 per paradigm and 162 fixtures. On the development branch only, updated these assertions to 120, 60 and 399 (commit 4da9890ac0bfe9ac0835aaea30e5f728154018c5); labelled the empty input in challenge 082 without changing stdin or expected output (e87834f2738fa6d2aedf9e487e6a89ffb1342567). Existing workflow now also triggers for this branch, compiles all 120 unmodified model programs, retains execution of all 399 test fixtures and the original 48 independent trace checks, and increases the job timeout to 90 minutes for the larger bank (4daf029656e70b713357aba34aed883988ab22d1). Workflow retains read-only permissions. First push-run lookup returned no run yet; compilation and execution are not confirmed. Independent instrumentation for 049–120 and real external-editor classroom checks remain pending. No changes to main or student interface.

## Reconciliation and compilation evidence — 18 December 2026

GitHub Actions run 50373368258 reported successful database checks, compilation of all 120 model programs, execution of all 399 published fixtures, original 48 trace checks and pilot browser selector checks. Full workspace/evidence browser check still running at inspection; external editor remains stubbed. Main advanced 18 commits with no overlap on the four expansion paths. PR #176 merged main into the isolated expansion branch at 7d8226173cde8bad6ebea2213cee311f2f205fc3. Post-merge comparison confirmed zero commits behind main, only the four intended expansion paths differing, and identical expanded database blob 5d292a159608b793b617716dd2737bf61faadd12 (120 challenges, 399 fixtures). Main itself unchanged. Reconciled branch validation and independent moderation of traces 049–120 remain release gates.

## Independent trace gate progress — 18 December 2026

Independent C# trace instrumentation now covers all 120 challenges (dc57809866e081ff77bf09f0e23834dc4c0478c3); workflow label updated to reflect the full gate (5f24b24353bdcb99eeac4d04eb0e7a5b03775525). Run 50384544858 completed successfully for 001–074. Run 50385634759 reports successful compilation, all executable fixtures, independent trace step for 001–091 and pilot browser selectors; full workspace check still running at inspection. Detailed logs for the active job were not yet retrievable (404), so trace step status is the evidence for 91/120, not a new row-by-row log count. Full-bank run 50387885162 is in progress; do not report 120/120 trace execution until its trace step succeeds. Main has advanced nine commits since reconciliation; compare found no overlapping paths among the five expansion files. Final reconciliation/revalidation should be checked immediately before release. Main remains untouched; school external-editor and classroom acceptance still outstanding.

## Full automated validation and final reconciliation — 19 December 2026

Run 50387885162 completed successfully: all 120 C# models compiled, all 399 published executable fixtures passed, all 120 independent worked traces passed (477 rows, 1,250 answer cells), all browser workspaces/evidence checks passed and standalone preview artifact 17267833200 was produced. Earlier run 50385909165 ended unsuccessfully without a completed fixture step; superseded by two subsequent complete successful full-bank runs 50387854279 and 50387885162. PR #179 merged the eleven newer main commits INTO development at be04143605896940ced9948e38c1bc55401c18ee; no overlapping paths. Post-merge check: zero commits behind main, five intended changed paths, unchanged bank blob 5d292a159608b793b617716dd2737bf61faadd12. Latest main is preserved. Remaining release gates: confirm validation against reconciled branch as applicable, actual external-editor/classroom acceptance (editor and clipboard stubbed or browser-tested in CI), explicit release approval. No release to main.

## Live editor acceptance and file restriction — 19 December 2026

Release PR #182 merged to main at dc6c438101ad577a56ed0177cab3af2418253c6d after successful automated regression. User confirmed embedded editor loads and procedural challenge 049 and OOP challenge 087 execute after public Program/Main compatibility correction (defe9b56a5648e88be29a24de8a818979755ac38; regression guard 18b4c1943f960731d84d752b26d2d62eec6588b1). User screenshot of 063 shows System.Security.SecurityException at Path.GetTempFileName (line 7); this confirms temporary-file access is denied in the embedded editor, not a C# logic error. Four disk-dependent challenges 033, 063, 064, 067 now store explicitly labelled online_simulation alternatives (252df32dc1ba0fe75aa1510b4bf50bdacde05877), exposed in the ordinary model solution (1edd49c3499d96ed42dc6dcc407672c73131eb8c). Review journey retains independent work and original trace without copyable model answer. All genuine System.IO models, original fixtures and traces retained; simulation is not proof of disk access/persistence. Added separate executable simulation gate for 12 fixtures (8b4c7523c0e8a4b7e98052fa5f414959cf6072d9). New simulation CI and live retest pending; OneNote and school-network acceptance remain outstanding. No J277 or booklet edits.

## H446 coding-first evidence — 19 December 2026

User confirmed the online file simulation worked and requested H446 evidence focus on coding; J277 testing/tracing/coding remains unchanged. User explicitly directed development on main. Commit fab2fd8022d93029b410c49149bcda222597d0ed replaces ordinary H446 workspace OneNote text-only action with consented current-tab editor capture. It verifies the exact tab using Capture Handle, temporarily expands the editor, captures only the visible iframe region, stops sharing, restores the layout and attempts PNG clipboard export with challenge title/date. Wrong tab/window, denied capture and unsupported browsers are rejected without capturing; failed clipboard export offers copy/save image, and a text-only fallback remains. No screenshot is uploaded or recorded continuously. Existing explicit review journey, trace and testing resources, database and J277 unchanged. Commit 4a0347f5e4ccaa8b47330b4d3302c74f9a495521 adds browser tests using a simulated capture stream for success, wrong-tab rejection, cancellation, clipboard rejection and layout restoration. Real permission chooser, actual cross-origin editor capture and OneNote paste still require live user acceptance. Only visible code/output captured; long programs may require scrolling and another capture.
