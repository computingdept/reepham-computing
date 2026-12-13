# H446 Do Now visual audit — baseline 12 December 2026

## Scope and gates

300 eligible lessons (001–160, 181–320); 600 Q3/Q4 slots. NEA 161–180 excluded. Audit of the canonical bank, existing mapping, deferred notes and current renderer contract. No renderer, CSS, JavaScript, question bank or lesson entry changes in this audit. Skill routing is a first-pass classification from prompt and stored block types, not final pedagogical or visual approval. Text-only Q3 definitions stay concise. Authored Q3 content must be opened before changing it. Do not infer diagrams from prose at runtime. Use explicit structured data, one navigation system, and the existing shared answer presentation standard. Keep 036–037 deferred as agreed. J277 development is separate; no uncoordinated shared edits.

## Inventory and compatibility

- Q4: 300/300 structured worked or legacy trace records.
- Q3: 243 bank replacements; 57 authored slots requiring inspection.
- 97 distinct Q4 lessons explicitly flagged in prior batch notes for later visual consideration. These are not an exhaustive visual backlog.
- Mirrored source-contract checks: 543 bank records pass; 0 invalid; 57 authored slots not checked. This is a manual JS mirror of current validator conditions, not execution of the renderer or browser test.
- No live/local classroom verification, individual source/answer accuracy verification or C#/SQL execution claimed.

### Compatibility exceptions (repair before rollout)

- No schema failures in mirrored checks.
- L036/037 use a separate guided presentation engine; bank compatibility alone does not establish display.
- Legacy text/trace replacements can be blocked by existing authored media guards. Verify actual overlay and navigation in browser.

## Skill groups (each slot assigned one primary group)

| Skill | Q4 count | Q3 count | Q4 lessons | Q3 lessons |
|---|---:|---:|---|---|
| Binary arithmetic and masks | 31 | 11 | 001, 002, 003, 004, 005, 006, 007, 009, 032, 035, 052, 069, 076, 089, 091, 092, 110, 116, 131, 144, 156, 193, 214, 249, 257, 259, 263, 286, 289, 297, 307 | 003, 004, 005, 006, 114, 124, 140, 193, 194, 209, 286 |
| Floating/fixed point | 18 | 0 | 008, 011, 012, 013, 014, 018, 027, 031, 073, 094, 120, 143, 194, 195, 209, 213, 271, 315 | — |
| Karnaugh maps | 7 | 0 | 030, 037, 145, 203, 245, 270, 312 | — |
| Adders | 7 | 5 | 090, 106, 204, 243, 254, 290, 306 | 041, 097, 110, 125, 137 |
| Flip-flops | 6 | 6 | 048, 060, 105, 248, 252, 288 | 042, 044, 089, 120, 196, 312 |
| Stacks and queues | 17 | 18 | 023, 026, 034, 046, 049, 055, 062, 113, 115, 140, 152, 197, 198, 206, 247, 296, 320 | 032, 033, 038, 040, 045, 050, 056, 065, 091, 109, 119, 132, 138, 142, 146, 181, 215, 308 |
| Trees | 10 | 12 | 058, 080, 108, 118, 128, 200, 224, 226, 275, 294 | 024, 031, 034, 052, 055, 074, 076, 090, 096, 112, 122, 130 |
| Linked lists | 5 | 8 | 051, 114, 124, 199, 223 | 019, 020, 021, 080, 108, 118, 206, 223 |
| Hash tables | 6 | 4 | 033, 054, 123, 201, 211, 300 | 023, 054, 058, 134 |
| Sorting | 16 | 3 | 070, 081, 082, 087, 117, 139, 184, 185, 186, 187, 217, 222, 260, 262, 268, 308 | 082, 212, 247 |
| Searching | 10 | 15 | 036, 059, 065, 107, 136, 188, 244, 250, 255, 282 | 039, 070, 071, 078, 084, 111, 121, 133, 145, 152, 157, 199, 210, 219, 309 |
| Graphs and pathfinding | 21 | 4 | 025, 053, 056, 067, 083, 084, 085, 102, 130, 134, 149, 189, 190, 212, 218, 219, 221, 238, 292, 298, 319 | 221, 222, 238, 250 |
| Recursion traces | 3 | 7 | 182, 183, 310 | 048, 182, 198, 232, 246, 305, 310 |
| CPU and LMC | 9 | 3 | 093, 096, 097, 098, 125, 141, 153, 258, 273 | 092, 094, 255 |
| Scheduling | 3 | 3 | 264, 280, 313 | 265, 267, 268 |
| Memory mapping | 4 | 3 | 158, 265, 316, 318 | 260, 290, 313 |
| Databases and SQL | 9 | 8 | 137, 148, 154, 160, 276, 277, 278, 304, 317 | 150, 151, 158, 272, 277, 279, 304, 306 |
| Networking and security | 7 | 2 | 138, 147, 151, 157, 283, 284, 285 | 159, 291 |
| Parallel processing | 10 | 2 | 016, 040, 072, 103, 122, 210, 237, 239, 253, 266 | 256, 258 |
| Compression | 2 | 3 | 287, 311 | 287, 315, 318 |
| File handling | 1 | 1 | 303 | 303 |
| Boolean algebra | 12 | 2 | 063, 099, 111, 121, 146, 202, 215, 242, 251, 267, 295, 305 | 141, 320 |
| Trace and array states | 7 | 7 | 024, 061, 109, 142, 227, 232, 240 | 073, 079, 106, 144, 218, 311, 319 |
| Programming | 67 | 1 | 010, 015, 017, 019, 020, 021, 022, 028, 029, 038, 039, 041, 042, 043, 044, 045, 050, 057, 064, 066, 068, 071, 074, 075, 077, 079, 086, 088, 095, 100, 101, 104, 112, 119, 126, 133, 135, 150, 155, 181, 191, 192, 196, 205, 207, 208, 216, 220, 225, 228, 229, 230, 231, 234, 236, 246, 256, 261, 269, 272, 281, 291, 293, 299, 302, 309, 314 | 208 |
| Complexity | 4 | 4 | 078, 132, 159, 301 | 077, 113, 251, 301 |
| Other / concise explanation | 8 | 111 | 047, 127, 129, 233, 235, 241, 274, 279 | 002, 008, 013, 014, 015, 018, 026, 029, 035, 046, 047, 049, 051, 057, 059, 060, 061, 062, 063, 064, 066, 067, 068, 069, 072, 075, 081, 083, 085, 086, 087, 088, 093, 098, 099, 100, 101, 102, 103, 104, 105, 115, 116, 117, 123, 127, 128, 131, 135, 136, 139, 143, 147, 148, 149, 155, 156, 160, 183, 186, 188, 203, 207, 211, 225, 227, 228, 230, 231, 233, 236, 237, 239, 240, 241, 242, 244, 249, 253, 254, 259, 261, 263, 264, 266, 269, 270, 271, 273, 274, 276, 278, 280, 281, 282, 285, 288, 289, 292, 293, 294, 296, 297, 298, 299, 300, 302, 307, 314, 316, 317 |
| Authored Q3 (inspect HTML) | 0 | 57 | — | 001, 007, 009, 010, 011, 012, 016, 017, 022, 025, 027, 028, 030, 036, 037, 043, 053, 095, 107, 126, 129, 153, 154, 184, 185, 187, 189, 190, 191, 192, 195, 197, 200, 201, 202, 204, 205, 213, 214, 216, 217, 220, 224, 226, 229, 234, 235, 243, 245, 248, 252, 257, 262, 275, 283, 284, 295 |

## Reuse-first implementation order

| Priority | Visual family | Existing format / proposed action | Pilot |
|---|---|---|---|
| 1 | Binary and floating point | Existing aligned code and normalise blocks; review significant operations, alignment, carry and consistency before adding UI | 031, 315 |
| 2 | Karnaugh maps | Existing 2-input stepper and resource; extend reviewed schema for 3/4 input only as needed; no duplicate controls | 030, 270 |
| 3 | Stack / queue / recursion | Existing structure-trace; reuse where valid; assess call-stack labels/returns separately | 032, 055, 310 |
| 4 | Trees and linked lists | Existing depth-2 BST stepper; add reusable pointer/operation diagrams only for missing actions | 031, 114, 118 |
| 5 | Hash table | Existing comparison table plus explicit indexed cell states for probes; prefer static states if readable | 054 |
| 6 | Sorting and searching | Existing trace tables; reusable array states where operations need visuals | 081, 082, 087, 217 |
| 7 | Graphs and pathfinding | Existing matrix/trace tables; graph resource plus shortest-path or BFS state, no invented edges for A* score-only questions | 053, 056, 084 |
| 8 | Logic and clock | Static linked adders / labelled timing states before animation | 106, 060 |
| 9 | CPU / scheduling / memory | Reuse existing table formats; explicit register, timeline or page mapping diagrams where educationally useful | 125, 313, 158 |
| 10 | Database / networking / other | Static related-table or network diagrams where needed; retain SQL code/results and concise conceptual answers | 137, 147 |

Before each rollout: verify question/answer and earlier source; approve one pilot at localhost; validate data centrally; check four-card and answer views, 1366×768, 1920×1080, 1280×720 and phone; ensure no clipping or duplicate controls. Mark each lesson independently as authored / compatible / locally verified / exception. No animation for its own sake.

## Q3 candidates for visual working review

Heuristic shortlist, not automatic replacements. Definitions and simple single-step recall may not require a diagram.

- 005: Convert 11110110 from 8-bit two’s complement to denary. Show the signed place values.
- 006: Convert 11110110 from 8-bit two’s complement to denary. Show the signed place values.
- 050: What does Enqueue do in a queue?
- 079: In the zero-indexed array [6, 2, 4], what value is stored at index 1?
- 109: Enqueue X, then Y, onto an empty queue. Dequeue once. What remains?
- 119: What happens to the front index after dequeue in a linear queue?
- 134: What does a hash function calculate from a key in a hash table?
- 144: What is the purpose of a trace table?
- 146: Why is an empty-stack check needed before pop?
- 181: What does pop return from a non-empty stack?
- 193: Convert unsigned binary 00110100 to denary.
- 212: In insertion sort, which elements shift right to make room for the next key?
- 215: What value indicates an empty array-based stack in the taught model?
- 308: What does the pop operation do to a non-empty stack?
- 319: What does a trace table record?

## Per-lesson routing and deferred notes

