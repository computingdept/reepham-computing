# I Do / We Do scenario audit — 2 December 2026

Rule: see AGENTS.md, section 3a. Scope: content audit only, across J277 Years 10 and 11 and H446 Years 12 and 13. No lesson or renderer edits in this audit pass.

## Initial source screening — J277 Year 11

| Lesson | Topic | I Do | We Do | Provisional status | Evidence / proposed correction |
| --- | --- | --- | --- | --- | --- | --- |
| 128 | Arrays and iteration | Sum [3,5,2,4] with FOR loop | Count values greater than 5 in [2,7,9,4] | Needs review | Different problem and data; check whether conditional counting has been modelled previously and whether visuals match. |
| 129 | Subprograms and parameters | Trace cube(3), return and display 27 | Procedure greeting Mia | Mismatch | Authored prompts are distinct, but the generic function visual for guided scenario depicts addTax(price) with input 9 and result 11, not greeting Mia. Existing I Do codeModelling has no We Do counterpart. Propose distinct guided procedure and function tasks with matching code, values and outputs, retaining existing central phase contracts. |
| 130 | Files, SQL and strings | Filter Pupils data, mark >= 50 | Same Pupils data, mark < 60 | Superficial variation | Same dataset explicitly required in current task; preserve comparison of SQL and ERL, but propose a genuinely different guided dataset/scenario with independently checked answers. |
| 131 | Unseen problems and debugging | Trace and repair item price calculation | Repair loop that stops at 4 rather than 5 | Needs review | Distinct problems; check that same debugging process is modelled and ensure guided reveal supplies a concrete fix, not just a testing suggestion. |

Sources: lessons/j277/autumn2-128.json through autumn2-131.json; shared autumn2-rebuilt.js and year11-extended-diagrams.js inspected for Lesson 129. These are source-level findings, not browser verification or full lesson approvals. No assumptions made about unseen lessons.

## Progress

- J277 Year 10: not started.
- J277 Year 11: four lessons source-screened; full semantic/rendered audit outstanding.
- H446 Year 12: not started.
- H446 Year 13: not started.

For each subsequent lesson record ID, topic, I Do scenario, We Do scenario, status, evidence and proposed correction. Distinguish authored content from actual displayed runtime content. Log specialist/assessment exceptions rather than changing protected routes. Do not count unchecked lessons as passing.
