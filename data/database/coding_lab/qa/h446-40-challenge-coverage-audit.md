# H446 Coding Lab — 40-challenge coverage audit
Date: 17 December 2026
Baseline: bd48d60399af25bfe11a61e98fa2ecfde71028e8.
Bank: 40 challenges (20 procedural, 20 OOP), 132 executable tests, 164 scaffold requirements, 149 worked trace rows. All four workflows succeeded, including H446 run 50023453155. J277 remains frozen.
Reference: OCR H446 specification v2.7 (2024), printed pp. 7, 9, 11–12; https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf
Audit scope: practical procedural/OOP C# lab, not every theory topic of H446. IDs below abbreviate h446-pilot-NNN. Coverage means an explicit practice opportunity, not demonstrated learner mastery. OCR text was accessible through indexed PDF pages; direct PDF screenshot requests failed.

## Programming and algorithms
| Specification | Evidence | Status / remaining gap |
|---|---|---|
| 1.2.4(b),(e) procedural and OOP | 001–040; especially 005–008, 013–016 | Core techniques present; assembly and paradigm theory are separate |
| 2.2.1(a) basic constructs | 001,009,028,036 | Present; add condition-controlled loop practice if needed |
| 2.2.1(b) recursion and iterative comparison | 003,019,020,024,027,030,032 | Partial: same task recursive vs iterative and compare stack usage |
| 2.2.1(c) variable scope | 035 | Present (C# static field as class-level shared state, not a true language-level global variable) |
| 2.2.1(d) modularity, subroutines, value/ref | 010,025,033,035 | Present |
| 2.2.1(e) IDE development and debugging | External .NET Fiddle, test evidence | Partial: debugging exercise and real editor review needed; CI mocks iframe |
| 2.2.1(f) OOP | 005–008,013–016,021–024,029–032,037–040 | Present |
| 2.3.1(a) algorithm design | Plan/scaffold in all challenges | Present at guided level; independent design opportunity desirable |
| 2.3.1(b–d) suitability and complexity | 037 search comparison | Partial: explicit constant, linear, polynomial, exponential and logarithmic growth; time/space trade-offs |
| 2.3.1(e) structure algorithms | 004,012,021–024,029,031 | All named categories represented, operation gaps below |
| 2.3.1(f) named standard algorithms | 002 linear,011 binary,017 bubble,018 insertion,019 merge,020 quick,025 Dijkstra,026 A* | 8/8 named algorithms present |

## Data structures (1.4.2)
| Structure | IDs | Remaining gap |
|---|---|---|
| 1D and 2D arrays | 002,028 | 3D array explicit practice; logical insert/delete with count |
| Records | 034 | Update/delete record practice optional |
| Lists | 008,038 | Explicit removal and indexed operations |
| Tuples | None | Missing |
| Linked list | 021 | Insert/remove by value or position beyond head |
| Directed graph | None | Missing |
| Undirected graph | 031; 025–026 adjacency matrices | Remove edge; explicit graph traversal distinct from tree traversal |
| Stack | 012 | Push/pop/peek present |
| Queue | 004 | Enqueue/dequeue and wraparound present |
| Tree | 023,024,030 | Traversals present; general tree node deletion not explicit |
| BST | 022 | Deletion (leaf, one child, two children) missing |
| Hash table | 029 | Deletion with tombstone preserving probe chains missing |

## Computational methods (2.2.2) and thinking (2.1)
Backtracking 027, heuristic search 026, divide-and-conquer 019–020 and decomposition/abstraction in plans. Data mining, performance modelling, pipelining, visualisation, caching and concurrency are not explicit lab challenges. Treat them as a later bounded applied-methods batch or existing lesson coverage; do not claim full specification coverage from the lab. SQL, web, assembly, binary/bitwise representation and other separate curriculum areas are not required for this procedural/OOP bank audit. No assumption that the rest of the teaching website lacks coverage.

## Proposed next batch (eight)
1. 041: 3D array aggregation (procedural L2).
2. 042: tuple-based coordinate processing (procedural L2).
3. 043: iterative vs recursive factorial (procedural L3; compare calls/iterations and stack space).
4. 044: growth-rate operation counts (procedural L4; all five named classes, bounded examples).
5. 045: directed graph with edge removal and traversal (OOP L3).
6. 046: linked list insertion/removal by value (OOP L3).
7. 047: BST deletion (OOP L4).
8. 048: hash table deletion with tombstones (OOP L4).
These are proposed IDs and levels, not implemented records. Follow with targeted list/array operations, debugging, and review of applied methods rather than expanding indefinitely.

## QA before release
- Executable output fixtures and trace-renderer checks pass, but browser trace tests use stored expected cells as input; this does not independently prove the trace mathematics. Review each worked trace against actual code, with an independent instrumented trace where feasible.
- Real external C# editor and temporary file handling need classroom verification. OneNote clipboard tests establish export contents, not actual paste into OneNote.
- Preserve old challenge IDs and review-mode URLs; no interface redesign or J277 modifications.
- Coverage statuses apply to this bank only.