| Lesson | Q3 skill | Q3 format | Q3 contract check | Q4 skill | Q4 format | Q4 contract check | Explicit deferred Q4 note |
|---|---|---|---|---|---|---|---|
| 001 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Binary arithmetic and masks | text | pass | — |
| 002 | Other / concise explanation | legacy-steps | pass | Binary arithmetic and masks | code | pass | — |
| 003 | Binary arithmetic and masks | text-only | pass | Binary arithmetic and masks | code, text | pass | — |
| 004 | Binary arithmetic and masks | text-only | pass | Binary arithmetic and masks | code, text | pass | — |
| 005 | Binary arithmetic and masks | legacy-steps | pass | Binary arithmetic and masks | code | pass | — |
| 006 | Binary arithmetic and masks | legacy-steps | pass | Binary arithmetic and masks | code, text | pass | — |
| 007 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Binary arithmetic and masks | code, text | pass | — |
| 008 | Other / concise explanation | legacy-steps | pass | Floating/fixed point | text, code, normalise | pass | — |
| 009 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Binary arithmetic and masks | code | pass | — |
| 010 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 011 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Floating/fixed point | code, text | pass | — |
| 012 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Floating/fixed point | text, normalise | pass | — |
| 013 | Other / concise explanation | text-only | pass | Floating/fixed point | code, text | pass | — |
| 014 | Other / concise explanation | text-only | pass | Floating/fixed point | code, text | pass | — |
| 015 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 016 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Parallel processing | text | pass | — |
| 017 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 018 | Other / concise explanation | text-only | pass | Floating/fixed point | code, text, normalise | pass | — |
| 019 | Linked lists | text-only | pass | Programming | code | pass | — |
| 020 | Linked lists | text-only | pass | Programming | code | pass | — |
| 021 | Linked lists | text-only | pass | Programming | code | pass | — |
| 022 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 023 | Hash tables | text-only | pass | Stacks and queues | structure-trace, text | pass | — |
| 024 | Trees | text-only | pass | Trace and array states | text, code | pass | — |
| 025 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Graphs and pathfinding | matrix, text | pass | — |
| 026 | Other / concise explanation | text-only | pass | Stacks and queues | structure-trace, text | pass | — |
| 027 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Floating/fixed point | text, code | pass | — |
| 028 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 029 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 030 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Karnaugh maps | kmap-stepper | pass | — |
| 031 | Trees | bst-stepper | pass | Floating/fixed point | code, text, normalise | pass | — |
| 032 | Stacks and queues | structure-trace | pass | Binary arithmetic and masks | code, text | pass | — |
| 033 | Stacks and queues | structure-trace | pass | Hash tables | code, comparison-table | pass | — |
| 034 | Trees | bst-stepper | pass | Stacks and queues | structure-trace | pass | — |
| 035 | Other / concise explanation | comparison-table | pass | Binary arithmetic and masks | text, code | pass | — |
| 036 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Searching | legacy-trace | pass | — |
| 037 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Karnaugh maps | kmap-stepper | pass | — |
| 038 | Stacks and queues | structure-trace | pass | Programming | code | pass | — |
| 039 | Searching | text-only | pass | Programming | code | pass | — |
| 040 | Stacks and queues | structure-trace | pass | Parallel processing | code | pass | — |
| 041 | Adders | code | pass | Programming | code | pass | — |
| 042 | Flip-flops | text-only | pass | Programming | code | pass | — |
| 043 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 044 | Flip-flops | comparison-table | pass | Programming | code | pass | — |
| 045 | Stacks and queues | structure-trace | pass | Programming | code | pass | — |
| 046 | Other / concise explanation | comparison-table | pass | Stacks and queues | structure-trace, code | pass | — |
| 047 | Other / concise explanation | text-only | pass | Other / concise explanation | code, comparison-table | pass | — |
| 048 | Recursion traces | text-only | pass | Flip-flops | comparison-table | pass | — |
| 049 | Other / concise explanation | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 050 | Stacks and queues | text-only | pass | Programming | code | pass | — |
| 051 | Other / concise explanation | text-only | pass | Linked lists | comparison-table | pass | Linked-list pointer diagram |
| 052 | Trees | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 053 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Graphs and pathfinding | matrix | pass | — |
| 054 | Hash tables | text-only | pass | Hash tables | comparison-table | pass | Hash table probing diagram |
| 055 | Trees | text-only | pass | Stacks and queues | structure-trace | pass | Queue-to-stack transfer sequence |
| 056 | Stacks and queues | text-only | pass | Graphs and pathfinding | comparison-table | pass | BFS graph and queue |
| 057 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 058 | Hash tables | text-only | pass | Trees | bst-stepper | pass | — |
| 059 | Other / concise explanation | text-only | pass | Searching | legacy-trace | pass | — |
| 060 | Other / concise explanation | text-only | pass | Flip-flops | comparison-table | pass | Clock / D / Q timing diagram |
| 061 | Other / concise explanation | text-only | pass | Trace and array states | comparison-table | pass | — |
| 062 | Other / concise explanation | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 063 | Other / concise explanation | text-only | pass | Boolean algebra | code | pass | — |
| 064 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 065 | Stacks and queues | text-only | pass | Searching | legacy-trace | pass | — |
| 066 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 067 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | Directed graph before/after |
| 068 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 069 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 070 | Searching | text-only | pass | Sorting | comparison-table | pass | Merge sort split/merge visual |
| 071 | Searching | text-only | pass | Programming | code | pass | — |
| 072 | Other / concise explanation | text-only | pass | Parallel processing | code | pass | — |
| 073 | Trace and array states | text-only | pass | Floating/fixed point | code | pass | — |
| 074 | Trees | text-only | pass | Programming | code | pass | — |
| 075 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 076 | Trees | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 077 | Complexity | text-only | pass | Programming | code | pass | — |
| 078 | Searching | legacy-steps | pass | Complexity | comparison-table | pass | — |
| 079 | Trace and array states | text-only | pass | Programming | code | pass | — |
| 080 | Linked lists | text-only | pass | Trees | bst-stepper | pass | — |
| 081 | Other / concise explanation | text-only | pass | Sorting | comparison-table | pass | Bubble sort array states |
| 082 | Sorting | text-only | pass | Sorting | comparison-table | pass | Insertion sort shifts |
| 083 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | BFS graph and queue |
| 084 | Searching | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph / shortest path |
| 085 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | A* candidate graph if useful |
| 086 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 087 | Other / concise explanation | text-only | pass | Sorting | comparison-table | pass | Merge sequence |
| 088 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 089 | Flip-flops | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 090 | Trees | text-only | pass | Adders | comparison-table | pass | — |
| 091 | Stacks and queues | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 092 | CPU and LMC | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 093 | Other / concise explanation | text-only | pass | CPU and LMC | comparison-table | pass | CPU/memory bus diagram |
| 094 | CPU and LMC | text-only | pass | Floating/fixed point | code | pass | — |
| 095 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 096 | Trees | text-only | pass | CPU and LMC | comparison-table | pass | Accumulator trace visual if useful |
| 097 | Adders | text-only | pass | CPU and LMC | comparison-table | pass | LMC mailbox visual if useful |
| 098 | Other / concise explanation | text-only | pass | CPU and LMC | comparison-table | pass | LMC mailbox visual if useful |
| 099 | Other / concise explanation | text-only | pass | Boolean algebra | code | pass | — |
| 100 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 101 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 102 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | BFS graph and queue |
| 103 | Other / concise explanation | text-only | pass | Parallel processing | code | pass | Multicore waves |
| 104 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 105 | Other / concise explanation | text-only | pass | Flip-flops | comparison-table | pass | Clock / D / Q timing diagram |
| 106 | Trace and array states | text-only | pass | Adders | comparison-table, code | pass | Connected full adders |
| 107 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Searching | legacy-trace | pass | — |
| 108 | Linked lists | text-only | pass | Trees | bst-stepper | pass | — |
| 109 | Stacks and queues | text-only | pass | Trace and array states | comparison-table | pass | — |
| 110 | Adders | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 111 | Searching | text-only | pass | Boolean algebra | comparison-table | pass | Logic circuit if useful |
| 112 | Trees | text-only | pass | Programming | code | pass | — |
| 113 | Complexity | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 114 | Binary arithmetic and masks | text-only | pass | Linked lists | comparison-table | pass | Linked-list removal |
| 115 | Other / concise explanation | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 116 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 117 | Other / concise explanation | text-only | pass | Sorting | comparison-table | pass | Bubble sort array states |
| 118 | Linked lists | text-only | pass | Trees | comparison-table | pass | BST before/after leaf removal |
| 119 | Stacks and queues | text-only | pass | Programming | code | pass | — |
| 120 | Flip-flops | text-only | pass | Floating/fixed point | code | pass | — |
| 121 | Searching | text-only | pass | Boolean algebra | code | pass | — |
| 122 | Trees | text-only | pass | Parallel processing | code | pass | — |
| 123 | Other / concise explanation | text-only | pass | Hash tables | comparison-table | pass | Hash probing diagram |
| 124 | Binary arithmetic and masks | text-only | pass | Linked lists | comparison-table | pass | Linked-list insertion |
| 125 | Adders | text-only | pass | CPU and LMC | comparison-table | pass | CPU register transfer |
| 126 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 127 | Other / concise explanation | text-only | pass | Other / concise explanation | comparison-table | pass | — |
| 128 | Other / concise explanation | text-only | pass | Trees | bst-stepper | pass | — |
| 129 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Other / concise explanation | code | pass | — |
| 130 | Trees | text-only | pass | Graphs and pathfinding | comparison-table | pass | BFS graph and queue |
| 131 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 132 | Stacks and queues | text-only | pass | Complexity | comparison-table | pass | — |
| 133 | Searching | text-only | pass | Programming | code | pass | — |
| 134 | Hash tables | text-only | pass | Graphs and pathfinding | matrix | pass | — |
| 135 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 136 | Other / concise explanation | text-only | pass | Searching | legacy-trace | pass | — |
| 137 | Adders | text-only | pass | Databases and SQL | comparison-table | pass | Related tables/key links |
| 138 | Stacks and queues | text-only | pass | Networking and security | comparison-table | pass | — |
| 139 | Other / concise explanation | text-only | pass | Sorting | comparison-table | pass | Merge sequence |
| 140 | Binary arithmetic and masks | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 141 | Boolean algebra | text-only | pass | CPU and LMC | comparison-table | pass | LMC mailbox visual if useful |
| 142 | Stacks and queues | text-only | pass | Trace and array states | comparison-table | pass | — |
| 143 | Other / concise explanation | text-only | pass | Floating/fixed point | code | pass | — |
| 144 | Trace and array states | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 145 | Searching | text-only | pass | Karnaugh maps | kmap-stepper | pass | — |
| 146 | Stacks and queues | text-only | pass | Boolean algebra | code | pass | — |
| 147 | Other / concise explanation | text-only | pass | Networking and security | comparison-table | pass | TCP/IP encapsulation |
| 148 | Other / concise explanation | text-only | pass | Databases and SQL | comparison-table | pass | 2NF table relationships |
| 149 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph and route |
| 150 | Databases and SQL | text-only | pass | Programming | code | pass | — |
| 151 | Databases and SQL | text-only | pass | Networking and security | comparison-table | pass | Network topology and forwarding |
| 152 | Searching | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 153 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | CPU and LMC | comparison-table | pass | CPU register transfer |
| 154 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Databases and SQL | comparison-table | pass | Related records and invalid FK |
| 155 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 156 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 157 | Searching | text-only | pass | Networking and security | comparison-table | pass | Client/server encryption stages |
| 158 | Databases and SQL | text-only | pass | Memory mapping | comparison-table | pass | Page/frame mapping |
| 159 | Networking and security | text-only | pass | Complexity | comparison-table | pass | — |
| 160 | Other / concise explanation | text-only | pass | Databases and SQL | comparison-table | pass | 2NF table relationships |
| 181 | Stacks and queues | text-only | pass | Programming | code | pass | — |
| 182 | Recursion traces | text-only | pass | Recursion traces | structure-trace, code | pass | — |
| 183 | Other / concise explanation | text-only | pass | Recursion traces | comparison-table | pass | Recursive call and return states |
| 184 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Sorting | comparison-table | pass | Bubble sort array states |
| 185 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Sorting | comparison-table | pass | Bubble sort early exit passes |
| 186 | Other / concise explanation | text-only | pass | Sorting | comparison-table | pass | Insertion sort shifts |
| 187 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Sorting | comparison-table | pass | Merge sequence |
| 188 | Other / concise explanation | text-only | pass | Searching | legacy-trace | pass | — |
| 189 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Graphs and pathfinding | matrix | pass | — |
| 190 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Graphs and pathfinding | comparison-table | pass | Weighted graph and shortest path |
| 191 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 192 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 193 | Binary arithmetic and masks | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 194 | Binary arithmetic and masks | text-only | pass | Floating/fixed point | code | pass | — |
| 195 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Floating/fixed point | code, normalise | pass | — |
| 196 | Flip-flops | text-only | pass | Programming | code | pass | — |
| 197 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Stacks and queues | structure-trace | pass | — |
| 198 | Recursion traces | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 199 | Searching | text-only | pass | Linked lists | comparison-table | pass | Linked-list pointer changes |
| 200 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Trees | bst-stepper | pass | — |
| 201 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Hash tables | comparison-table | pass | Hash table insertion and probing |
| 202 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Boolean algebra | code | pass | — |
| 203 | Other / concise explanation | text-only | pass | Karnaugh maps | kmap-stepper | pass | — |
| 204 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Adders | comparison-table, code | pass | Connected full adders |
| 205 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 206 | Linked lists | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 207 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 208 | Programming | text-only | pass | Programming | code | pass | — |
| 209 | Binary arithmetic and masks | text-only | pass | Floating/fixed point | code | pass | — |
| 210 | Searching | text-only | pass | Parallel processing | code | pass | — |
| 211 | Other / concise explanation | text-only | pass | Hash tables | comparison-table | pass | Hash lookup probing |
| 212 | Sorting | text-only | pass | Graphs and pathfinding | matrix | pass | — |
| 213 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Floating/fixed point | code | pass | — |
| 214 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Binary arithmetic and masks | code | pass | — |
| 215 | Stacks and queues | text-only | pass | Boolean algebra | code | pass | — |
| 216 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 217 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Sorting | comparison-table | pass | List-based quicksort partition |
| 218 | Trace and array states | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph and path |
| 219 | Searching | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph and previous nodes |
| 220 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 221 | Graphs and pathfinding | text-only | pass | Graphs and pathfinding | comparison-table | pass | A* candidate updates |
| 222 | Graphs and pathfinding | text-only | pass | Sorting | comparison-table | pass | Quicksort sublists |
| 223 | Linked lists | text-only | pass | Linked lists | comparison-table | pass | Linked-list pointers |
| 224 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Trees | bst-stepper | pass | — |
| 225 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 226 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Trees | comparison-table | pass | Tree traversal diagram |
| 227 | Other / concise explanation | text-only | pass | Trace and array states | comparison-table | pass | — |
| 228 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 229 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 230 | Other / concise explanation | text-only | pass | Programming | comparison-table | pass | — |
| 231 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 232 | Recursion traces | text-only | pass | Trace and array states | comparison-table | pass | — |
| 233 | Other / concise explanation | text-only | pass | Other / concise explanation | comparison-table | pass | Development cycles |
| 234 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Programming | code | pass | — |
| 235 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Other / concise explanation | comparison-table | pass | — |
| 236 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 237 | Other / concise explanation | text-only | pass | Parallel processing | comparison-table | pass | — |
| 238 | Graphs and pathfinding | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph and shortest path |
| 239 | Other / concise explanation | text-only | pass | Parallel processing | code | pass | — |
| 240 | Other / concise explanation | text-only | pass | Trace and array states | comparison-table | pass | — |
| 241 | Other / concise explanation | text-only | pass | Other / concise explanation | comparison-table | pass | Booking dependency flow |
| 242 | Other / concise explanation | text-only | pass | Boolean algebra | code | pass | — |
| 243 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Adders | comparison-table, code | pass | Connected full adders |
| 244 | Other / concise explanation | text-only | pass | Searching | legacy-trace | pass | — |
| 245 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Karnaugh maps | kmap-stepper | pass | — |
| 246 | Recursion traces | text-only | pass | Programming | code | pass | — |
| 247 | Sorting | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 248 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Flip-flops | comparison-table | pass | Clock / D / Q timing diagram |
| 249 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 250 | Graphs and pathfinding | text-only | pass | Searching | legacy-trace | pass | — |
| 251 | Complexity | text-only | pass | Boolean algebra | code | pass | — |
| 252 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Flip-flops | comparison-table | pass | Clock/D/Q timing diagram |
| 253 | Other / concise explanation | text-only | pass | Parallel processing | comparison-table | pass | Parallel and dependent task timeline |
| 254 | Other / concise explanation | text-only | pass | Adders | comparison-table, code | pass | Connected full adders |
| 255 | CPU and LMC | text-only | pass | Searching | legacy-trace | pass | — |
| 256 | Parallel processing | text-only | pass | Programming | code | pass | — |
| 257 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Binary arithmetic and masks | code | pass | — |
| 258 | Parallel processing | text-only | pass | CPU and LMC | comparison-table | pass | CPU register transfer |
| 259 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 260 | Memory mapping | text-only | pass | Sorting | comparison-table | pass | Bubble sort array states |
| 261 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 262 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Sorting | comparison-table | pass | Merge sequence |
| 263 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 264 | Other / concise explanation | text-only | pass | Scheduling | comparison-table | pass | Scheduling timeline |
| 265 | Scheduling | text-only | pass | Memory mapping | comparison-table | pass | Page/frame mapping |
| 266 | Other / concise explanation | text-only | pass | Parallel processing | code | pass | — |
| 267 | Scheduling | text-only | pass | Boolean algebra | code | pass | — |
| 268 | Scheduling | text-only | pass | Sorting | comparison-table | pass | Quicksort sublists |
| 269 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 270 | Other / concise explanation | text-only | pass | Karnaugh maps | matrix, comparison-table | pass | Three-input blank K-map question resource |
| 271 | Other / concise explanation | text-only | pass | Floating/fixed point | code | pass | — |
| 272 | Databases and SQL | text-only | pass | Programming | code | pass | — |
| 273 | Other / concise explanation | text-only | pass | CPU and LMC | comparison-table | pass | LMC mailbox states |
| 274 | Other / concise explanation | text-only | pass | Other / concise explanation | comparison-table | pass | — |
| 275 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Trees | bst-stepper | pass | — |
| 276 | Other / concise explanation | text-only | pass | Databases and SQL | comparison-table | pass | Key relationships |
| 277 | Databases and SQL | text-only | pass | Databases and SQL | comparison-table | pass | 2NF relationships |
| 278 | Other / concise explanation | text-only | pass | Databases and SQL | code, comparison-table | pass | — |
| 279 | Databases and SQL | text-only | pass | Other / concise explanation | code, comparison-table | pass | Join links |
| 280 | Other / concise explanation | text-only | pass | Scheduling | comparison-table | pass | SRT scheduling timeline |
| 281 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 282 | Other / concise explanation | text-only | pass | Searching | legacy-trace | pass | — |
| 283 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Networking and security | comparison-table | pass | Network topology |
| 284 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Networking and security | comparison-table | pass | Packet reassembly |
| 285 | Other / concise explanation | text-only | pass | Networking and security | comparison-table | pass | Network defence layers |
| 286 | Binary arithmetic and masks | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 287 | Compression | text-only | pass | Compression | code | pass | — |
| 288 | Other / concise explanation | text-only | pass | Flip-flops | comparison-table | pass | Clock/D/Q timing diagram |
| 289 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 290 | Memory mapping | text-only | pass | Adders | comparison-table, code | pass | Connected full adders |
| 291 | Networking and security | text-only | pass | Programming | code | pass | — |
| 292 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph and path |
| 293 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 294 | Other / concise explanation | text-only | pass | Trees | bst-stepper | pass | — |
| 295 | Authored Q3 (inspect HTML) | authored | authored: inspect lesson | Boolean algebra | code | pass | — |
| 296 | Other / concise explanation | text-only | pass | Stacks and queues | structure-trace | pass | — |
| 297 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 298 | Other / concise explanation | text-only | pass | Graphs and pathfinding | comparison-table | pass | A* candidate updates |
| 299 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 300 | Other / concise explanation | text-only | pass | Hash tables | comparison-table | pass | Hash probing diagram |
| 301 | Complexity | text-only | pass | Complexity | comparison-table | pass | — |
| 302 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 303 | File handling | text-only | pass | File handling | comparison-table | pass | File cursor and line-read states |
| 304 | Databases and SQL | text-only | pass | Databases and SQL | code, comparison-table | pass | — |
| 305 | Recursion traces | text-only | pass | Boolean algebra | code | pass | — |
| 306 | Databases and SQL | text-only | pass | Adders | comparison-table, code | pass | Connected full adders |
| 307 | Other / concise explanation | text-only | pass | Binary arithmetic and masks | code | pass | — |
| 308 | Stacks and queues | text-only | pass | Sorting | comparison-table | pass | Quicksort partition states |
| 309 | Searching | text-only | pass | Programming | code | pass | — |
| 310 | Recursion traces | text-only | pass | Recursion traces | comparison-table | pass | Recursive call stack and returns |
| 311 | Trace and array states | text-only | pass | Compression | code | pass | RLE runs and encoded storage |
| 312 | Flip-flops | text-only | pass | Karnaugh maps | matrix, comparison-table | pass | Three-input blank K-map resource and literal comparison |
| 313 | Memory mapping | text-only | pass | Scheduling | comparison-table | pass | Round-robin scheduling timeline |
| 314 | Other / concise explanation | text-only | pass | Programming | code | pass | — |
| 315 | Compression | text-only | pass | Floating/fixed point | code | pass | — |
| 316 | Other / concise explanation | text-only | pass | Memory mapping | comparison-table | pass | Page/frame mapping |
| 317 | Other / concise explanation | text-only | pass | Databases and SQL | comparison-table | pass | Database key relationships |
| 318 | Compression | text-only | pass | Memory mapping | comparison-table | pass | DNS and routing diagram |
| 319 | Trace and array states | text-only | pass | Graphs and pathfinding | comparison-table | pass | Weighted graph and shortest path |
| 320 | Boolean algebra | text-only | pass | Stacks and queues | structure-trace | pass | — |

