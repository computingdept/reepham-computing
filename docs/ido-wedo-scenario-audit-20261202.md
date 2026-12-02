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

## Batch 2 — J277 Year 11 (10 additional lessons)

Source screening of lesson JSON, authored I Do and We Do prompts/reveals, and final guided SVG text where present. "Pass (source)" means the scenario and method are aligned in the inspected source; it does not establish rendered approval.

| Lesson | Topic | I Do scenario | We Do scenario | Provisional status | Evidence / proposed correction |
| --- | --- | --- | --- | --- | --- |
| 122 | Validation and authentication | Repeat input until integer mark is in 0–100 | Age form accepts 13–18 | Pass (source) | Distinct application of inclusive range checks; guided task appropriately isolates Boolean condition. SVG matches age boundaries. |
| 123 | Defensive design | Three-attempt login and safe error messages | SQL text form with unsafe user input | Needs review | Distinct scenarios but moves from authentication/loop repair to parameterised queries. Verify this technique was explicitly taught before guided practice; otherwise guide a different login/defensive-design scenario using the modelled method. SVG matches SQL scenario. |
| 124 | Testing and test data | Plan tests for score 0–100 | Plan tests for order quantity 1–10 | Needs review | Context and inputs differ but task is very close structurally, which is appropriate for test classification. Model explicitly requires a row per individual test; guided SVG combines boundary and invalid inputs into shared rows. Make the guided table follow the same test-plan method and use separate rows. |
| 125 | Syntax and logic errors | Trace and repair subtraction in a sum | Repair OR/AND range check | Pass (source) | Distinct logic fault; same trace, repair and retest method. Final SVG matches score and corrected condition. |
| 126 | CPU architecture and fetch-execute cycle | Fetch ADD 5 from address 42, ACC 10 becomes 15 | Explain ALU/ACC for 7 + 3 = 10 | Needs review | Different operands and example; guided task is narrower and focuses on execution rather than register-transfer cycle. Consider a new fetch-execute scenario including a different address/instruction and register states. |
| 127 | CPU performance and embedded systems | Compare clock speed and cores of two CPUs | Explain washing-machine embedded controller | Needs review | Distinct contexts but different knowledge/method rather than guided transfer of CPU comparison. Add a different CPU comparison or ensure an embedded-system example is modelled before this guided question; retain existing embedded artwork if used. |
| 132 | Mixed Paper 1 and 2 retrieval | Calculate monochrome bitmap size | Calculate uncompressed mono sound size | Needs review | Distinct data representations with correct 40,000-byte guided result. Both use count × bits per unit ÷ 8; verify prior sound formula knowledge because this is mixed retrieval, not necessarily a normal worked-example pair. |
| 133 | LANs, WANs and network models | Two offices in different cities | Home LAN vs national retailer network | Pass (source) | Meaningfully different context; same geographic classification method. Final SVG matches the home/retailer scenario. |
| 134 | Network hardware and topologies | Trace PC-to-server packet through NIC/switch/router | Compare star and mesh failures | Mismatch / needs review | Different content and method; no bespoke guided artwork in authored record. Generic network renderer is not a topology-failure model. Propose a new packet-routing scenario or explicitly model topology failures before guiding them; check actual live rendering before correction. |
| 135 | Network protocols and layers | Website domain, DNS, packet delivery, HTTPS | School laptop sends email | Needs review | Distinct, useful context and matching SMTP/IMAP/POP artwork; verify email-specific protocol knowledge was introduced in New Learning before guided task. Same broad explanation method, but protocol facts differ. |

Batch sources: `lessons/j277/autumn2-122.json`–`127.json` and `autumn2-132.json`–`135.json`. No lesson data changed.

## Progress

- J277 Year 10: not started.
- J277 Year 11: 14 lessons source-screened (122–135); full semantic/rendered audit outstanding.
- H446 Year 12: not started.
- H446 Year 13: not started.

For each subsequent lesson record ID, topic, I Do scenario, We Do scenario, status, evidence and proposed correction. Distinguish authored content from actual displayed runtime content. Log specialist/assessment exceptions rather than changing protected routes. Do not count unchecked lessons as passing.
