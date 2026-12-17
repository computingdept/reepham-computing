# H446 Coding Lab — progression review
Date: 17 December 2026
Baseline: 41480407924f332411dbb767fe4d056bade0c7fa; bank blob 783e4ec8ad96e0e6dcfed3f0ac3383eb79a138bb.
48 challenges, 24 procedural and 24 OOP. Independent trace workflow 50028027623 and wording checkpoint workflow 50028549150 both succeeded.

## Current level distribution
| Level | Procedural | OOP | Total |
|---|---:|---:|---:|
| 1 Starter | 2 | 2 | 4 |
| 2 Developer | 10 | 3 | 13 |
| 3 Advanced | 5 | 8 | 13 |
| 4 Expert | 7 | 11 | 18 |
| Total | 24 | 24 | 48 |

Level is a pedagogical judgement, not an OCR-defined scale. Review based on prerequisites, control-flow complexity, number of interacting concepts, abstraction, and state changes; not simply lines of code. Preserve existing IDs, topics, levels, wording, answers and links in this audit. All levels currently have at least two exercises per paradigm. Advanced weighting is appropriate for H446; do not force an equal distribution.

## Recommended teaching sequence (not enforced prerequisites or UI changes)
Procedural:
- Foundations: 001 iteration, 009 selection and validation.
- Methods and basic processing: 010 parameter passing, 035 scope, 036 strings, 002 linear search, 028 2D arrays, 041 3D arrays, 042 tuples, 034 records.
- Searching and sorting: 002 before 011 binary search; 017 bubble before 018 insertion, then 019 merge and 020 quick after 003 recursion.
- Recursion and structures: 003 before 043 recursion/iteration comparison, then 027 backtracking; 012 stack before 004 circular queue.
- Files: 033 after loops and functions.
- Advanced: 025 Dijkstra before 026 A*; graph representation 031/045 is useful preparation. 044 growth rates after 037 or searching/sorting examples.
OOP:
- 005 and 013 independent object state, then 006 wallet, 014 seat and 039 properties.
- 015 inheritance before 007 overriding, then 016 polymorphic array and 040 interface.
- 038 aggregation before 008 cooperating classes; 032 recursive composition after 003 and basic collections.
- 021 list before 046 list editing; 022 BST before 023 breadth-first and 024 post-order; 030 height after recursion; 047 BST deletion after insertion/search and traversal.
- 031 undirected graph before 045 directed graph traversal; 023 and 004 provide helpful queue/BFS foundations.
- 029 hashing before 048 deletion markers.
- 037 operation counts after linear and binary searches.

## Borderline classifications
- 040 Notification interface: plausible L3 rather than L4; interface is an abstraction step but short and closely related to 007. Keep until classroom review.
- 045 One-way route network: plausible L4 instead of L3; combines directed edge operations, visited states and BFS. Teach after 031/023.
- 046 Linked list editing: upper L3 / L4; head, middle and tail cases increase complexity. Teach after 021.
- 030 tree height L3 assumes recursion taught; 044 counts L4 is conceptually demanding even with short code.
- Expert description 'Design and implement independently' is aspirational: review workspace still offers I Do and We Do scaffolds at all levels. No change to renderer in this audit.
- Level 1 has only four challenges. Monitor beginner experience before adding more; no new bank records now.

## Release review
Independent trace execution passed for all 48, 187 rows. This verifies the stated model scenarios, not every possible input or all student implementations. Wording review does not establish real student comprehension. Actual .NET Fiddle execution/file handling, visual layout and OneNote paste still need classroom confirmation; automated browser checks stub the editor. Remaining practical coverage review should distinguish genuine programming gaps from theory topics covered elsewhere. No J277 changes.