## Progress

Audit baseline committed. All visual implementation, browser checks and pedagogical sign-off pending except previously teacher-verified pilots. Next: review compatibility exceptions and pilot aligned binary/floating-point working; preserve existing agreed designs.

## Visual phase 1 — binary arithmetic and floating/fixed point (12 December 2026)

- Scope reviewed: 49 Q4 records and 11 relevant bank-owned Q3 records. Classification is the baseline routing, not a claim about the remaining authored Q3 slots.
- Verified taught conventions directly in L003, L004, L006 and L007. In particular L006/L007 require a temporary extra sign bit for the working sum, sign extension, alignment by arithmetic right shift and normalisation. No change to earlier source lessons.
- Recomputed all 13 floating-point addition/subtraction results independently, with exact signed mantissas and exponents; all results agreed with the stored final values. Verified 39 additional arithmetic expressions/conversions (including Q3), without claiming browser execution. L001 concept checked by inspection (256 patterns, 0–255).
- Changed 36 Q4 answers and 5 Q3 answers, using existing structured code, text and normalise blocks only. Kept the question wording, sources, Q1/Q2, other lesson phases and renderer/CSS/JS unchanged. Existing simple definitions retained. L257 now explicitly reports bits AND bytes; L091 explicitly reports both requested forms of the mask/result. Multi-operation binary arithmetic now uses numbered steps with aligned working. Q3 calculations use the same structured typography as Q4. The duplicated L005/L006 Q3 question is preserved for separate retrieval-content review, not changed during visual work.
- Bank commit `caa4654952d840818a6dcc2f1296ab9b10a0dc6a`. Revised Q4 IDs: 004, 006, 007, 008, 011, 014, 018, 031, 069, 073, 076, 089, 091, 092, 094, 110, 116, 120, 131, 143, 144, 156, 193, 194, 195, 209, 213, 214, 249, 257, 259, 263, 271, 286, 289, 297, 315. Revised Q3 IDs: 003, 004, 005, 006, 193.
- Status: content presentation and arithmetic pass completed; actual desktop/mobile fit and bank overlay pending. L031 was previously locally approved but revised arithmetic now needs a recheck. For shifts, static aligned before/after values and explicit fill/discard rules are retained for this pilot; boxed directional bit graphics may be assessed later if the classroom preview shows a genuine need. No new renderer or per-lesson styling added.
- Local pilot links: L031 Q4 subtraction, L315 Q4 multi-shift subtraction, L195 Q4 wider sum, L004 Q3/Q4, L089 Q4 overflow, L259 Q4 masks. Check 1280×720, 1366×768, 1920×1080 and phone, especially four-step subtraction. If overflow occurs, reduce redundant words or consolidate compact working without shrinking text or adding independent controls.
- Next: approve representative local views, then Karnaugh map family (7 Q4s; L037 guided exception deferred).

