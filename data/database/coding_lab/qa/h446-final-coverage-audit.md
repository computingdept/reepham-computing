# H446 Coding Lab — final practical specification coverage audit
Date: 17 December 2026
Bank: 48 challenges, 24 procedural and 24 OOP; 162 executable tests, 198 requirements, 187 worked trace rows. Bank blob 783e4ec8ad96e0e6dcfed3f0ac3383eb79a138bb. Validation run 50028549150 and independent trace run 50028027623 succeeded. 
Reference: OCR H446 specification v2.7 (2024), printed pages 9 and 12 (1.4.2, 2.2.1, 2.2.2, 2.3.1). https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf . OCR indexed text verified; direct PDF page-image retrieval failed. IDs abbreviate h446-pilot-NNN.

## 2.2.1 Programming techniques
| Item | Evidence | Decision |
|---|---|---|
| a: sequence, branching, iteration | 001,009,011,028,036 | Represented |
| b: recursion and iteration comparison | 003,043,019,020,024,027 | Represented; 043 written space explanation teacher-reviewed |
| c: scope | 035 | Represented using C# local and class-level static variables; C# does not have ordinary free-standing globals |
| d: modularity and parameter passing | 010,033,042,043 | Represented |
| e: development and debugging using IDE | All workspaces | Partial: actual editor use and debugging workflow not proven by CI; no explicit debugging task |
| f: OOP | 005–008,013–016,038–040 and structures | Represented |

## 2.3.1 Algorithms
| Item | Evidence | Decision |
|---|---|---|
| a: analysis/design | Plans and requirements across 48 challenges | Guided practice; independent design needs teacher/NEA evidence |
| b–d: suitability, efficiency and comparison | 037,043,044 | All five required growth classes represented; deeper time/space trade-offs and data-set choice benefit from lesson discussion |
| e: structure algorithms | 004,012,021–024,045–047 | Named structures and both specified tree traversals represented |
| f: named algorithms | 002 linear,011 binary,017 bubble,018 insertion,019 merge,020 quick,025 Dijkstra,026 A* | 8/8 |

## 1.4.2 Data structures
| Structure | Evidence | Residual operation gap in this bank |
|---|---|---|
| Arrays 1D/2D/3D | 002,028,041 | Logical insertion/deletion by shifting and tracking count not explicit |
| Records | 034 | Record insertion/removal not explicit |
| Lists | 008,038 | Generic list removal/indexed insertion not explicit |
| Tuples | 042 | Creation, access and replacement; immutable/fixed arity semantics are language-specific |
| Linked list | 021,046 | Creation/traversal/insertion/deletion present |
| Undirected graph | 031,025 | Removal of both edge directions not explicit; 045 covers directed deletion |
| Directed graph | 045 | Add/remove edges and BFS present |
| Stack | 012 | Push/pop/peek and empty/full present |
| Queue | 004 | Enqueue/dequeue and wraparound present |
| Tree | 023,024,030,032 | Traversal and child construction present; arbitrary non-BST node removal not explicit |
| BST | 022,047 | Insert/search/in-order traversal and deletion cases present |
| Hash table | 029,048 | Insert/search/collision handling/deletion present |

All named structure categories represented. This does not imply every operation in 1.4.2(c) has a dedicated challenge. Do not claim 100% specification coverage.

## 2.2.2 Computational methods
Backtracking 027, heuristics 026, divide and conquer 019–020, decomposition and abstraction through guided plans. Other named applied methods are not explicit Coding Lab exercises; checked actual lesson HTML titles and question content on main:
- L244 Performance modelling (prediction and hardware comparison).
- L245 Data mining (patterns and retailer application).
- L247 Pipelining (calculate ideal pipeline cycles).
- L248 Visualisation (legend/scale and evaluation).
L243 Backtracking and L246 Heuristics also exist. These are lesson resources, not proof of student mastery or executable C# practice. No requirement to duplicate every theory lesson as a C# challenge. Broader areas (SQL, assembly, web, representations, computational thinking) are outside this practical lab scope.

Separate finding: catch-up JSON titles for 244,245,247,248 do not match the current classroom lesson HTML titles. Log for separate catch-up alignment review; do not modify catch-up or lesson records in this task.

## Release decision
Keep 48 frozen for classroom pilot. No additions, no interface redesign and no J277 changes. Prioritise actual .NET Fiddle execution, file handling 033, trace entry, desktop layout and OneNote evidence paste. Explicit IDE debugging, array/list editing and related structure-operation gaps can be treated through targeted classroom tasks or a later small expansion if required. No claim of final release until classroom checks and user approval. 
