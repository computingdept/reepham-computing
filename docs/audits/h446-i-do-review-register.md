# H446 I Do review register

Updated: 28 November 2026. Scope: H446 I Do only. This is the ongoing record for the current review, not a claim that all H446 lessons have been audited or visually approved.

## Architecture (locked)
- GitHub main is the source of truth.
- Presentation: `assets/h446-lesson/i-do.css`; behaviour: `assets/h446-lesson/i-do.js`.
- Existing `lesson-classroom.css` imports I Do CSS; existing `lesson.js` imports I Do JS. Update the I Do asset versions in these shared loaders, not in individual lesson markup.
- The four converted lessons previously carried redundant pilot links. Those are removed; their outer shared-loader URLs were bumped once for this migration. Older browser caches may still require a hard refresh. Future conversions use the existing shared loaders; do not add lesson-specific I Do CSS/JS imports.
- Code-model opt-in: `.ido-example.h446-code-model`. Do not automatically convert specialist diagrams, trace tables, timed assessments or NEA.
- 35/65 for code-led modelling; 50/50 balanced; diagram-led layout based on the actual teaching need. Persistent code stays at top; compact explanation below; consistent size across reveals. DotNetFiddle light colours, numbered actual code, numbered-circle prose plans. For addressed LMC use `data-addressed-code="true"` and authored address identifiers, not a second gutter. One displayed row per instruction.
- Keep the original question and teaching goal; replace generic process graphics only where actual code/data/trace models teach the concept better.
- Use shared I Do tables for structured calculations and comparisons. Reserve code editors for actual programs; use ordinary mathematical notation for equations. Avoid repeated units and wrapping calculations across multiple lines.
- Individual lesson markup holds question, worked data, explanations, step order and highlight selections. Do not duplicate layout CSS/JS. Preserve all other phases and J277. Exclude NEA 161–180.

## Pedagogical review gate (agreed 28 November)