## Classroom fit exception — L315 calculation stepper pilot

Teacher reported scrolling on the projected L315 Do Now answer. Added an opt-in `worked.presentation: "stepper"` mode to the existing H446 structured renderer, using the existing `lesson-stepper` navigation contract and existing typography. Only L315 Q4 opts in. Its existing four authored calculation steps are displayed one at a time; final answer appears on the fourth step. No separate controls, automatic playback, CSS changes or arithmetic/content changes. Updated import/entry cache versions for the pilot. Source checks confirm sole opt-in and four stages; actual navigation, direct-phase reset, sequential resume, desktop and mobile fit require local browser verification. Renderer commit `6cc3a9d5e9e2a7a5748e9e01869f58be2c17c97c`; bank commit `923d81b8e2cfa3ea7dd930ccf7a5ea00d07b886c`. Local pilot: http://localhost:8000/lessons/h446/lesson-315/index.html#do-now. Await teacher visual approval before extending to other complex calculations. Karnaugh map extension remains pending; L037 unchanged.

### L315 pilot accepted; floating-point rollout

Teacher confirmed L315 works locally. Applied the approved opt-in to 12 additional Q4 records: 008, 011, 014, 018, 031, 073, 094, 120, 143, 195, 213, 271 (13 total including L315). Source-level checks confirm only the presentation flag changed. Bank commit `61be69c6433ab2751b6488d1c8125e2724e4d54e`. Five shorter floating/fixed-point records remain static. No further renderer, CSS, navigation or lesson entry changes. L315 locally accepted; other lessons require representative local browser checks after pulling latest main, and fresh reload if stale assets remain cached. Next: resume Karnaugh map pilot, L270, keeping L037 deferred.

## Karnaugh map phase — three-input pilot L270

Reviewed all seven Q4 records (030, 037, 145, 203, 245, 270, 312). Independently checked each stored cell against its simplified literal (36 cell checks total); all agree. L203 New Learning explicitly teaches three-variable Gray-order grouping, including this group of four. Existing two-variable map geometry and stage content retained; the shared renderer now accepts three-input maps with one non-wrapping rectangular group of four covering all 1s. It uses the same SVG, classes, stage indicator and existing main lesson navigation; highlights kept/changing literals individually, including B/C within the column label. The pilot uses the existing stated input combinations plus a labelled blank 2×4 grid (not an additional eight-row truth table) to limit question-card height. No answers or group outlines on the blank resource. Only L270 bank content opts into the new format; L312 retains its static matrix/table until local approval. L037 remains deferred. No CSS changes; only shared renderer and cache import/entry versions changed. Renderer commit `9c4d8e1930c888b2872c0a7ad054b6d056c20020`, bank commit `5e175e2dfbacb40ea55641a10dec27d705f9d2c2`. No browser test or classroom fit asserted. Local pilot: http://localhost:8000/lessons/h446/lesson-270/index.html?v=kmap3pilot1#do-now. Regression spot-check L030 and L315. Wrapped, multiple groups and four-variable stepper cases remain unsupported and must not be represented as implemented.

### K-map simplification-only format — teacher-approved revision

Teacher requested completed question maps rather than asking students to populate blank maps. Revised six active Q4 questions (030, 145, 203, 245, 270, 312) to use a completed but ungrouped resource and three answer stages. L037 remains unchanged and deferred. All 32 output cells and group membership checks across the six maps agree with the existing simplified expressions. No final expression or group markings in the question resource. Reused existing SVG styling and central stepper navigation; no CSS changes. Updated shared renderer and cache import/entry versions; no other teaching phase content changed. Renderer commit `65efe586db4041f3f501c39fa88a13859510b1b2`, bank commit `b4ef6cba59fa55187bb4fcb15a781a8aa9bfb1f8`. Teacher has approved the proposed format, not yet verified the new browser rendering. Local checks: 270, 312 and regression check 030. Four-variable, overlapping and wrap-around groups remain future work.

## Stack, queue and recursion phase — 12 December 2026

Reviewed the 20 Q4 and 25 Q3 slots in these skill groups, including L046 which is classified with stacks but traces recursion. Checked L020, L045 and L182 taught conventions: indexed array stacks, linear queues without reusing earlier slots, and recursive calls storing separate parameters and pending work. Reused existing structure-trace, comparison-table and opt-in worked calculation stepper. Changed all 20 Q4s and four Q3s (032, 033, 040, 109). Longer sequences use compact stages with at most three adjacent states and a repeated boundary state to maintain continuity; short Q3 definitions and two-state visuals remain static. L109 retains its letter-labelled queue using a compact table rather than introducing a new string-cell renderer. L055 shows FIFO source and LIFO destination views of the same transfer; L247 separates the stack and queue stages. Four recursive challenges (046, 182, 183, 310) show active parameter values in stack boxes, pending operations and returned values; L310 uses first/full stack snapshots to avoid squeezing four states. Returned frame values are distinct from function results; no misleading popped-n-as-return label. Checked 92 ordinary stack/queue transitions for pointer movement, retained values and removed items, and checked four recursive final results. Preserved question wording and source references, Q1/Q2, other phases and existing typography. No CSS/JS changes. Bank commits `d19268ad4b505536313644e905003b2a3b880e11` and `04260c42b48e305a19f7f42aa34d62be3b70f879`. Actual classroom fit, navigation, and C# execution remain pending; check L049, L055, L198, L310 and L320 locally. Next: trees and linked lists. L036/037 remain deferred.

## Trees and linked lists phase — 12 December 2026

Reviewed 15 bank-owned Q4 and 20 bank-owned Q3 records in these two groups. Checked source lessons L019, L022, L052, L056, L198 and L199 for the pointer, insertion, deletion and traversal conventions. Retained eight Q4 and two Q3 existing BST insertion steppers; independently simulated all ten insertion sequences and checked stored parent/side data. Left 18 concise Q3 recall definitions unchanged. Changed seven Q4 worked answers only: L051, L114, L124, L199 and L223 now show compact aligned before/after pointer chains and the required assignments; L118 shows the before/after tree for leaf removal; L226 shows the tree and the two traversal orders. Five linked-list pointer sequences and both traversal orders checked independently; L118 leaf removal checked by inspection against the taught rule. Existing code and comparison-table blocks reused, not new SVG components. Prompts, final answers, sources, Q1/Q2, other phases, CSS, JS and navigation unchanged. Bank commit `293999efd51a8bb5030fb00d786f1423c2139b89`. All seven are source-checked, not browser-verified: local classroom fit and typography need checking, especially L114, L118 and L226. Dedicated graphical SVG pointer/tree snapshots remain a possible refinement after preview, not implemented in this phase. Next: hash tables. L036/037 remain deferred.

### L223 linked-list SVG pilot — teacher requested revision

Teacher reported clipping and inadequate visual working in the aligned text L223 answer. Replaced only L223 Q4 working with a new explicit linked-list insertion-after-non-tail-node SVG stepper, using existing pilot SVG styles and central lesson-stepper navigation. Three states: original list with new node disconnected; new node points to old successor (next[3] = next[1]); previous node points to new node (next[1] = 3). Highlighted new node and changed pointer; null shown in every stage. Question wording, source, final answer and all other bank records retained. No CSS edits or J277-specific changes. Updated H446 renderer, loader import versions and L223 entry cache version. Pilot requires browser/classroom fit, mobile, reset and back/next verification. Other linked-list and tree visuals await approval. Front insertion, removal and tail insertion are not yet supported by this component.

