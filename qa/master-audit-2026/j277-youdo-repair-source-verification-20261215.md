# J277 You Do repair: source verification

Repair commit: `21f94f4d25e44ddeecaf4748ebde15a3c5b2eaa0`. Baseline capture: `38d9b3fb0d53f39e06a121e87be65ff55f5d6492` (`j277-youdo-review.csv`).

| Lesson | Captured question stages | Captured answer stages | Prompt/order match | Answer resource blob unchanged across repair |
|---|---:|---:|---|---|
| 018 | 4 | 4 | Yes | Yes |
| 078 | 5 | 5 | Yes | Yes |
| 156 | 6 | 6 | Yes | Yes |
| 157 | 6 | 6 | Yes | Yes |
| Total | 21 | 21 | 21 | 4/4 resources |

Checked the captured prompts against the separately rendered original answer resources, not just the stage counts. Checked each answer HTML blob at both commits, and confirmed the four lesson entry points contain the updated script version. This is source/baseline verification, not a fresh browser execution of the repair. The existing baseline has stale inline answer errors and must not be represented as post-repair evidence. No questions or answers changed in this verification.

Marking review exceptions: 156 mastery asks for an image-size calculator with selectable units and input validation; existing answer contains a worked numeric example rather than the requested program. 157 stretch asks to extend the loop and the existing answer gives counts only; mastery asks for a function and tests, but existing answer provides test outputs and a one-traversal hint rather than the function. Preserve source answers until targeted review; do not silently replace them in the database.

Next: fresh browser audit of all four routes; confirm 21 inline stages load, reveal/navigation sequence works, and unaffected J277/H446 routes retain behaviour. Then consolidate live question/answer mappings, preserving marking text and flagging incomplete or unverified mappings. Classroom fit remains deferred. Browser runtime could not access the repository in this session (GitHub DNS/network unavailable); connector reads were available.