- Check the official OCR H446 specification and relevant clarification/assessment evidence before improving an example. Prioritise explicitly required knowledge and exam application. Label enrichment clearly; do not make specialist implementation details core requirements. Flag lesson-wide alignment gaps for separate approval rather than editing other phases.
- Specification reference: [OCR H446 specification, section 1.3.1(c), p. 8](https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf): symmetric and asymmetric encryption. [June 2018 H446/01 mark scheme, p. 32](https://www.ocr.org.uk/Images/515784-h446-01-markscheme.pdf) supports comparison of key use, processing and contextual applications.
- Inspect the actual New Learning, I Do, We Do and You Do before changing an example. Read other phases for context only; do not edit them in this review.
- Identify the skill pupils need to perform independently. I Do must model applying already introduced knowledge, not merely repeat definitions, generic process diagrams or a final answer.
- Use a distinct worked example, showing one meaningful decision, calculation or operation per reveal. Explain why each step is taken and how it leads to the final answer.
- Flag prerequisite teaching gaps rather than silently changing New Learning. Keep the existing scenario where possible; extend it only when needed to model the required skill.
- Earlier corrections remain implemented but must not be counted as pedagogically approved without this check. Revisit 128–131 before moving to 132–140.

## Recovery freeze — 28 November 2026

Rollout frozen at 210 following classroom preview of Lesson 203: the question lacked its essential map because the SVG was inside hidden modelling steps. All 68 revisions remain provisional; no further batch changes until representative visual checks. Existing Git history retains prior versions. Pilot 203 restores the ungrouped map to the persistent reference panel and uses its existing staged SVG controller to highlight the group on reveal, with no shared CSS/JS changes. Pilot uses sequential rather than cumulative steps to preserve compatibility with the existing staged controller; classroom check pending. No other lesson changes in this recovery commit.

Pilot follow-up: user reported Lesson 203 was much better. Lesson 205 is the next single-lesson recovery sample, retaining the permanent code context and using the existing shared code-model class and step controller. Freeze remains active; other lessons remain provisional.

### Recovery acceptance gates (locked on main)

- On entry, show the full question and every input, diagram or code listing needed to attempt it, outside hidden modelling steps. Never reveal the answer in that starting reference.
- Keep essential reference context visible at every reveal. A staged visual may change only to explain the current operation; it must never disappear.
- Use existing central code-model, table, layout and reveal components. No per-lesson CSS/JS additions. Preserve specialist visuals and code where useful.
- Reveal meaningful operations, not a fixed number of steps. Sequential reveals may retain prior working through a growing table or diagram. Do not globally change reveal semantics.
- Count implementation, source verification and user visual approval separately. No batch is visually approved merely by passing source checks. Preserve all other phases and concurrent changes on main.
- User reports positive results for 203 and 205. Next pilot 195 tests calculation-led modelling; freeze at 210 remains active until its local check. Existing revisions remain recoverable from history.

Recovery follow-up: 201, 204, 207, 208 and 210 corrected on main using established components; 202, 206 and 209 retained after source context checks. 195 still awaits explicit visual confirmation. All five new corrections await visual verification; rollout beyond 210 remains frozen.

Recovery follow-up: 191, 192, 196–199 corrected on main; 193, 194 and 200 retained after source context checks. 195 retained as the calculation pilot, explicit visual confirmation pending. Continue backwards to 181–190; no new lesson rollout beyond 210. All newly corrected examples still require local visual verification.

Recovery follow-up: 181–185, 187–188 and 190 corrected on main; 186 and 189 retained after source context checks. NEA 161–180 excluded. Next recovery range 151–160. No new lesson rollout; all new changes await classroom visual verification.

Recovery follow-up: 151, 152 and 154 corrected; 153 and 155–160 retained following source context checks. Existing second ethics examples in 157 and 160 untouched. Next recovery range 141–150. No new rollout; visual and formal specification checks remain outstanding.

Recovery follow-up: 145, 146, 148 and 150 corrected; 141–144, 147 and 149 retained following source context checks. Next recovery range 131–140. No new rollout; visual and formal specification checks remain outstanding. HTML final listing is longer and requires projector verification.

Recovery follow-up: 133, 138, 139 and 140 corrected; 131, 132 and 134–137 retained following source context checks. Next recovery range 123–130. Freeze at 210 remains active. Classroom screen-fit and formal specification checks outstanding.

### Recovery source pass complete

All 68 previously revised lessons (123–160 and 181–210) have now been checked for persistent question context and modelling regressions. 35 have recorded recovery corrections or pilots; the remaining 33 were retained following source checks. Only 203 and 205 have explicit positive user visual feedback in this register. No new rollout beyond 210; visual and formal specification checks remain outstanding. Final corrections: 123 and 126. Retain 124, 125, 127–130. Central CSS and JavaScript were not changed during recovery. Existing staged controllers remain where already present; no claim of full central migration or visual approval.

## Current review register

| Lesson | Correction / review finding | Status | Evidence |
| --- | --- | --- | --- |
| 123 | Recovery: Explicit Orders table and equivalent C# collection; explicit polymorphism trace task; existing code models retained | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 124 | DoublePlusOne(4) actual C# trace, parameter/local/return/output | Retained after recovery source context check; visual approval pending | 1840b61 |
| 125 | LMC six-step accumulator/mailbox/output trace; addressed listing and current instruction highlight; remove doubled spacing | Retained after recovery source context check; user reports visual looks good | 1840b61, 38afae3, 531213b |
| 126 | Recovery: Persistent instructions and memory contents; explicitly illustrative addressing notation; cumulative lookup results | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 127 | Hospital image: calculate 2:1 and 4:1 ratios, compare proportional sizes, justify lossless choice; models existing You Do calculation and evaluation | Retained after recovery source context check; visual approval pending | 4 reveals; New Learning mentions ratio but does not show method |
| 128 | Separated A runs, ordered encoding/decoding, quantified savings and alternating-data expansion | Retained after recovery source context check; visual approval pending | 5 reveals; compact storage tables in steps 4–5; New Learning/We Do/You Do inspected |
| 129 | Dictionary mapping, token substitution, exact decoding and explicit 25-to-24-byte toy cost | Retained after recovery source context check; visual approval pending | 4 reveals; New Learning/We Do/You Do inspected |
| 130 | Scenario-based encryption and key-distribution, compromise, recovery and bulk-data evaluation | Retained after recovery source context check; visual approval pending | 4 reveals; New Learning/We Do/You Do inspected |
| 131 | Distinguish recipient encryption keys from sender signature keys; model hybrid encryption for bulk video | Retained after recovery source context check; visual approval pending | 4 reveals; New Learning/We Do/You Do inspected |
| 132 | Compare symmetric/asymmetric keys, processing and suitability for backup versus message; combining methods as application only | Retained after recovery source context check; visual approval pending | OCR 1.3.1(c); lesson title and other phases still focus on hybrid connections; flag for separate curriculum review |
| 133 | Recovery: Persistent expected and received digest fragments; comparison before conclusion | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 134 | Database design: convert actual flat rows into related records and model an update anomaly | Retained after recovery source context check; visual approval pending | 4 reveals; four phases inspected |
| 135 | Resolve many-to-many using actual junction rows and composite keys | Retained after recovery source context check; visual approval pending | OCR 1.3.2(a); 4 reveals; four phases inspected |
| 136 | Model 1NF atomicity and 2NF partial dependencies with records | Retained after recovery source context check; visual approval pending | OCR 1.3.2(c); 4 reveals; four phases inspected |
| 137 | Model 3NF dependency, anomaly, decomposition and trade-off | Retained after recovery source context check; visual approval pending | OCR 1.3.2(c); 4 reveals; four phases inspected |
| 138 | Recovery: Explicit SQL table names and complete joined query/result retaining order ID | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 139 | Recovery: Explicit Book table name and intermediate INSERT result | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 140 | Recovery: Persistent proposed referential integrity operations and indexing question | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 141 | ACID, concrete balances, lost update and redundancy | Retained after recovery source context check; visual approval pending | OCR 1.3.2(f); 4 reveals; four phases inspected |
| 142 | Apply LAN/WAN, devices and common standards to school network | Retained after recovery source context check; visual approval pending | OCR 1.3.3(a,b,d); 4 reveals; four phases inspected |
| 143 | Model progressive encapsulation and the distinct addressing roles | Retained after recovery source context check; visual approval pending | OCR 1.3.3(b); 4 reveals; four phases inspected |
| 144 | Distinguish DNS and routing with actual cached address change | Retained after recovery source context check; visual approval pending | OCR 1.3.3(b); 4 reveals; four phases inspected |
| 145 | Recovery: Persistent packet data and route diagram | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 146 | Recovery: Distinguish DoS from distributed DoS without assuming multiple sources | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 147 | Match firewalls, proxies and encryption to specific requirements | Retained after recovery source context check; visual approval pending | OCR 1.3.3(c); 4 reveals; four phases inspected |
| 148 | Recovery: Persistent staged network design through local and internet connections | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 149 | Compare network models using management, availability and workload | Retained after recovery source context check; visual approval pending | OCR 1.3.3(e); 4 reveals; four phases inspected |
| 150 | Recovery: Complete progressively constructed HTML listing and explicit form requirements | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 151 | Recovery: Persistent HTML and all competing CSS declarations | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 152 | Recovery: Permanent HTML task and cumulative complete JavaScript solution | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 153 | Client and server validation: replace generic prompts with four concrete modelling decisions | Retained after recovery source context check; visual approval pending | OCR 1.3.4(a); further assessment alignment check pending |
| 154 | Recovery: Persistent page content and explicit AND query | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 155 | PageRank iteration: replace generic prompts with four concrete modelling decisions | Retained after recovery source context check; visual approval pending | OCR 1.3.4(c); further assessment alignment check pending |
| 156 | Client/server processing: replace generic prompts with four concrete modelling decisions | Retained after recovery source context check; visual approval pending | OCR 1.3.4(d); further assessment alignment check pending |
| 157 | Data protection: replace generic prompts with four concrete modelling decisions; retain second ethics example | Retained after recovery source context check; visual approval pending | OCR 1.5.1 / 1.5.2 as applicable; further assessment alignment check pending |
| 158 | Computer Misuse Act: replace generic prompts with four concrete modelling decisions | Retained after recovery source context check; visual approval pending | OCR 1.5.1 / 1.5.2 as applicable; further assessment alignment check pending |
| 159 | Copyright: replace generic prompts with four concrete modelling decisions | Retained after recovery source context check; visual approval pending | OCR 1.5.1 / 1.5.2 as applicable; further assessment alignment check pending |
| 160 | Investigatory powers: replace generic prompts with four concrete modelling decisions; retain second ethics example | Retained after recovery source context check; visual approval pending | OCR 1.5.1 / 1.5.2 as applicable; further assessment alignment check pending |
| 181 | Recovery: Persistent shared recursion code and return trace | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 182 | Recovery: Persistent shared code and progressive stack frames | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 183 | Recovery: Persistent code, integer division and termination | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 184 | Recovery: Persistent indexed input and one bubble-sort swap per reveal | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 185 | Recovery: Persistent indexed input and key/shift trace | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 186 | Merge sort splits and merges | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 187 | Recovery: Persistent indexed input and cumulative comparisons | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 188 | Recovery: Persistent sorted indexed input and cumulative bounds trace | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 189 | Worst-case comparison growth | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 190 | Recovery: Persistent shared scope code and variable trace | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 191 | Recovery: Persistent shared C# listing and argument/return highlights | Recovery implemented; source scope checks only; visual approval pending | Existing shared components and existing staged diagram behaviour; no new CSS/JS |
| 192 | Recovery: Persistent shared C# listing, caller and parameter trace | Recovery implemented; source scope checks only; visual approval pending | Existing shared components and existing staged diagram behaviour; no new CSS/JS |
| 193 | Two's complement encoding and signed weight check | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 194 | Mantissa shifts and exponent compensation | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 195 | Recovery pilot: permanent operands, aligned mantissas, binary subtraction and normalisation | Recovery implemented; source scope checks only; visual approval pending | 3 sequential reveals; existing shared calculation tables |
| 196 | Recovery: Persistent shared C# listing, array read and write | Recovery implemented; source scope checks only; visual approval pending | Existing shared components and existing staged diagram behaviour; no new CSS/JS |
| 197 | Recovery: Persistent stack state from empty through each push and pop | Recovery implemented; source scope checks only; visual approval pending | Existing shared components and existing staged diagram behaviour; no new CSS/JS |
| 198 | Recovery: Array versus linked list anchor; separate data and next fields, fixed node positions, staged pointer changes | Refined after user visual feedback; source scope checks passed; user reports revised visual looks good | Existing lesson staged controller retained; no new CSS/JS |
| 199 | Recovery: Persistent BST diagram, comparison path and inserted node | Recovery implemented; source scope checks only; visual approval pending | Existing shared components and existing staged diagram behaviour; no new CSS/JS |
| 200 | Adjacency lists built edge by edge with original triangle | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 201 | Recovery: Persistent empty hash table and staged insertion SVGs | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 202 | De Morgan transformation and full truth table | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 203 | Recovery pilot: permanent ungrouped map, grouped map on reveal, final expression | User reports visual improvement; retain pilot | 3 sequential reveals; original staged controller retained |
| 204 | Recovery: Persistent half-adder diagram and staged outputs | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 205 | Recovery pilot: permanent numbered C# listing, highlighted active lines, cumulative trace rows | User reports good result; retain pilot | 4 sequential reveals; shared code model and table styling |
| 206 | Correct browser history stack model | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 207 | Recovery: Complete initialised C# listing, active line highlights and loop counts | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 208 | Recovery: Persistent C# listing, active line highlights and cumulative counter trace | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |
| 209 | Two's complement working and verification | Retained after recovery source context check; visual approval pending | Four reveals; existing New Learning, We Do and You Do inspected; formal specification verification pending |
| 210 | Recovery: Persistent faulty C# listing, highlighted error and retest | Recovery implemented; source scope checks only; visual approval pending | Existing shared components; no new CSS/JS |

| 211 | Full stack trace from empty; array-based top pointer and LIFO anchor | Revised; source scope checks passed; visual approval pending | 1.4.2(b–c), 2.3.1(e); cumulative state table |
| 212 | Complete bubble pass with both adjacent comparisons and correct pass guarantee | Revised; source scope checks passed; visual approval pending | 2.3.1(f); permanent indexed input |
| 213 | Eight-bit two's complement conversion with signed-weight verification | Revised; source scope checks passed; visual approval pending | 1.4.1(c–d); worked arithmetic |
| 214 | Unmarked queue warm-up with all three operations; independent assessment untouched | Revised; source scope checks passed; visual approval pending | 1.4.2(b–c), 2.3.1(e); two reveals |
| 215 | Diagnose incomplete bubble pass using original and pupil arrays, cumulative comparison trace | Revised; source scope checks passed; visual approval pending | 2.3.1(f); original feedback task retained |

| 216 | Permanent original array, partition versus adjacent swaps, explicit recursive base cases | Revised; source checks passed; visual pending | OCR 2.3.1(f); retain staged diagrams |
| 217 | Last-pivot in-place quicksort, shared code editor and explicit recursive call bounds | Revised; source checks passed; visual pending | OCR 2.3.1(f), 2.2.1(b); assume Lomuto Partition |
| 218 | Persistent graph and distance/predecessor snapshots, visited order, final route | Revised; source checks passed; visual pending | OCR 2.3.1(f); shared tables |
| 219 | Persistent graph and C# relaxation snippet; highlight candidate, comparison and updates | Revised; source checks passed; visual pending | OCR 2.3.1(c–f); shared code editor |
| 220 | Permanent neutral A* graph, g/h/f/predecessor table and frontier selections | Revised; source checks passed; visual pending | OCR 2.3.1(f); shared tables |

| 221 | Compare safe versus overestimating heuristic on same graph; actual remaining costs and resulting routes | Revised; source checks passed; visual pending | A* extension; existing graph retained |
| 222 | Explicit Lomuto boundary and scan trace, pivot placement; independent exam untouched | Revised; source checks passed; visual pending | Quicksort exam practice |
| 223 | Prior index-based representation anchor, fixed object nodes and Next fields, three states and persistent C# | Revised; source checks passed; visual pending | Existing staged controller; shared code editor |
| 224 | Persistent starting BST and recursive Insert code; trace both comparisons and base case | Revised; source checks passed; visual pending | Existing tree figures and shared code editor; leaf deletion objective not modelled here |
| 225 | Persistent faulty method; distinguish local variable from property, correction, normal/zero input retest trace | Revised; source checks passed; visual pending | Shared code editor; predicted rather than executed tests |

| 226 | Post-order call trace with permanent tree and comparison to breadth-first | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 227 | Breakpoint, Step Into/Over and watch values; trace the incorrect assignment | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 228 | Persistent Seat class and two-call state/return table; encapsulation | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 229 | Pure function nuance; genuine override vs new method hiding through base references | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 230 | Compare procedural return assignment with independent object state | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 231 | Persistent code, copy and local scope trace; contrast ref | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 232 | Permanent file contents; reading and writing models with file-position/contents tables | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 233 | Waterfall scenario justification and late-change trade-off | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 234 | Spiral risk-led decision compared with RAD; cost and recommendation | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 235 | Boundary, normal and invalid data; expected outcomes distinguished from execution | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 236 | Persistent Largest code and cumulative trace; nonempty array precondition | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 237 | Integration vs unit/system testing; evidence and regression checks | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 238 | Construct a bus-network abstraction, apply BFS and explain limits | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 239 | Cache miss then hit, changing price and invalidation | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 240 | Faulty validator remains visible; inclusive correction and retest | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 241 | Unordered reset tasks and dependency reasoning | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 242 | Actual conditional branches with AND/OR contrast | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 243 | Unmarked negative-binary warm-up, answer hidden until reveal | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 244 | Sequential and parallel timeline calculations, explicit assumptions | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 245 | Direct Spiral versus RAD comparison, scenario-specific conclusion | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 246 | Formalise delivery task, objective, constraints and success test | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 247 | Unmarked binary-search midpoint trace; mock untouched | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 248 | Correct answer with missing working, progressive conversion | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 249 | Actual loops with operation counts and auxiliary space assumption | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 250 | Undo scenario contrasts stack and queue; unmarked warm-up | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 251 | Permanent register starting values and progressive fetch transfers | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 252 | Retained bus diagram, progressive address/control/data transfer and decode/execute | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 253 | Progressive FDE pipeline timing and throughput versus latency | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 254 | Retained architecture comparison; explain shared-path contention | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 255 | Concrete load/store trace and equivalent compound pseudo-instruction; evaluate performance | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 256 | Independent image tiles, serial versus four-core work with overhead assumptions | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 257 | Automatic door input/output choices and safety feedback | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 258 | Register trace with concrete instruction, no execution during fetch | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 259 | Mechanism-based SSD/HDD comparison and justified choice | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 260 | Volatile edits, saved files, firmware and remote storage distinction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 261 | Persistent memory table and four addressing modes, explicit generic syntax | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 262 | Addressed LMC code, instruction highlight and cumulative ACC/NUM/output trace | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 263 | Addressed BRZ example, taken branch, skipped instructions and cumulative trace | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 264 | Protected file request, denied and authorised OS behaviour | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 265 | Addressed LMC fragment, ACC and mailbox trace, real OS waiting-state distinction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 266 | Persistent paging inputs; quotient, remainder, frame and physical address | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 267 | Interrupt request, context save, ISR and resume with staged flow | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 268 | SJF selection, Gantt chart and waiting time calculation | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 269 | Real-time deadlines versus average response; embedded distinction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 270 | Driver failure and corrected path, possible not confirmed diagnosis | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 271 | Application versus utility and licence distinction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 272 | Persistent Tutor/Class tables; explicit SQL and matched records | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 273 | Compiler object code, linking and translator comparison | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 274 | Lexical tokens, syntax tree and semantic checks | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 275 | Persistent Customer/Order tables and key relationship reasoning | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 276 | Persistent Author/Book records, cardinality and foreign key; retain ERD | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 277 | Concrete 2NF to 3NF dependency trace and decomposed tables | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 278 | Permanent original Student/Score tables; join, filter and nested SELECT | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 279 | Permanent Student records; targeted DELETE versus destructive operations | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 280 | Unmarked sequential PC warm-up, assessment untouched | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 281 | Permanent initial stock/order state; existing commit/rollback diagrams revealed with reasoning | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 282 | Existing wired LAN diagrams revealed with NIC/switch/router explanation | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 283 | Existing DNS/TCP/TLS diagrams aligned with reveals; conventional TCP HTTPS assumption | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 284 | Existing packet/reassembly diagrams aligned with reveals; simplified ordinal labels clarified | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 285 | Permanent firewall rule table; existing allow/deny/security diagrams revealed sequentially | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 286 | Permanent identifier; lossy vs lossless consequence | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 287 | Progressive RLE pairs and decoding; explicit byte-size assumption | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 288 | Shared key example; compare recipient public/private keys | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 289 | Persistent digest inputs; interpret mismatch and distinguish hashing from encryption | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 290 | Demand paging vs HTTP 404; offline counterexample | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 291 | Persistent HTML form and staged GET request construction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 292 | Persistent JavaScript and progressive click-state trace; CSS distinction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 293 | Client/server validation and trust boundary, retain diagrams | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 294 | Directed graph and numerical contribution; distinguish final rank | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 295 | Apply data protection lawful basis and distinguish historical OCR wording/current framework | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 296 | Retain existing six-step extended argument | Retained; source review | Existing components; no new CSS/JS |
| 297 | Colour-independent accessibility evaluation using original diagrams | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |
| 298 | Retain existing approved backtracking animation and controller | Retained; source review | Existing components; no new CSS/JS |
| 299 | Retain existing scatter-plot and causation explanation | Retained; source review | Existing components; no new CSS/JS |
| 300 | Compare greedy local choice and complete route costs | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |
| 301 | Persistent code and separate time/space reasoning | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |
| 302 | Persistent algorithm and comparison trace, invariant and tests | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |
| 303 | Persistent OCR array code, progressive states and index bounds | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |
| 304 | Counterexample and worst-case sorting comparison | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |
| 305 | Progressive unmarked two's-complement warm-up | Revised; source scope checks passed; visual pending | Existing components; no new CSS/JS |

| 306 | Unmarked sequential fetch, progressive transfer and PC | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 307 | Diagnose pipelining misconception, retain diagrams, build precise response | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 308 | Unmarked factorial call and return trace, persistent code | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 309 | Persistent faulty recursive code, base case correction and return trace | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 310 | Persistent recursive code, output on descent vs unwinding | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 311 | Indexed array, cumulative run trace and contrast distinct count | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 312 | Progressive binary mantissa normalisation and decimal verification | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 313 | Concrete register values during instruction fetch | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 314 | Faulty HTML label association, correction and attribute roles | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 315 | Progressive RLE encoding and exact reconstruction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

| 316 | Extended SSD/HDD comparison with mechanism, trade-off and justified conclusion | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 317 | Persistent C# with progressive sorted-array trace, invariant and efficiency | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 318 | Concrete register fetch and address/content distinction | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 319 | Permanent indexed input and cumulative binary-search bound trace | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |
| 320 | Progressive floating-point normalisation and decimal verification | Revised; source scope checks passed; visual pending | Existing shared I Do components; no new CSS/JS |

**Specification follow-up (outside current I Do remit):** propose renaming Lesson 132 to Comparing Symmetric and Asymmetric Encryption and aligning its objectives, New Learning, We Do, You Do, vocabulary and hub metadata. Do not change those without separate approval. Check Lesson 131's depth of signature/hybrid examples during the next alignment review.

All other lessons: not assessed in this register unless explicitly added later. Prior separate audits and changes are not automatically counted as approval for this review.

## Verification and continuation

Representative visual checks: 123 (both examples), 124 (short C#), 125 (LMC and trace), 126 (raw memory instructions), 128 (progressive RLE), 131 (public/private key flow). Confirm line breaks, screen fit, reveal behaviour, code position, and no overlapping text at classroom viewport. Source checks alone do not establish visual approval.

Next: representative classroom visual verification of recovery examples and formal specification cross-checks. Rollout beyond 210 remains frozen until explicit approval; NEA 161–180 excluded (H446 I Do only). Lessons 123–126 still require the same pedagogical cross-check before being marked approved. Update the register in the same commit as each completed batch, record retained examples and unresolved issues, and distinguish source-checked from visually verified. No parallel redesign of other phases.


### Central reference-table spacing pilot — 28 November 2026

User screenshot of 138 showed excessive vertical whitespace between the question, table captions and rows. Approved central CSS refinement: H446 classroom I Do reference tables only, vertical table margins 12px → 5px, cell padding 8px → 5px, smaller compact captions in multi-table references, unchanged table data/question font sizes. Shared import cache version updated. No lesson HTML or JavaScript changes. Mobile, print, answer pages, J277, right-hand method tables and other phases excluded. Local visual verification: 138 first, then 136 and 139. Rollout beyond 210 remains frozen.

Reference-table pilot follow-up: user screenshot of 138 still shows excessive spacing. Existing compact rule replaced, not duplicated; remove 901px minimum so it also works on narrow previews, reduce reference top padding to 10px, heading/tag gaps to 3–4px, table margins to 3px, vertical cell padding to 4px, retain question/cell font sizes and compact multi-table labels. Strengthen spacing precedence within the same scoped rule. Shared import version bumped. Actual screenshot viewport and browser cache state unknown; local hard refresh and visual check still required. No lesson edits or JS changes; no changes to other phases, J277, print, answer pages or method tables.

User visual feedback: Lesson 138 reference-table spacing after the second central refinement looks good. Retain the existing central rule; no further spacing changes requested. This is approval of the 138 sample, not of every table or reveal state. Representative checks of 136 and 139 and the remaining recovery samples are still outstanding. Rollout remains frozen at 210 until agreed verification is complete.

### I Do pedagogical anchor — 28 November 2026

Agreed: where useful, briefly anchor a worked example in prior knowledge, apply the method and explain why it works. This is a teaching-content principle, not a new compulsory phase or extra reveal. Lesson 198 pilot compares array shifting (assuming spare capacity) with linked-list pointer changes when the predecessor is known, uses explicit data/next fields and stable node positions, then models the two pointer assignments. Existing staged controller retained; no new CSS/JS. User visual approval of revised diagram pending. Previous samples 136, 150 and 195 received positive user feedback; 139 and 188 were advanced past with 'okay' rather than explicit detailed approval. Recovery freeze remains in place.

User reports revised Lesson 198 I Do looks good. Retain the array/linked-list anchor and existing staged diagram. Next representative check: Lesson 125 LMC. No further CSS/JS or lesson changes. Recovery rollout freeze remains in place.

### Representative recovery visual checkpoint

User reports Lesson 125 LMC looks good. Positive feedback recorded for 125, 136, 138 (central spacing), 150, 195, 198 (revised diagram), 203 and 205. Lessons 139 and 188 were advanced past with 'okay', not treated as detailed approval. The 68/68 source recovery pass and representative visual feedback support considering resumption from 211, subject to explicit approval and ongoing specification/pedagogical checks. This is not full visual or specification certification of all 68 lessons. Retain central I Do rules and approved content; no additional CSS, JS or lesson changes. Freeze at 210 remains until the user agrees to resume.

### Resumption — 211–215

User approved resumption in batches of five. Source-checked 211–215 against their objectives, New Learning, We Do and You Do; OCR H446 specification text confirms stack/queue operations, signed binary and bubble sort (1.4.1, 1.4.2, 2.3.1; official PDF v2.7 text retrieved, screenshot unavailable due to file-size limit). Use existing shared I Do markup and tables rather than legacy I Do staged graphics for these exam-trace examples; retain all scripts and other phases unchanged. No changes to the assessment or mark scheme in 214. Scope checks passed; classroom visual verification pending. Next representative checks 211, 213, 215; do not advance beyond 215 until feedback. Prior recovery notes remain historical; freeze at 210 lifted by explicit user approval for this batch only.

### Batch 216–220

User reports previous batch looks good; representative links were 211, 213, 215, not detailed approval of every state. Checked 216–220 against objectives and existing phases. OCR official specification v2.7 §2.3.1(f) explicitly lists quick sort, Dijkstra and A* (https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf; extracted search text). Preserve existing weighted graphs; 220 removes pre-revealed table from original SVG and uses shared HTML trace tables. 218/219 replace cumulative paragraph history with sequential worked snapshots to avoid stacking full tables/code. All other phases, central CSS/JS and legacy scripts unchanged. Source scope checks only; visual verification pending. Next sample 217, 218, 220; do not advance beyond 220 without feedback.

### Batch 221–225

User requested next; 216–220 not explicitly visually approved. Read objectives and existing New Learning, We Do and You Do for 221–225. Revised I Do only, no changes to central CSS/JS, scripts or other phases. A* heuristic admissibility/consistency depth treated as extension, not a claim that formal proof is required by OCR. 223–225 apply previously agreed modelling patterns to object references, recursive insertion and state debugging. 224 retains insertion focus; leaf deletion is a separate objective, flagged for future lesson alignment. 225 zero test assumes non-negative inputs, not a specified validation rule, and predicted results are not executed tests. Source scope checks passed; visual and detailed specification cross-check pending. Suggested samples 221, 223, 224, 225.

### Batch 226–235

User reports 221–225 looks good and requests larger batches. Reviewed existing objectives, New Learning, We Do and You Do summaries and full I Do sections; ten revised, retaining existing examples and meaningful starting diagrams where appropriate. No new CSS/JS, other phases or scripts changed. 229 makes the previously promised method-hiding contrast explicit; functional purity alone does not classify an entire program. 232 retains existing OCR A Level file syntax; writing example adds an illustrative old file entry. 227/235 describe expected debugger/test results, not executed results. Formal specification and classroom visual checks remain outstanding, especially long code in 229 and the file models. Next samples 226, 229 (both examples), 232 (both examples), 234, 235.

### Batch 236–245

User requested continuation. Previous batch 226–235 has no explicit visual approval. Read objectives and sampled existing New Learning, We Do, You Do; inspected full I Do. Revised ten, preserving central CSS/JS and all other phases byte-for-byte. Removed premature answer disclosure in several examples; added task-specific diagrams only for bus abstraction and timing. 239 explicitly starts with an empty cache and adds an illustrative changed fare. 240 test outcomes are traced predictions, not executed tests. 243 independent mock and mark scheme untouched. 244 timing assumes actual parallel execution and zero overhead. Source scope checks passed; classroom visual and formal specification checks remain pending. Representative checks: 236, 238, 240, 244, 245. Next 246–255 after feedback.

### Batch 246–255

User requested continuation; 236–245 not explicitly visually approved. Checked objectives, New Learning and We Do summaries and complete I Do sections. Ten revised, no changes to central CSS/JS, scripts or other phases. 247 and 250 unmarked warm-ups only; independent assessments untouched. 246 defines a finish-anywhere delivery route for the example rather than a mandatory return to depot. 249 assumes constant-cost Work; 251/252 use illustrative ADD 10 memory contents and one address per instruction. 253 ideal independent stages, no hazards. 255 uses illustrative pseudo-instructions, not real ISA or LMC. Source scope checks passed; visual and detailed specification verification pending. Representative samples: 249, 251, 252, 253, 254. Next 256–265 after feedback.

### Batch 256–265

User requested continuation. 246–255 not explicitly visually approved. Checked objectives, New Learning and We Do summaries and full I Do; revised ten. No changes to other phases, existing scripts or central CSS/JS. 256 assumes one time unit per tile and equal cores; 258 uses illustrative LDA 20, one address per instruction. 260 assumes latest edits only in RAM and earlier version saved. 262/263/265 use addressed source and progressive trace tables following approved 125; these are hand traces rather than simulator execution. 264 explicitly assumes pupil lacks permission. Source scope checks passed; classroom visual and detailed specification checks pending. Representative checks: 256, 261, 262, 263, 264. Next 266–275 after feedback.

### Batch 266–275

User requested continuation. 256–265 not explicitly visually approved. Checked objectives, New Learning and We Do summaries and full I Do. Ten revised with shared layout; no other phases, scripts or central CSS/JS changed. 266 assumes zero-based addresses and resident page; 268 assumes one CPU/no switch overhead; 269 introduces an illustrative 10 ms deadline; 270 describes a possible cause rather than claiming diagnosis; 272 class IDs and tutor records retained from original diagram descriptions; 275 uses illustrative names and a second customer to demonstrate keys. 273 assumes a conventional native toolchain; 274 assumes declared integer variables. Source scope checks passed; visual and detailed specification checks remain outstanding. Samples 266, 268, 272, 274, 275. Next 276–285 after feedback.

### Batch 276–285

User requested continuation. 266–275 not explicitly visually approved. Inspected objectives, New Learning and We Do summaries, full I Do and relevant original SVG labels. Ten revised; no other phases, scripts or central CSS/JS changed. 276 retains original Author/Book records and ERD; 277 adds illustrative order records and explicitly states candidate key and functional dependencies; 278/279 retain the original source data; 280 independent assessment untouched. 281–285 preserve meaningful original diagrams, shifting them into RHS reveal steps rather than displaying worked answers before reveal. 283 assumes conventional HTTPS over TCP/TLS, not HTTP/3. Source scope checks passed; visual and detailed specification checks pending. Samples 277, 278, 281, 283, 284. Next 286–295 after feedback.

### Batch 286–295

User requested continuation; previous batch 276–285 not explicitly visually approved. Checked objectives, New Learning and We Do summaries, and complete I Do sections. Ten revised; no other phases, scripts or central CSS/JS changed. 287 byte count assumes one byte per symbol/count; 291 adds explicit submit button and assumes unchanged value; 292 assumes existing button variable and no other mutations; 294 uses illustrative rank 0.40. 295 historical specification wording confirmed from OCR search extract (https://www.ocr.org.uk/Images/170844-specification-accredited-a-level-gce-computer-science-h446.pdf), current lawful basis checked against ICO guidance updated April 2026 (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/lawful-basis/a-guide-to-lawful-basis/). Full specification/visual review outstanding. Source scope checks passed. Samples 287, 288, 291, 292, 295. Next 296–305 after feedback. Progress range 123–330 inclusive has 208 numbered lessons, minus 20 NEA = 188; 123–295 inclusive minus 20 = 153 reviewed, 35 remain.

### Batch 296–305

User requested continuation. 286–295 not explicitly visually approved. Checked objectives, New Learning and We Do summaries and full I Do. Seven revised; three retained unchanged (296, 298, 299). No central CSS/JS or other phases changed. Preserve specialised argument and existing animation. 301 fixed-size integer assumption; 302 sorted input and boundary tests are reasoned rather than executed. 305 independent assessment untouched. Source scope checks passed; classroom visual and detailed specification verification pending. Next 306–315. Review range 123–330 excluding 20 NEA lessons: 163 of 188 reviewed, 25 remaining.

### Batch 306–315

User requested continuation. 296–305 not explicitly visually approved. Checked objectives, New Learning and We Do summaries and full I Do sections. Ten revised, other phases and central CSS/JS untouched. 306 and 308 unmarked warm-ups only; assessment questions and mark schemes untouched. 308 uses factorial base condition n<=1 for nonnegative integer inputs, preserving the original call depth for n=3. 309–311 are hand traces, not runtime tests. 312 preserves four fractional bits. 313 introduces illustrative ADD 12, one address per instruction; 314 uses an illustrative mismatched input id. Source scope checks passed; classroom visual and full specification verification pending. Next 316–325. Review range 123–330 excluding NEA: 173 of 188 reviewed, 15 remaining.

### Central code-left layout checkpoint (after 315)

User screenshot 309 showed clipped C# and a large empty right panel. Source inspection confirms shared i-do.css fixed nested code grid at 35:65 regardless of code location. Approved central remedy: desktop code-left non-addressed layouts use 55:45; for simple text + source references the question and given information span both tracks. Source wraps only as required, preserving indentation and readable font sizes; unrevealed method card hidden until a step is visible. Addressed LMC (125) and code-right models keep existing rules; mobile, print, J277, other phases and lesson HTML/JS unchanged. Cache-bumped I Do import. Hold further rollout at 315 pending representative visual checks 309, 310 and 125. Source scope verified; actual classroom rendering pending.

### Central layout regression checkpoint and final existing batch 316–320

User reported 309 readable and 310/125 good after central code-left change. These are representative user visual checks, not exhaustive rendering validation. Resumed after approval. Reviewed full I Do and objectives/New Learning/We Do summaries for 316–320; five revised, no changes to central CSS/JS, other phases, or NEA. 317 trace is hand-derived not runtime tested; 318 adds illustrative LDA 25 and one-address-per-instruction assumption; 320 preserves four fractional bits. Source scope checks passed; visual/full specification verification pending. Repository directory listing at reviewed main head confirms final numbered folder lesson-320; direct fetches for 321–325 returned 404 and no folders 321–330 exist in lessons/h446. Do not create lessons to meet assumed 330 endpoint. Corrected review range 123–320 inclusive minus 20 NEA = 178 numbered lessons. Review of this range complete at source level (178/178), not a claim that lessons 001–122 or all H446 classroom views have been reviewed in this pass. Representative next checks 316,317,319,320; no further rollout beyond existing lessons.