### Linked-list SVG rollout — L223 teacher accepted

Teacher confirmed L223 preview looks good. Extended the same H446 stepper to front insertion (L051, L124), bypass removal (L114) and existing middle insertion (L199); L223 bank record retained. Removal shows two stages and distinguishes a logically bypassed node from clearing its stored pointer. L114 final note explicitly repeats the traversal. Checked the five resulting sequences against the reviewed answers. No CSS or navigation changes; cache versions refreshed in affected entries and H446 loader chain. All five now use the SVG stepper; only L223 has teacher preview approval (before this extension). Local regression and new operation previews pending. Next: separate tree deletion/traversal SVG pilot.

### Legacy Year 12 worked-answer overlay compatibility

Teacher screenshot of L051 showed the original authored question and answer, despite the linked-list rollout. Inspection identified the shared worked replacement's mandatory direct h2 title guard. L051, L114, L124, L118, L049 and L055 use legacy review markup with a review-number and review-question but no h2. Removed only the mandatory title guard and made the existing title update conditional, matching the text replacement contract. No new heading is inserted; existing styling and navigation retained. This shared H446 correction also permits otherwise valid structured bank records in other legacy Year 12 cards to replace their authored fallback. Refresh cache chain for the six legacy entries listed above plus L199 and L223; remaining lessons may require hard reload. No bank, CSS, question wording or J277-specific changes. Source inspection confirms the mismatch and guard fix; actual local rendering and any wider legacy overlay effects remain to be checked. Next: teacher verifies L051 and L114, then representative L049/L055 and L223 regression.

### Final-answer content classification — 12 December 2026

Teacher identified L049 required x/top values shown in smaller note typography. Standard for H446 and future J277 migration: discrete requested final results, outputs, indexes and assignments belong in the prominent final-answer value (or the structured expected-results/table/diagram where that is the actual answer); explanatory reasoning and incidental checks remain normal-sized notes. Do not use notes to hide a separately requested discrete answer. Inventory: 307 structured records, 137 containing a final note; reviewed note-bearing records against prompts and working. Reclassified 32 final records: 109:q4, 113:q4, 114:q4, 115:q4, 118:q4, 125:q4, 140:q4, 144:q4, 146:q4, 152:q4, 154:q4, 197:q4, 198:q4, 202:q4, 206:q4, 230:q4, 247:q4, 251:q4, 264:q4, 267:q4, 295:q4, 296:q4, 297:q4, 320:q4, 003:q3, 003:q4, 023:q4, 026:q4, 032:q4, 034:q4, 049:q4, 062:q4. Only final.value and final.note changed; question wording, mapping, working, test data, renderer, navigation and CSS unchanged. Included selected missing final summaries already supported by working (L109, L125, L264), not a complete audit of every note-free record. L049 final explicitly labels stack, x and top. Longer combined values require local fit/wrapping check, particularly L118 and L154; no claim of browser verification. J277 implementation untouched during parallel migration; apply same content rule there in its own workflow.

### Tree operation SVG pilots — 12 December 2026

L118 Q4 now uses a three-stage leaf deletion diagram (original, locate, clear parent pointer); L226 Q4 uses four stages for post-order and breadth-first traversal, with numbered visit badges and final orders on separate prominent lines. Explicit depth-two tree topology stored in the central bank. Independently checked L118 leaf/parent/side and L226 post-order D,E,B,F,C,A and breadth-first A,B,C,D,E,F. Existing BST insertion and linked-list components retained; new renderer uses existing pilot styles and central navigation; no CSS changes. Only L118/L226 Q4 working and equivalent final-answer layout changed; LHS wording, source refs, other bank records and other phases unchanged. H446 loader and two lesson cache versions refreshed. Browser/classroom fit, mobile, navigation and regression remain to be verified locally. LHS scenario and objective-dependency audit intentionally deferred until the visualisation work is complete, as agreed. Next: hash tables after pilot review.

### Hash-table SVG pilot — L054

Teacher accepted the tree-operation previews. Reviewed six Q4 and four Q3 hash-table records. L023 teaches fixed row/slot buckets; L033 teaches linear probing with a documented terminology rationale. Keep these collision models distinct. Pilot L054 only: indexed SVG cells, one insertion per stage, amber occupied probes, numbered check order and green newly stored key; explanation explicitly identifies wrap-around. Independently checked probe paths 6; 6,0; 6,0,1 and final indexes 6,0,1. Existing central stepper controls and styles reused; no CSS changes, no LHS/mapping changes. Remaining hash records unchanged pending teacher approval. Local rendering, stage navigation and fit still unverified. Lookup and fixed buckets require separate handling; do not present them as linear insertion. LHS scenario/dependency review remains deferred.

### Hash-table rollout — 12 December 2026

Teacher agreed to proceed after L054 pilot. Existing insertion stepper extended to L123, L201 and L300 without changing its implementation. Added lookup mode for L211 (table stays unchanged; numbered probes; match or empty slot) and fixed row/slot bucket mode for L033 (collisions stay in the same row). Independently recomputed and compared every new trace against the reviewed original tables, including final bucket contents. All five match. Q3 definitions, prompts, source references, final values and other bank records retained. No CSS or navigation changes. L054 retained; cache import versions refreshed. Teacher has not yet explicitly confirmed local rendering of the rollout; hard reload if necessary and verify L033, L211 and L300, particularly final-answer fit and row/slot labels. Next: sorting and searching. LHS scenario and dependency mapping remain deferred.

### Sorting and searching — L184 bubble-pass SVG pilot

Existing audit category: 16 sorting Q4, 10 searching Q4; reviewed the relevant central records. L109 linear-search comparison table additionally identified under the original taxonomy elsewhere. Independently recomputed all nine non-deferred binary-search legacy trace tables (L059,065,107,136,188,244,250,255,282); all match the taught midpoint and range-update rules in L025. Retain these trace tables for exam-format practice; L036 remains deferred. L184 Q4 pilot only: one adjacent comparison per stage, indexed before/after array, amber selected pair and arrows showing swap or no swap; final value prominent. Recomputed all four comparisons and matched the original table exactly. Existing CSS and central navigation reused. Only L184 Q4 working changed, no LHS wording, source refs or other bank records modified. Local fit/navigation pending. Remaining sorting work: L081/117/260 bubble passes, L185 early exit, L082/186 insertion shifts, L070/087/139/187/262 merge, L217/222/268/308 quicksort. No LHS changes until dependency audit.

### Bubble-sort SVG rollout — 12 December 2026

Teacher accepted L184 pilot. Reused the same before/after adjacent-pair stepper for L081, L117 and L260; extended it to opt-in early exit for L185 with shrinking pass bounds, pass number, comparisons per pass and explicit stop after a pass with no swaps. Independently recomputed all four traces and matched the prior tables exactly. L185 pass 1: 1,2,3,5 (3 comparisons); pass 2: 1,2,3,5 (2 comparisons, no swaps); total 5. L184 bank record retained. No question, final-answer field, source-ref, CSS or navigation changes. H446 cache chain and four affected entry versions refreshed. Local fit and regression unverified. Next: insertion sort L082/L186, then merge and quicksort. LHS and dependency audit remains deferred.

### Insertion-sort visualisations — 12 December 2026

L082 and L186 now show a saved key, each right shift (including the genuine duplicate array values during a shift), and the final insertion. Reusable opt-in component derives states from explicit input values with sorted-prefix validation; existing styles and central navigation retained. Independently recomputed and matched all eight states with the original tables, and inspected teaching examples in L080/L185. Only the two Q4 worked blocks changed; questions, final answers, source references, CSS, and other bank records preserved. H446 import and affected lesson entry versions refreshed. Local classroom rendering, navigation and fit not yet verified. Next: merge sort L070/087/139/187/262. LHS/dependency audit remains deferred.

### Merge-sort SVG rollout — 12 December 2026

L070 visualises split into singletons, both sorted pair merges and the final merge; L087/L139/L187/L262 visualise front-item comparisons and growing output. Equal items take the left first (L187); an exhausted list triggers copying without further comparison. Independently recomputed and matched all prior output rows and final answers, including L070 sorted pairs. Existing H446 visual styles and central navigation reused. Only five Q4 worked blocks changed; LHS wording, final answers, source refs, CSS and all other bank records retained. Cache chain and five entry versions refreshed. Local classroom fit/navigation not verified. Next: quicksort L217/L222/L268/L308. LHS and objective dependency review remains deferred.

### Quicksort SVG rollout — 12 December 2026

L217/L222/L268/L308 now use explicit first-item-pivot visualisation matching L216: smaller values left, equal or larger values right. Show requested partition levels (L222 two levels; L268 root and first smaller-sublist partition); L217/L308 show recursive partitions through the sorted sublists, then combine. Independently recomputed all partition rows and final sorted values and checked against the original worked tables. Existing final sorted result in L222/L268 retained as supplementary completion. Only four Q4 worked blocks changed; questions, final values, notes, source refs, CSS and other bank records preserved. Existing central navigation and styles reused; H446 cache chain and four lesson entry versions refreshed. All 16 sorting Q4 now have SVG worked answers; nine non-deferred binary-search trace tables verified and retained. L036 remains deferred. Local classroom rendering and fit still unverified. Next: graphs and pathfinding, subject to remaining audit inventory. LHS and dependency mapping remain deferred.

### Graphs and pathfinding — L053 adjacency-matrix pilot

Reviewed the 21 Q4 and four Q3 records from the original graph audit inventory. Six adjacency-matrix questions (L025/053/067/134/189/212), four BFS, eight Dijkstra and three A* score-only questions. L053 only: graph and matrix side by side, one edge per stage, paired highlighted cells for an undirected edge. Independently recomputed the final matrix and matched the existing answer exactly. The final matrix is the requested result and remains visible, rather than repeating just one row as a final summary. L021 source terminology retained. No CSS, question, source dependency, other bank records or navigation changes. Directed edges supported but not yet deployed; add/remove needs a separate operation mode. Preserve trace-table practice for pathfinding, and do not invent graph edges for A* score-only questions. Local fit/typography and navigation require review. LHS/dependency mapping remains deferred.

### Adjacency-matrix rollout — 12 December 2026

