# H446 Coding Lab expansion — curriculum coverage and scope
Date: 17 December 2026
Status: planning; no student-interface or bank changes in this checkpoint.

Baseline: eight isolated C# implementations, four procedural and four object-oriented; 28 published executable tests and 37 scaffold entries. Reviewed workspace and evidence workflow passed in run 49892611886. J277 is frozen.

Source: OCR H446 specification v2.7 (2024), sections 1.2.4, 2.2.1, 2.3.1: https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf
Coverage refers to the lab only, not the taught course. Presence does not establish mastery.

| Area | Current pilot | Gap / planned practice |
|---|---|---|
| Sequence, selection, iteration | Running total, other programs | Separate branching and loop variants |
| Recursion | Factorial | Iterative comparison, recursive search, divide-and-conquer |
| Scope, modularity, parameters | Incidental methods and scope | Explicit scope, procedure/function, value/ref examples |
| Arrays and collections | Search, queue, lending | 2D arrays, records, stack, linked list, trees, graphs, hashing |
| Searching | Linear | Binary |
| Sorting | None | Bubble, insertion, merge, quick |
| Data structure algorithms | Circular queue | Stack, linked-list operations, tree operations, depth-first post-order and breadth-first traversal |
| Pathfinding | None | Dijkstra, A* |
| OOP | Player, wallet, deliveries, lending | Reinforce independent objects, constructors, private state, inheritance, overrides, multiple cooperating classes |
| IDE and testing | External C# editor and self-assessed results | Real editor interaction and classroom feedback |
| Efficiency | Not explicit | Compare operation counts and Big O in selected tasks |
| Computational methods (2.2.2) | Not audited in this phase | Later consider backtracking and other appropriate practice; not a claim of full H446 coverage |

## Proposed first expansion
Eight additional records, IDs to continue after 008 (not allocated until implementation):
- Procedural: selection and validation (L1); function vs procedure with value/ref (L2); binary search (L2); stack using an array (L3).
- OOP: independent objects and constructors (L1); encapsulated state transitions (L2); inheritance with shared behaviour (L3); polymorphic collection of objects (L4).

Next batches: sorting, recursion comparison, linked structures, tree traversal, pathfinding, scope, multidimensional arrays and further OOP scenarios. Progression and level allocation are proposals, not OCR-prescribed difficulty levels. No arbitrary total challenge count.

## Release gates
Every new record must have stable IDs, C# source and starter, requirement-indexed scaffold, design/class diagram, explicit trace scenario and verified worked trace, executable normal/boundary/invalid cases as applicable. C# compile/run and browser checks required. Model answers and tests must match the stated problem. Preserve both paradigms and four-level selectors. Existing pilot count gates and fixture lists must be deliberately updated when expansion begins; do not bypass tests. No changes to J277 or shared loader unless independently justified and approved. External editor remains separate from automatic trace marking.