Teacher agreed to proceed after L053. L025/L189 show directed-edge construction; L067/L134/L212 show the original graph and matrix followed by each requested addition/removal in prompt order. Graph edges and matching matrix entries update together; undirected changes affect both entries, directed changes only one. Independently verified all five final matrices against previous worked answers. The complete matrix is the final answer. Original question wording, source refs, final fields, L053 bank record and all other records preserved; no CSS/navigation changes. H446 import and five entry versions refreshed. Local classroom rendering, particularly directed arrowheads and matrix size, still requires checking. Next: BFS L056/L083/L102/L130; no DFS question in this audited batch. LHS/dependency mapping remains deferred.

### Adjacency renderer syntax regression — 12 December 2026

Teacher reported L067 unchanged. Root cause: missing closing parenthesis in the adjacency operation equation prevented the entire ES module from parsing, so the loader fell back to authored Do Now content. Corrected that single expression, refreshed H446 loader/import and six adjacency entry cache versions. Parsed the full renderer and executed every structured worked answer using a lightweight mock DOM; 307 rendered, 318 stepper states traversed forward/back, no errors. Six adjacency examples rendered through every stage and produced the expected final matrices. This is programmatic renderer testing, not a real browser/board test. No bank, CSS, navigation or question changes. Local verification still required. Future renderer updates must pass full-module syntax and worked-answer smoke checks before commit.

### BFS presentation pilot — 12 December 2026

L083 Q4 uses the shared BFS stepper: initial queue, one processed vertex per stage, graph highlights, current queue, cumulative trace table and final traversal order. Existing question, source L053, final answer and all other bank records preserved. All five trace rows matched the previous answer; duplicate D is explicitly skipped at C. Full shared renderer parsed and 307 structured answers rendered; 324 stepper states checked forwards/backwards and reset via mock DOM. No CSS/navigation changes. Browser fit remains unverified; L056/L102/L130 await pilot approval. LHS/dependency review remains deferred.

### BFS rollout — 12 December 2026

L056/L102/L130 now use the same shared graph/queue/cumulative trace stepper as L083. All 14 new trace rows and three final orders agree with the earlier worked tables; duplicate discoveries remain suppressed. 307 structured answers and 341 stepper states checked forwards/backwards/reset with mock DOM. No renderer, CSS, navigation, prompt, final answer or dependency changes. Teacher agreed to continue; actual L083 and rollout browser fit still require local verification. Next: Dijkstra and A*; preserve exam trace-table practice.

### Dijkstra presentation pilot — 12 December 2026

L084 Q4 opts into a shared four-vertex non-negative weighted graph stepper. Start with zero/infinity distances; visit one vertex per stage, show updates and previous nodes, accumulate the original exam trace table, and reconstruct the final route. All four previous distance rows and final route A→B→C→D cost 6 match exactly; 307 structured answers and 346 stage states tested forward/back/reset in mock DOM. Original question and source L083 preserved. No CSS/navigation changes. Other seven Dijkstra and three A* questions await rollout. Browser fit and weight-label placement remain unverified; LHS review deferred.

### Dijkstra and A* rollout — 12 December 2026

Seven remaining Dijkstra records L149/L190/L218/L219/L238/L292/L319 use the shared L084 renderer. Independently checked explicit weighted edges against questions, all 28 recorded trace rows, final routes/costs and supplied predecessor notes. L085/L221/L298 use the existing calculation stepper and cumulative g/h/f table, with lowest-f selection and revised g where asked; all eleven score rows independently verified. No graph invented for score-only questions. Existing questions, final fields, source refs, renderer, CSS and navigation unchanged. 307 structured answers and 395 stepper states tested forwards/backwards/reset in mock DOM. Graph/pathfinding Q4 family implemented; local graph fit, edge weight labels and classroom navigation still need browser review. LHS/dependency audit deferred. Next: adders and flip-flops (logic and clock).

### Logic and clock — full-adder chain pilot L106 — 12 December 2026

Reviewed seven adder and six flip-flop Q4s and eleven related Q3s, inspected L030/L031 teaching. L106 pilot uses two connected full-adder blocks, right column first, carry passed left, then combine output bits; cumulative trace table retained. Both rows and original 101₂ = 5 matched. All 32 possible pairs of unsigned two-bit operands and initial carry tested; 307 structured answers and 398 stepper states validated with mock DOM forward/back/reset. No CSS/navigation, question or dependency changes. Other five connected-adder questions and independent input-triple L090 await rollout; flip-flop event trace pilot next. Q3 concise recall stays concise. Browser/board fit still unverified.

### Full-adder gate expansion — 12 December 2026

Teacher requested actual logic gates in the connected full-adder breakdown. Shared renderer revised to five stages: unresolved connected blocks; right full-adder five-gate circuit; right carry-out passed to left carry-in; left full-adder five-gate circuit; combined result. Only one expanded circuit displayed at a time. Two XOR, two AND and OR gate symbols with labelled intermediate values and fan-out junctions; gates evaluated from explicit inputs. All eight full-adder input triples and all 32 two-bit operand/carry combinations checked, plus 307 structured answers and 400 stage states forward/back/reset in mock DOM. L106 question, bank and dependency unchanged; no CSS/navigation changes. L106 local gate layout and typography still require teacher preview. Other adder records unchanged pending approval.

### Approved full-adder gate rollout — 12 December 2026

Teacher approved L106 five-stage gate breakdown. L204/L243/L254/L290/L306 now opt into the identical shared component. Checked original operands, carry-in, all ten trace rows, arithmetic and final answer; verified the same five-stage sequence and final-only result. 307 structured answers and 425 stage states validated forward/back/reset using mock DOM. No renderer/CSS/navigation/question/dependency changes; bank and cache entries updated only. Other five lesson layouts remain locally unverified. L090 is an independent set of single-adder triples, not a connected chain; next adapt the reusable five-gate circuit to that question, then flip-flops.

### Independent full-adder inputs L090 — 12 December 2026

Reuses the approved five-gate circuit and gate evaluation for three independent input triples (not a connected carry chain), one circuit per stage, with cumulative table and final-only summary. Original input triples, all three table rows and final answer checked exactly. 307 structured answers and 428 visualisation states checked forwards/backwards/reset with mock DOM. No question, CSS, navigation or dependency changes. All seven adder Q4s now implemented. Teacher agreed to defer LHS review until RHS complete. L090 browser appearance still requires preview; next D-type flip-flops.

### D-type flip-flop timing pilot L060 — 12 December 2026

L031 source rechecked: copy D only on rising clock edges, hold otherwise. L060 Q4 opts into shared CLK/D/Q schematic timing diagram and cumulative requested-event trace; Q revealed progressively. Unspecified falling edges and final data change placed schematically between stated events, not additional answer rows; no exact timing implied. Original four event rows and final answer matched. 16 rule-transition tests, 307 structured answers and 433 visualisation states checked forward/back/reset with mock DOM. No CSS/navigation, LHS or dependency changes. L060 browser fit awaits preview, remaining five Q4 records unchanged.

### Approved D-type flip-flop rollout — 12 December 2026

Teacher approved L060. L048/L105/L248/L252/L288 now use the same shared timing diagram and progressive Q trace. Checked all 21 requested event rows, final answers and every schematic transition for copy-on-rise/hold-otherwise. Extra clock/data transitions placed schematically only where required by the stated events; no extra answer rows or exact timing implied. 307 structured answers and 459 visualisation states checked forward/back/reset with mock DOM. Q3 recall and short L044 trace remain unchanged. All six flip-flop and seven adder Q4s implemented. No renderer, CSS, navigation, question or dependency changes in this rollout. Five additional lesson layouts remain locally unverified. Next: remaining RHS audit groups; LHS review deferred.

### CPU and LMC — L097 pilot — 12 December 2026

Reviewed nine CPU/LMC Q4, three scheduling Q4 and four baseline memory Q4; L318 has since become networking and is routed there instead. Checked L096 teaching conventions for INP/STA/LDA/ADD/OUT/HLT. L097 shared straight-line LMC pilot highlights each instruction, shows ACC, named mailbox, remaining input and cumulative output, and accumulates the exam trace table. Six original trace rows and final output 15 matched. 25 alternative input pairs checked; 307 structured answers and 465 stage states checked forward/back/reset in mock DOM. No question, code, CSS/navigation or source dependency changes. LMC support limited to reviewed straight-line subset and one data mailbox; no branches, SUB or overflow behaviour claimed. Browser fit unverified. Next: remaining three LMC records, register/bus trace, scheduling and page mapping.

### Approved LMC rollout — 12 December 2026

Teacher accepted the L097 presentation. L098/L141/L273 now use the same shared straight-line LMC instruction trace. All 18 original instruction rows and final outputs matched; L098 retains the LDA and ADD mailbox sequence. 307 structured answers and 483 stepper states checked forward/back/reset using mock DOM. No renderer, CSS, navigation, question, code or dependency changes. Local browser verification of rollout remains outstanding. Next: CPU register and bus traces.

### CPU fetch–decode–execute pilot L125 — 12 December 2026

L090/L092 teaching rechecked. Shared conceptual immediate-operand ADD trace: PC to MAR, memory read across address/control/data buses to MDR, MDR to CIR, CU decode, ALU result in ACC. Unrequested prior values unknown; PC shows original fetch address, not a complete PC increment trace. Original four register values and final answer matched. 64 input combinations and 307 structured answers, 488 stage states checked forward/back/reset in mock DOM. No CSS/navigation, LHS or dependency changes. Local layout and bus label placement await preview. Other CPU records unchanged.

### CPU registers and buses rollout — 13 December 2026

Teacher accepted L125. L153/L258 now reuse its FDE trace. L093 shows address/control/data transfers one at a time; L096 shows ALU arithmetic and ACC before/after. Checked all fourteen original register/bus/accumulator rows and final answers. Corrected shared FDE diagram boundary to include ALU inside CPU and labelled PC as starting address (not full PC increment). 307 structured answers and 504 stepper states checked forward/back/reset in mock DOM. No CSS/navigation, question or dependency changes. L093/L096 use new shared CPU focus component; browser fit remains unverified. All nine CPU/LMC Q4s implemented. Next: scheduling and memory mapping.

### CPU scheduling — 13 December 2026

L109/L110 teaching rechecked. L264 FCFS/SJF, L280 SRT (keep current process on ties), L313 RR (quantum 2, simultaneous arrivals) now use shared stepped Gantt charts with cumulative execution intervals, remaining burst and ready queue/set. All sixteen execution intervals, original completion times, and RR ready queue rows matched. SRT tie at time 3 explicitly explained. RR implementation restricted to simultaneous arrivals; no unspecified arrival/switch convention assumed. 307 structured answers and 520 stage states tested forward/back/reset in mock DOM. No CSS/navigation, LHS or dependency changes. Browser fit remains unverified. Next: three page-mapping Q4s.

### Compact scheduling presentation — 13 December 2026

Teacher requested time slice wording and board-friendly presentation. L313 authored prompt and shared RR explanation now use time slice; internal quantum field retained for compatibility. Shared scheduling renderer across L264/L280/L313 no longer duplicates growing Gantt chart in a cumulative table on working stages. Current explanation, remaining time and ready queue remain; final stage replaces chart with complete trace table and final answer. All sixteen interval and ready-state results unchanged; 307 structured answers and 523 stage states checked forward/back/reset in mock DOM, including chart visibility and final-only table. No CSS/navigation or dependency changes. Browser fit still requires teacher preview; wider global Do Now board-fit audit deferred until scheduling presentation is approved. Other terminology occurrences outside this authored question/renderer were not changed.

### Memory mapping — 13 December 2026

L107 teaching checked. L158/L265/L316 now use shared compact page-table translation: split virtual address into page and offset, map page to frame and preserve offset, then calculate physical address. Missing page shows load/update requirement without assuming a destination frame. All eight original address rows matched; 21 additional page-boundary tests passed. Working diagrams have fixed viewBox and no cumulative table; final stage replaces diagram with complete answer table. 307 structured answers and 542 stepper states checked forward/back/reset in mock DOM. No CSS/navigation, question or dependency changes. Browser fit unverified. CPU/LMC, scheduling and memory mapping group implemented; next databases/networking/remaining topics. Broader RHS board-fit and LHS reviews remain outstanding.

### H446 memory-management scope correction — 13 December 2026

Teacher approved replacement of compulsory numerical page/frame translation. OCR H446 specification 1.2.1(b): https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf ; June 2023 H446/01 Q1(g), pp15–16: https://www.ocr.org.uk/Images/703953-mark-scheme-computer-systems.pdf . Evidence supports paging, page tables, non-contiguous allocation, virtual memory and secondary-storage transfers; the reviewed evidence does not require address arithmetic. L107 authored objectives, diagrams, I/We/You Do, vocabulary and exit text aligned; old arithmetic lab launch removed from the core lesson, lab itself not modified. L158/L265/L316 Q4 rewritten as allocation, lookup and swapping questions; replaced now-unused arithmetic stepper with shared compact conceptual stepper. L266/L290 Q3 and L108 Q1 explanation also aligned, source refs preserved. All 307 structured answers and 536 stages tested forward/back/reset in mock DOM; no CSS/navigation changes. Browser appearance, independent lab, other lesson occurrences and central database snapshot refresh require follow-up. This is a specific curriculum-scope exception to deferred LHS review, not a general LHS rewrite.

### Database foundations L137 pilot — 13 December 2026

L134 teaching checked. The nine original database Q4s remain in the database group. L137 uses existing generic stepper: repeated member details, Member table with PK, then separate Member and Loan tables with FK. All source rows and final answer preserved. No new renderer or CSS/navigation edits. 307 structured answers and 539 stage states tested forward/back/reset in mock DOM. Actual classroom fit awaits approval. Remaining: 2NF L148/L160/L277, referential integrity L154/L276/L317, SQL L278/L304; concise Q3 unchanged pending review.

### OCR ERD presentation pilot L137 — 13 December 2026

Added a reusable, validated two/three-entity ERD block to the shared generic worked-answer stepper using OCR plain-line/crow's-foot notation (H446 specification, ERD symbols). L137 retains original prompt, source, table rows and final answer; a fourth stage shows Member one-to-many Loan. Existing styles and navigation retained. Full renderer compiled after removing ES export declarations for the test harness; 307 structured answers rendered and 540 stepper states traversed forwards/backwards/reset in mock DOM (539 baseline). Invalid cardinality rejected; pilot SVG has the expected single relationship and crow's foot at Loan. Real browser fit and local cache verification remain outstanding. Other eight database questions not changed pending teacher preview. No CSS or other lesson content changed.

### Approved database RHS rollout — 13 December 2026

Completed L148/L160/L277 (2NF decomposition and final OCR-style three-entity ERD), L154/L276/L317 (PK/FK relationships, reference checks and L276 corrected record), L278/L304 (SQL, filtering and ordered result). All eight use the existing generic stepper, three stages each. No new renderer, CSS or navigation changes. Preserved original questions, source dependencies, final answer fields and original schema/result rows; removed misleading highlights on final result rows. L276 shows the corrected row in its final stage. Checked 17 schema, reference, ERD path-count and SQL assertions; all 307 structured answers and 564 stepper states passed forward/back/reset in mock DOM. Eight lesson entry cache versions updated to the approved ERD renderer. All nine database Q4s now implemented. Real browser/board fit and local cache verification remain outstanding. Q3 and LHS/dependency review remain deferred.

### Networking RHS rollout — 13 December 2026

Checked the L143/L144/L145/L148/L132/L147 source lesson objectives. L147 now steps through TCP, IP and link encapsulation; L151/L283 share a validated local/remote network-route SVG; L284 steps through out-of-order arrival, retransmission and ordered delivery; L318 steps through DNS, routing and local MAC forwarding. Original question wording, source refs and final answer fields preserved. L157/L285 retain concise security comparison tables; L138 is a storage question, not networking, and is unchanged. Added one opt-in network-route renderer block, reused existing generic stepper and styles, refreshed the five changed lesson cache entries. No CSS or navigation changes. 307 structured answers and 579 stepper states passed forward/back/reset in mock DOM; both route variants and invalid-route rejection checked. Real browser fit, visual highlighting and local cache verification remain outstanding. Q3 and LHS/dependency review remain deferred.

### Networking process SVG refinement — 13 December 2026

Teacher approved meaningful SVGs for L147 (encapsulation), L284 (missing packet and ordered delivery) and L318 (DNS and IP/MAC forwarding). Replaced only the three working tables in each Q4 with reusable labelled SVG states, keeping the existing stage explanations, final answers, questions, source refs and three-stage navigation. Packet example explicitly uses simplified packet labels; the TCP explanation concerns reliable ordered data delivery. All nine SVG states inspected for generated labels and accessible descriptions; invalid packet input and stage rejected. Full mock-DOM check: 307 structured answers and 579 stages pass forward/back/reset. No CSS or navigation changes. Classroom fit, actual SVG rendering and local cache verification remain outstanding.

### Remaining smaller RHS groups — 13 December 2026

Reviewed the current Q4 records routed in the baseline recursion, parallel, compression, file handling, Boolean, trace/array, complexity, storage/other groups (48 records, including L138 now correctly recognised as storage). Kept suitable recursion diagrams, code, trace tables, truth tables, exact complexity counts and concise explanations. Several baseline parallel/other records are now programming questions and require no unrelated diagram. Updated L103/L253 parallel calculations, L287/L311 RLE, L063/L099/L121/L146/L202/L215/L242/L251/L267/L295/L305 Boolean-law stages, and L279 SQL join using the existing generic stepper (16 Q4s). Original prompts, dependencies and final fields retained; no renderer, CSS, navigation or lesson entry edits. Checked 184 Boolean truth-assignment equalities for the ten explicitly split expressions, and both RLE reconstructions; all 307 structured answers and 623 stepper states passed forward/back/reset in mock DOM. Actual browser/board fit and cache refresh verification remain outstanding. This is a targeted smaller-group review, not a full audit of all programming Q4s or authored Q3s; L036/L037 remain agreed exceptions, and LHS/dependency review remains deferred.

### Programming RHS consistency audit — 13 December 2026

Reclassified current Q4 records rather than relying on the older 67-question programming group: 73 C# model-code answers and 11 C# tracing questions (84 total); four LMC traces and one explicitly OCR examination-pseudocode file trace excluded from the C# count and kept in their original language. Reviewed existing code, declared inputs, array bounds, method signatures, output and test data; longest C# model line 55 characters. Independently calculated 165 expected model-result entries (including final values and conceptual object behaviour) and checked 35 stored trace values across 11 C# tracing questions; no discrepancies in the recorded expected model results. L024 now steps through nested-loop output and states the actual four values in its final answer; L040 clarifies its two-distinct-player assumption; L310 explicitly gives all four calls while retaining the compact two-state stack view. No question wording, dependencies, renderer, CSS, navigation or lesson entry edits. 307 structured answers and 625 stepper states pass forward/back/reset in mock DOM. C# code was reviewed and expected values recalculated, not compiled or executed in a C# runtime. Browser/board fit, local cache verification, Q3 and LHS/dependency review remain outstanding. L036/L037 remain protected.

### Global Do Now classroom-fit audit — source triage, 13 December 2026

Inspected the shared worked-answer CSS, loader, navigation and current 307 structured answers. Existing measured RHS fit mechanism in lesson.js is for I Do / We Do only, not Do Now. Source triage prioritises L043/L095/L041 (9–10 code lines plus expected results), L181/L281/L155/L210/L133 (51–55-character code lines), L084/L083/L106/L315 (complex diagram/trace stages), L148/L160 (four-column data plus final ERD), L313/L147/L284/L318 (recent compact processes) and multi-block binary working such as L006/L032/L091/L092. These are risk candidates, not measured clipping failures. No content, renderer, CSS, navigation or cache changes made. Added scripts/audit_h446_do_now_fit.py, a read-only Playwright browser audit runner for 1280x720, 1366x768, 1920x1080 and 390x844, following shared Continue navigation, checking the four-question board and Q3/Q4 states for overflow and missing overlays, reporting mobile vertical reading separately and allowing optional screenshots. L036/L037 and NEA slots excluded. The runner is not yet executed against the website: this environment cannot reach the GitHub checkout or the teacher's localhost. Real browser measurements and any resulting targeted fixes remain outstanding. Do not mark classroom fit as passed from the earlier mock DOM tests.

### Q3 RHS presentation review — 13 December 2026

Reviewed all 243 centrally banked Q3 question/answer records (226 concise/legacy and 17 structured) plus 55 authored Q3 review cards directly in their HTML; L036/L037 remain protected. Total 298/300 eligible slots inspected, 2 intentionally deferred. Authored binary calculations and existing bubble-sort/BST visuals retained. No diagrams added for definitions or simple one-step retrieval. L002 unsigned conversion and L008 AND masking moved from legacy prose working to compact aligned structured working; L109 clarified Front item/Rear item headings to distinguish values from indexes. Original prompts and dependencies retained; independently checked 166 and 00000101. No renderer/CSS/navigation changes and no authored lesson entry edits. 309 structured answers and 625 stepper states passed mock-DOM forward/back/reset. Classroom fit and actual overlay/cache verification remain untested. Repeated questions, source labels, curricular terminology and sequencing (e.g. duplicate L005/L006 Q3) reserved for LHS/dependency audit; no claim that these have been resolved by the RHS review.

### Teacher classroom-fit sample approval — 13 December 2026

Teacher reports the 12 high-risk local previews are OK: L041/L043/L095, L133/L155/L181/L210/L281, L083/L084/L106/L315. Record as teacher-approved local sample; no independent viewport measurements or full-browser-run result claimed. Remaining classroom fit coverage not inferred. Proceed to LHS wording and dependency audit.

### LHS wording and curriculum dependency audit — first pilot, 13 December 2026

All 600 Q3/Q4 mapping records (300 eligible lessons) checked structurally against the central lessons.csv: no missing non-GCSE source references, future/equal lesson references, invalid lesson IDs or NEA references. Four records explicitly use GCSE prior knowledge. Structural validity does not establish that the content was taught. Exact question-text comparison identified six repeated groups (including six K-map prompts that intentionally share wording but require checking their individual resources); ten Q3 source mappings include the immediately preceding taught lesson and are candidates for spacing review, not automatic failures. Live source HTML checked for L002/L011/L012/L013/L014/L021/L022/L023. First corrections: L006 Q3 uses a fresh two's-complement example (11101010 = -22) rather than repeating L005; L013 retrieves function return from L011; L014 retrieves pass-by-value from L012 instead of asking about GetLength before explicit teaching in L014; L023 retrieves adjacency matrices from L021 rather than hash collisions introduced in L023. No Q4, renderer, CSS, navigation or other lesson changes. All four replacements pass validator; 309 structured answers and 625 stepper states passed mock-DOM forward/back/reset. Remaining semantic dependency and OCR-style audit not complete; source database snapshot may need refresh; actual local rendering of these four changes not verified. L036/L037 protected.

### Early Year 12 LHS audit — L001–L040, 13 December 2026

Compared the current Q3/Q4 prompts and source mappings for L001–L040 against the central objective snapshot and reviewed live teaching evidence for the flagged sources. L036/L037 excluded. L015 now retrieves L013 row/column access instead of the immediately previous lesson; L019 retrieves L017 indexing instead of linked lists not yet taught in H446; L020 retrieves L018 records rather than the immediately previous linked-list lesson. Authored L027/L028 bubble-sort Q3s had no H446 source evidence (first dedicated H446 bubble-sort lesson L079); replaced only these two Q3 cards/reviews/answers with L025 binary search and L023 hash collisions respectively and centrally mapped their exact replacement text. Existing Q4s and all shared files unchanged. Five replacement contracts validated; no structured worked blocks altered. Earlier GCSE bubble-sort retrieval could be used only if intentionally identified as such; this batch prioritises mapped H446 prior learning. Remaining L001–L040 OCR wording, full semantic dependency verification, Q1/Q2 spacing and actual rendering are not signed off; this is the first targeted pass, not final clearance.

### Year 12 LHS audit — L041–L080, 13 December 2026

Reviewed 80 Q3/Q4 slots against bank prompts, RHS answers and central objective snapshot; checked live teaching content for flagged sources (L023/L033/L038/L041/L052/L055/L062/L064/L067/L071). Three Q3 changes: L058 retrieves a hash calculation rather than repeating L054's collision definition (assessment itself unchanged), L061 retrieves encapsulation from L041 rather than closely repeating L060's modularity retrieval, and L071 retrieves parallel processing from L064 rather than repeating L070's binary-search concept. Four Q4 wording refinements: L054 explains the taught linear-probing rule in plain English, L060 specifies the four requested events in chronological order, L067 supplies explicit vertex/row convention, L073 specifies a signed two's-complement exponent. Seven replacement contracts validated; all Q4 worked blocks and final answers unchanged; no shared renderer, CSS, navigation, assessment or other phase edits. This was a targeted semantic/clarity pass using source evidence where flagged, not full independent OCR or actual browser sign-off. Q1/Q2 and comprehensive screen-fit coverage remain deferred.

### Year 12 LHS audit — L081–L160, 13 December 2026

Reviewed 160 Q3/Q4 mapping slots against the current question bank, prior curriculum objectives and previously inspected authored Q3s; checked live teaching for L068/L089/L094/L100/L107/L127/L136. Five Q3 retrieval changes: L082 avoids duplicate insertion-sort practice in the same Do Now, L095 moves off the immediate predecessor to L089 Von Neumann architecture, L101 avoids repeating L100's pipeline dependency question, L104 avoids immediately previous input/output retrieval, L157 varies repeated binary-search complexity with L127 lossless compression. L130 grammar corrected. Thirteen Q4 wording refinements (L094/L096/L116/L120/L123/L125/L134/L138/L143/L148/L153/L156/L160) specify signed exponents, literal operands in simplified CPU examples, bit numbering, probing rules, adjacency matrix ordering, all requested storage purposes and database field order. Nineteen replacement records pass the existing validator. All Q4 worked blocks/final fields unchanged; no renderer/CSS/navigation/lesson entry changes. L095 authored fallback retained; its new bank replacement is validated but actual overlay still requires local browser check. Other spaced repetitions retained where appropriate. This completes the targeted Year 12 Q3/Q4 LHS pass (158 inspected lesson slots, L036/L037 protected); Q1/Q2, comprehensive objective-level evidence and independent browser/official OCR sign-off still outstanding. No claim that all 17 criteria have been fully independently verified.

### Year 13 LHS audit — L181–L250, 13 December 2026

Reviewed all 140 Q3/Q4 slots against current bank prompts, previous authored Q3 inspection and curriculum objective snapshot. Flagged sources checked in teaching HTML, including L010/L017/L064/L117/L118/L182/L186/L191/L202/L216/L238/L240/L243. Seven Q3 replacements (L187/L194/L214/L231/L232/L246/L248) diversify repeated concepts, avoid same-skill warmup duplication, and replace generic exam-technique retrieval with curriculum content; L183 clarified wording. Authored Q3 references corrected for L189/L195/L234/L245; L235/L237 Q4 include L121 for testing boundaries. Nine Q4 prompts (L189/L201/L204/L211/L213/L222/L226/L241/L248) clarified matrix orientation, probing, bit widths, signed exponents, partition rules, tree child positions, booking failures and event chronology. 23 question slots across 21 lessons refined, including 4 authored reference-only changes. All 19 changed replacement contracts validate; all changed references are earlier non-NEA lesson IDs, and all Q4 worked blocks and final answers unchanged. No renderer/CSS/navigation/assessment or lesson-entry edits. New bank overlays for formerly authored L187/L214/L248 still require local browser confirmation. Source checks targeted, not exhaustive proof against each of the 17 criteria; full Q1/Q2 and classroom verification outstanding.

### Final Year 13 LHS audit — L251–L320, 13 December 2026

Reviewed 140 Q3/Q4 mapping slots against current question bank, earlier authored Q3 inspection and central curriculum objectives; checked live teaching for L096/L107/L110/L125/L130/L133/L138/L232/L236/L238/L242/L249. Ten Q3 retrieval changes (L258/L267/L273/L274/L277/L288/L303/L305/L310/L313); thirteen Q4 wording refinements (L252/L253/L254/L258/L259/L268/L271/L288/L290/L300/L306/L308/L315); L273 Q4 adds L125 as a taught LMC source. L280 final SRT answer corrected from ambiguous 'all finish at 10' to explicit intervals and individual completion times; independently simulated tie-preserving SRT schedule. 25 question slots across 22 lessons refined; all replacement contracts pass, all 600 mapping records structurally valid including four GCSE exceptions, all 309 structured answers and 625 stages pass mock-DOM forward/back/reset. All Q4 worked visual stages retained, only L280 final text changed. No renderer/CSS/navigation/lesson-entry or assessment changes. This completes the targeted Q3/Q4 LHS pass across 298 eligible lessons; L036/L037 deliberately protected. Full Q1/Q2 verification, exhaustive semantic evidence for all source references, official OCR wording cross-check and whole-course real-browser fit are not signed off. Teacher approved the 12 high-risk local previews earlier; additional amended overlays remain unverified in browser.

### Global Q1/Q2 retrieval verification — 13 December 2026

Reviewed all 300 published Q1 and 300 Q2 prompts, answers and mapped source lesson titles against lessons.csv and targeted objective/source evidence. All 600 pass structural checks. Q1 course-entry diagnostics L001/L181 and Q2 GCSE retrieval L001/L002 preserved; L036/L037 untouched. Q1 prior-lesson mapping structurally correct but content drift confirmed at L093–L097, L099, L210, L233, L244–L249, L273 and L304; corrected content plus L047 terminology. Removed near-deterministic polarity pattern using explicit same-topic alternate statements and checked explanations: 149 true/151 false, 285/299 alternating transitions before; 145 true/155 false, 145/299 after. 116 Q1 records changed. Q2 answer positions previously 101/68/66/65, descending cyclic transition 255/299; deterministic seeded balanced position assignment now 75/75/75/75, 69/299 cyclic transitions. 228 Q2 records changed, principally option order; ten content replacements, four call-stack terminology refinements and targeted source corrections. Every unchanged-content Q2 retains its correct answer text; all options remain distinct and every source is earlier than the immediately preceding taught lesson, except documented GCSE entry retrieval. No shared renderer/CSS/navigation edits; Q3/Q4 bank untouched. Q1 loader uses force-cache; locally sync and hard-refresh to inspect updated records. This is a targeted semantic review with structural validation, not exhaustive evidence for every prior lesson, official OCR wording or actual browser/print verification. Q1 sequence metadata remains provisional-unverified pending teacher confirmation of actual taught order.

### Final H446 Do Now cross-bank quality assurance — 13 December 2026

All three current banks checked together against the 300 active curriculum IDs: 300 Q1, 300 Q2, 600 Q3/Q4 source records, 1,200 total question slots. 549 central Q3/Q4 replacement contracts passed; 51 remain authored HTML fallbacks (including protected exceptions). 309 structured worked answers rendered in a mock DOM and 625 stepper states passed forward/back/reset. No missing lesson IDs, malformed entries, future/NEA references or invalid Q2 positions found. Q1 L273 restored SQL WHERE retrieval after checking the actual L272 teaching HTML. Q2 L015/L019/L027/L104 changed to distinct earlier skills to avoid duplicating Q3 in the same lesson; L313 changed to the scatter-graph example explicitly taught in L299. Correct-answer positions remain 75/75/75/75; Q1 polarity 145/155. L036/L037 and Q3/Q4 unchanged. No renderer, CSS, JavaScript, navigation or lesson-entry changes. Final source-level/structural QA complete, not a full independent semantic or official OCR specification verification. Teacher approved 12 high-risk local previews; remaining whole-course real-browser coverage, actual delivery sequence confirmation and Catch Up/Print parity are not certified. Q1 cache requires local sync and hard refresh. The central database currently has lessons/objectives/exit tickets/vocabulary CSVs, not a consolidated Do Now table; authoritative Q1/Q2/Q3/Q4 banks remain in data/do-now. No automatic regeneration from historical inputs. Development closed unless a specific defect or teacher feedback requires correction.
