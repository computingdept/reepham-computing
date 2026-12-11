# H446 terminology and reading-age audit

## Standard
- Aim for a reading age of 12 in teacher-authored explanatory prose and instructions; this is a writing target, not a measured readability score.
- Retain exact OCR H446 technical terms, definitions, required knowledge and academic challenge.
- Simplify surrounding prose, not the computer science. Retain useful supporting technical language when appropriate.
- Do not rewrite original OCR questions or mark schemes.
- Review in context before changing; preserve lesson structure, code, diagrams, navigation and links.
- Screen, correct, verify, record, then move on.

## 2026-12-09 — Year 12 first pass
Scope: full HTML source of numbered lessons 001–160; protected NEA periods 161–180 excluded.
Method: selected-term screening, followed by contextual checks and targeted edits. Not a full sentence-by-sentence readability assessment; catch-up pages, external labs, rendered diagrams and browser checks are still outstanding.

| Lesson | Correction |
|---|---|
| 023 | Separate chaining → plain explanation of several values at the same hash index |
| 031 | Subsequently → then |
| 064 | Race condition retrieval → shared-data risks |
| 072 | Auxiliary memory → extra memory |
| 074 | Asymptotic growth → growth as input size increases; retain Big O |
| 076 | Auxiliary space → extra memory and space complexity |
| 077 | Auxiliary O(1) → extra memory O(1) |
| 080 | Auxiliary O(1) → extra memory O(1) |
| 081 | Auxiliary space → extra memory |
| 082 | Lomuto → partitioning using the last value as pivot |
| 084 | Admissible heuristic → explain why the heuristic should not overestimate remaining cost |
| 085 | Auxiliary memory → extra memory |
| 088 | Auxiliary space → space complexity of extra memory |
| 100 | Parallelism → parallel processing; simplify GPU explanation |
| 101 | Amdahl's law and critical-path jargon → limits of parallel processing; retain numerical example |
| 102 | Data parallelism → parallel processing; explain dependencies and transfer time |
| 140 | Auxiliary structure → data structure helping DBMS find rows quickly |

Retained: sign extension and underflow where useful to binary/floating point, instantiate for object creation, and legal terminology for Computer Misuse Act offences. Parallel processing is explicitly required in 1.1.2(c); Big O and time/space comparison in 2.3.1.

Verification: all 160 files retrieved for screening. All 17 edited sources retrieved again and checked for the targeted removed terms; no remaining matches in those targeted rechecks. Lesson 084 question and answer were checked together. No browser rendering or formal reading-age testing performed.

## Next
Year 13 lessons 181–320, including known flags in lessons 242 and 301. Then verify catch-up and skill resources, review diagrams and run readability/visual checks.

## 2026-12-09 — Year 13 first pass
Scope: full HTML source of numbered teaching lessons 181–320. Same selected-term screening and contextual review method as Year 12.

| Lesson | Correction |
|---|---|
| 207 | Asymptotic growth → explanation of Big O using input size |
| 220 | Admissible heuristic → heuristic that does not overestimate remaining cost |
| 221 | Simplify A* heuristic and visited-node conditions |
| 242 | Parallelism, race condition and synchronisation jargon → parallel processing, conflicting updates and task coordination; simplify shared-data examples and diagram labels |
| 256 | Parallelism → parallel processing in SVG; simplify explanation of coordinating tasks |
| 279 | WHERE predicate → WHERE condition |
| 300 | Simplify explanation of A* conditions |
| 301 | Asymptotic and auxiliary space jargon → growth rate, Big O, space complexity and extra memory |
| 302 | Auxiliary space → extra memory |
| 304 | Auxiliary space → extra memory |
| 305 | Auxiliary → extra memory |
| 308 | Simplify Big O definition and comparison of sorts |
| 309 | Auxiliary space → extra memory |
| 310 | Auxiliary stack space → space complexity of the call stack |
| 317 | Auxiliary space → extra memory |
| 319 | Auxiliary space → extra memory |
| 320 | Quadratic asymptotic growth → plain explanation of quadratic growth |

Retained: lesson 281 uses deadlock as an alternative credited response in an OCR-linked database-locking model answer. Do not remove a valid credited response just because it is not a core vocabulary item. Preserve required parallel processing, heuristic, Big O, recursion and space complexity terminology.

Verification: all 140 numbered Year 13 lesson sources retrieved; 17 edited lessons retrieved again and checked for the targeted removed terms, including the final lesson 256 update. No remaining matches for the targeted terms in those rechecks. This does not establish full specification compliance or a measured reading age.

## First-pass completion
- Year 12: 160/160 screened, 17 corrected.
- Year 13: 140/140 screened, 17 corrected.
- Total: 300/300 screened; 34 distinct lesson files corrected.
- Outstanding: contextual sentence-by-sentence reading-age review, wider terminology review, comparison against the current OCR specification, catch-up pages and skill resources, browser rendering and SVG text-fit checks.

## 2026-12-11 — Contextual readability pass, batch 001–005
Reviewed New Learning, I Do, We Do and vocabulary prose in lessons 001–005; targeted changes in all five files. Keep reading age 12 as a writing target, preserve key technical terms and original examination material.

| Lesson | Main refinements |
|---|---|
| 001 | Data type choice, fractional values, strings and Boolean definitions |
| 002 | Fixed-width arithmetic, signed overflow, range and negation |
| 003 | Hexadecimal conversion, logical shifts and bitwise masks |
| 004 | Mantissa, exponent, normalisation, precision and range |
| 005 | Splitting and interpreting floating-point fields and vocabulary definitions |

Only lesson HTML wording and corresponding textual vocabulary definitions edited. No CSS or JavaScript files, code examples, navigation or lesson structure changed. Checked protected source blocks and You Do sections during the main batch. Formal reading-age scores and browser rendering have not been tested. Next: 006–010.

## 2026-12-11 — Contextual readability pass, batch 006–010
Reviewed New Learning, I Do, We Do and vocabulary prose; targeted edits in all five lesson files.

| Lesson | Main refinements |
|---|---|
| 006 | Exponent alignment, guard bits, sign extension and rounding error |
| 007 | Floating-point subtraction, normalisation, cancellation and underflow explanations |
| 008 | Character sets, ASCII, Unicode, code points and encoding |
| 009 | Sequence, branching, Boolean conditions and boundary testing |
| 010 | Iteration, loop conditions, counters and count-controlled/condition-controlled loops |

41 distinct wording replacements across 96 matching occurrences, including repeated definitions. Before committing, verified identical script, style, pre, code and SVG blocks, identical You Do sections, and unchanged HTML markup apart from text-definition/accessibility-label attributes. All five committed blob SHAs re-fetched and verified. No CSS or JavaScript files changed. Reading age 12 remains a target, not a measured score; browser checks outstanding.

Contextual pass: 10/300 lessons reviewed. Next: 011–015.

## 2026-12-11 — Contextual readability pass, batch 011–015
Reviewed New Learning, I Do, We Do and vocabulary prose; targeted edits in all five lesson files.

| Lesson | Main refinements |
|---|---|
| 011 | Modularity, functions, procedures, parameters and arguments |
| 012 | Scope, local and global variables, passing by value and reference |
| 013 | Noughts and Crosses: sequence and 2D array explanations |
| 014 | Noughts and Crosses: iteration, nested iteration and array traversal |
| 015 | Noughts and Crosses: move validation, row and column indexes, game state |

34 distinct wording replacements across 61 matching occurrences. One proposed rewording in lesson 011 was skipped because it changed the order of inline code fragments. Before committing, verified identical script, style, pre, code and SVG blocks, identical You Do sections, and unchanged HTML markup apart from text-definition/accessibility-label attributes. All five committed blob SHAs re-fetched and verified. No CSS or JavaScript files changed. Reading age 12 remains a writing target, not a measured score; browser checks outstanding.

Contextual pass: 15/300 lessons reviewed. Next: 016–020.

## 2026-12-11 — Contextual readability pass, batch 016–035

Prioritised longer teacher-written explanations in New Learning, I Do, We Do and vocabulary. Reviewed 20 lessons; edited 19, with lesson 035 unchanged.

- 016–020: game stopping conditions, arrays, records, linked lists, stacks and queues.
- 021–025: graphs, trees, hash tables, data-structure explanations and binary search.
- 026–031: Boolean logic, algebra, Karnaugh maps, adders and flip-flops.
- 032–034: login project, hash tables and testing.
- 035: no changes needed in reviewed prose.

46 distinct wording replacements across 50 occurrences. Protected script, style, pre, code, SVG and You Do sections checked before committing. HTML markup preserved apart from permitted definition/accessibility text attributes. Re-fetched and verified all 20 blob SHAs. No CSS/JS changes. This is a targeted contextual pass, not a complete sentence-by-sentence readability measurement.

Contextual pass: 35/300 lessons reviewed. Next: 036 onwards. Formal reading-age measurement and browser checks remain outstanding.

## 2026-12-11 — Contextual readability pass, batch 036–055

Checked 20 lesson entry points. Reviewed longer teacher-written explanations and vocabulary in 18 standard lessons and edited all 18. Lessons 036 and 037 redirect to guided mind-map presentations whose teaching content is JavaScript-driven; deferred their language review to respect the no-JavaScript-change rule.

- 038–044: OOP classes, objects, attributes, methods, constructors, encapsulation, inheritance, polymorphism and class design.
- 045–046: recursion, stack frames, base cases and iterative alternatives.
- 047–055: arrays, lists, stacks, queues, linked lists, BSTs, graph traversal, hash tables and data-structure selection.

46 distinct wording replacements across 46 occurrences. Protected script, style, pre, code, SVG and You Do sections checked before committing; markup preserved except permitted definition/accessibility text. Re-fetched and verified all 18 changed blob SHAs. No CSS or JavaScript changes.

Contextual pass: 53/300 standard or directly reviewable lessons reviewed through lesson 055; 036–037 deferred. Next: 056–075. Formal reading-age measurement and browser checks remain outstanding.

## 2026-12-11 — Individual teaching-quality correction: lesson 033 I Do
User-approved exception to the wording-only pass. Replaced the I Do comment-based explanation with a fixed question and five worked steps: empty array, hash "ab", collision with "ba", linear probing from 6 to 0, and C# hash function. SVGs show actual array locations at each relevant step. Retained the classroom-only password-hashing warning in normal prose. Checked 195 MOD 7 = 6 and (6 + 1) MOD 7 = 0. Verified the committed lesson blob and five step elements; the rest of lesson 033, CSS and JavaScript unchanged. Browser and classroom-size visual checks outstanding. Contextual audit checkpoint remains 055 (036–037 deferred).

## 2026-12-11 — Revised terminology teaching standard: restart at 001
Plain English explanation → named H446 key term → concrete example → reason to use it → verified OCR evidence where relevant.
- Retain explicit specification terms and terms genuinely used or credited in OCR assessment, including useful alternative answers. Do not imply that every credited alternative is compulsory.
- For less familiar terms, teach meaning and purpose before expecting recall. Use simple prose around technical vocabulary, with reading age 12 as a target.
- Link to the actual question or mark scheme with series, component, question and (when relevant) marks. Distinguish specification evidence, assessment of a related method, and explicit use/credit of a term. Never invent an exam citation. If a supporting term has no verified assessment evidence, teach its purpose without claiming it was assessed.
- Keep references small and adjacent to the relevant explanation. Avoid repeating citations throughout a lesson. Preserve original exam material and all CSS/JS.
- Revisit earlier removed vocabulary when verified evidence warrants reinstating it; do not automatically reinstate every specialist term.

### Restart batch 001–008
| Lesson | Evidence and refinement |
|---|---|
| 001 | H446 1.4.1(a), June 2025 H446/01 Q3(a)(i): data type choice and binary conversion |
| 002 | H446 1.4.1(c–d), June 2024 H446/01 Q4(a)(ii), Q4(e): sign and magnitude, two’s complement and carries |
| 003 | June 2025 H446/01 Q3(a)(ii–iii), Q3(b), Q3(d)(i–ii): hexadecimal, shifts, masks; nibble explicitly used in Q3(d)(i) mark scheme |
| 004 | June 2025 H446/01 Q3(c), June 2024 H446/01 Q4(d): mantissa, exponent and normalisation |
| 005 | June 2024 H446/01 Q4(c): floating-point conversion |
| 006 | June 2025 H446/01 Q3(c): mantissa alignment in subtraction (related arithmetic method, not addition question); guard bits explained as a supporting technique, not claimed to be a named assessment requirement |
| 007 | June 2025 H446/01 Q3(c): subtraction and two’s-complement addition method |
| 008 | June 2022 H446/01 Q5(e)(ii–iii): ASCII and Unicode comparison; code point and encoding explained in context |

Sources: OCR specification v2.7 (2024) and official mark schemes from June 2025, June 2024 and June 2022. Relevant assessment pages inspected. The specification text was accessible but its page screenshot was not. New Learning edited only; script/style/code/SVG blocks protected during main batch; all eight final lesson blobs re-fetched and verified. Inline emphasis and small source links added without CSS or JS changes. Browser/text fit and measured reading age outstanding.

Earlier contextual wording checkpoint remains 055, with 036–037 deferred. Revised evidence-led pass is 008; next 009 onward. The two checkpoints are distinct.

## 2026-12-11 — Controlling terminology drift (supersedes previous evidence-led rule)
- Teach specification content and its necessary working vocabulary normally, with ordinary lesson explanations; no extra OCR evidence links or special justification for specification content.
- Introduce additional unfamiliar technical labels only if the exact term is verified in an OCR H446 examination question or mark scheme. Explain in plain English and cite the exact series, component and question beside the first introduction. A related assessed concept alone does not establish evidence for a term.
- Replace unsupported unfamiliar labels with plain English while retaining required methods and academic challenge. Do not treat a credited alternative as compulsory vocabulary.
- Preserve original OCR questions and mark schemes, existing exercise-source attribution, lesson structure, code, diagrams, CSS and JavaScript. Reading age 12 remains a prose target.

### Corrective batch 001–008 (reference cleanup)
- Removed 13 routine specification/related-method links from New Learning across lessons 001–008. Retained the single term-specific nibble citation in 003 (June 2025 H446/01 Q3(d)(i), mark scheme PDF page 18), visually verified against OCR's published scheme.
- All eight updated sources re-fetched and verified. No CSS/JS changes; original exam-source links outside New Learning retained. Specification 1.4.1 text reviewed; its PDF screenshot was unavailable.
- Further terminology review: 006–007 (guard bits, sign extension, cancellation and underflow in context); 008 (code point, UTF-8/UTF-16 as named vocabulary). The June 2022 Q5(e) mark scheme supports the ASCII/Unicode comparison, not the named code point or UTF-8 terminology. Do not treat a missing match in a limited search as proof a term has never appeared.
- Reference cleanup checkpoint: 008. Terminology scope review is not complete; continue with flagged terms before moving to 009. Browser checks outstanding.

### Additional targeted terminology corrections, 006–007
- 006–007: replaced guard bits with extra working bits / extra bits on the right. 007: replaced cancellation with small differences / subtracting similar values. No exact H446 examination usage established in the limited evidence search; these changes do not assert the terms have never appeared. Required arithmetic techniques, values and calculations retained. Updated associated vocabulary and teacher-authored worked explanations consistently, including the plain-text procedure summary in 007; script, style, SVG and inline code blocks unchanged. Both files re-fetched and verified; no remaining matches for the two targeted terms.
- Still open: check sign extension and underflow in their floating-point contexts and the character-set vocabulary in 008. No browser verification performed. Continue scope review there, then 009 onward.

## 2026-12-11 — Terminology scope review, 006–015
Rechecked H446 specification 1.4.1 and searched official OCR assessment material for exact additional terms. The June 2022 H446/01 Q5(e)(ii–iii) scheme supports character-set comparisons and variable character sizes, not the named UTF formats. June 2023 H446/01 Q2(b)(iii) uses underflow for a stack, which is not evidence for floating-point underflow. No exact exam usage for the additional labels below was established by this limited search. This is not proof of absence from every paper. Specification PDF text accessible through indexed extracts; screenshot attempt unsuccessful.

| Lesson | Action |
|---|---|
| 006 | Sign extension → copying the sign bit; keep arithmetic procedure |
| 007 | Sign extension → copying the sign bit; underflow → result too close to zero for normalised representation |
| 008 | Code point → character code; repertoire → available characters; remove named UTF-8/UTF-16 formats and retain variable storage sizes. Reword teacher-authored original Q5 without changing given sizes, calculation or marks. Preserve ASCII, Unicode and encoding concepts. |
| 009 | Parsing → type conversion; keep C# int.Parse syntax |
| 010–015 | Screened vocabulary and New Learning prose; no changes needed to the reviewed content. Programming constructs, working vocabulary and C# syntax remain. |

All four changed lesson sources re-fetched and verified; script/style/SVG/inline code blocks unchanged. No CSS or JavaScript files changed. Original OCR question text and attribution not edited. Browser checks outstanding. Scope review checkpoint: 015 (targeted screening, not exhaustive examination-corpus or sentence-level review). Next 016–035, particularly hash-table collision terminology. No routine specification references added.

## 2026-12-11 — Scope review, lessons 016–035
Screened vocabulary and New Learning prose for all 20 lessons; six edited. Specification 1.4.2–1.4.3 checked against indexed OCR specification text. June 2019 H446/01 Q5(d), 4 marks, explicitly credits linear probing and chaining; Q5(e) also refers to both. Evidence: https://cdn.savemyexams.com/uploads/2024/04/h446-01-june-2019-ms-ocr-a-level-computer-science.pdf#page=16 (copy of OCR mark scheme, not a direct OCR-hosted PDF). PDF text confirms the terms; screenshot attempt failed. Links added only where these extra terms are introduced.

| Lesson | Action |
|---|---|
| 018 | Simplified C# positional-record jargon; retain actual C# syntax |
| 023 | Clarified chaining as a linked list at the hash index, distinguishing the existing fixed-array collision example; added Q5(d) citation |
| 028 | Gray code → one-bit-change order; preserve label order and K-map method |
| 029 | Literal/product term/gate plan → plain-English input or its NOT / AND term / logic gate diagram |
| 033 | Retained linear probing with plain-English explanation and Q5(d) citation; load factor → fraction of table in use |
| 034 | Simplified specialist password-storage warning without removing security warning |
| 016–017, 019–022, 024–027, 030–032, 035 | No changes from targeted screening |

No exact OCR assessment evidence established for Gray code, literal, product term or load factor in this limited search; not a claim they never appeared. All six changed files re-fetched and verified. Script, style, SVG, pre and code blocks unchanged; no CSS/JS files edited. Bucket terminology remains in examples, diagrams and variable names; further scope/evidence check needed if changing that label consistently. Browser checks outstanding. Screening checkpoint 035; next 036–055 (036–037 JS-driven presentations remain deferred under no-JS-change rule).

## 2026-12-11 — Explicit rationale and scope review through 055
Confirmed user rule: only additional examination-derived terminology needs an explanation of why it is introduced and a precise question/mark-scheme link. Specification terminology is taught normally. A credited method does not automatically become compulsory vocabulary. No restart.
- 003, 023, 033: strengthened existing New Learning notes to state explicitly that the terms are not named in the specification and why they are introduced. Chaining explanation now precedes the label. Visually checked the relevant published OCR mark-scheme pages (June 2025 H446/01 Q3(d)(i), PDF page 18; June 2019 H446/01 Q5(d), PDF page 16, mirrored copy).
- 036–037: deferred; entry points redirect to JS-driven guided presentations. No JavaScript changes authorised.
- 038–055: screened key vocabulary and New Learning. Targeted corrections: 043 dispatch → method choice; 044 association → relationship; 045–046 stack frame → details of each call stored on the stack, stack overflow → stack runs out of space. Limited evidence search did not establish exact usage in a live H446 exam for those labels; OCR trial paper 1 (2018) does mention stack overflow, but is not a live exam. Retained C# syntax and specification concepts. 054 added a single explicit rationale and existing verified June 2019 citation for chaining/linear probing. Other 13 standard lessons unchanged in this pass.
- Eight changed lesson sources re-fetched and verified. No changes to CSS, JavaScript, code examples or lesson structure. In 043/044/046, terminology-only SVG text/accessibility labels were updated, with no geometry changes; rendered fit not tested. No original OCR questions intentionally changed. Browser/deployment checks outstanding.
- Checkpoint: 53/300 directly reviewed or screened through 055 (036–037 deferred); next 056–075. This is a targeted scope screen, not an exhaustive assessment-corpus or full prose audit.

## 2026-12-11 — Scope review 056–075
Screened vocabulary and New Learning in all 20 lessons. Eight edited; 12 unchanged. Additional examination terminology retained with explicit rationale in New Learning: 069 anomaly detection (Autumn 2021 H446/02 Q1(e), 9-mark indicative content); 071 throughput (June 2024 H446/01 Q1(c), 3 marks), latency (Autumn 2021 H446/02 Q6(b), 2 marks). All three official OCR mark-scheme pages visually inspected. Latency definition distinguishes individual-instruction time from pipeline throughput; no claim that pipelining necessarily reduces single-instruction latency. Links only for these additional terms.
- 058/072: invariant → condition that remains true; 072 postcondition → expected final condition; adjusted teacher-authored question wording consistently.
- 061: cache hit/miss → found/not found in cache; stale data → out-of-date data; retained specification caching and preconditions. SVG wording only updated; visual fit outstanding.
- 062: atomic transaction label removed in procedural context; retain all-or-nothing update concept (ACID terminology belongs in its database context).
- 069: correlation → relationship; exact correlation evidence found in OCR sample assessment material, not a live paper in the limited search. Retained anomaly with live paper reference.
- 071: stall → pipeline delay; retain pipelining and assessed terms above.
- 073: sentinel → special/not-found value.
- 075: pruning → skipping impossible branches; scalability → handling larger inputs.
No exact live examination evidence established for replaced labels in limited searches; not proof of absence. Specification indexed text available; full PDF could not be opened for screenshot. Eight changed source files re-fetched and blob SHAs verified. No CSS, JS, preformatted code or inline code blocks changed; SVG text only where needed. Browser/live deployment and visual-fit checks outstanding. Checkpoint 073/300 directly screened through 075, excluding 036–037. Next 076–095.

## 2026-12-11 — Scope review 076–095
Screened vocabulary and New Learning in all 20 lesson sources; ten edited, ten unchanged. Verified OCR specification 2.3.1 from indexed text; PDF open/screenshot unavailable. Visually checked June 2022 H446/02 Q5(c)(i) (PDF p20) uses previous node and distance travelled; June 2024 H446/01 Q1(c) (PDF p9) credits throughput; Autumn 2021 H446/02 Q3(a) (PDF p14) credits pivot, retained as normal quicksort working vocabulary because the algorithm is specified. No additional reference for required algorithm content.
- 076 amortise/preprocessing → spreading one-off cost/preparing data; 077 sentinel → special result; 079/087 invariant → condition that remains true; 087 nullable → allowing a missing value.
- 081 runs → sorted sublists; explain iterative vs recursive merge sort. 083 relaxation/tentative distance/predecessor → distance update/best distance so far/previous node; 084 remove admissible label but retain heuristic condition and use previous node.
- 093 modified Harvard label → combined architecture (retain separate caches/shared memory explanation); 094 cache hit and IPC labels → data found in cache and instructions per cycle.
- 095 data/control hazards → waiting for data/branch delay; retain throughput with explicit rationale and exact June 2024 H446/01 Q1(c) citation. No claim that pipelining speeds up individual instructions.
- Evidence searches limited: no exact live exam evidence established for the replaced specialist labels; not proof of absence. All ten initial edited blobs re-fetched and verified; follow-up wording edits in 081/083/084/094/095 checked by retrieval (084 follow-up SHA comparison initially mismatched; inspect content). No CSS or JavaScript changes. Some text labels and explanatory preformatted prose/comments updated, not executable code. Browser checks, visual-fit and hub title alignment for 081/095 remain outstanding. Checkpoint: 93/300 screened through lesson 095, excluding deferred 036–037. Next: 096–115.

## 2026-12-11 — Scope review 096–115
Screened key vocabulary and New Learning across all 20 lessons; eight modified and 12 unchanged in this pass. OCR H446 v2.7 section 1.2.1 and 1.2.2 checked via indexed specification text (full official specification PDF unavailable for visual inspection). Retained required paging, segmentation, virtual memory, ISR, scheduling algorithms, BIOS, virtual machines, lexical analysis, syntax analysis, code generation and optimisation.
- 099: ISA → instruction set; simplified instruction repertoire and microarchitecture labels.
- 100: SIMT/divergence → parallel operations/different routes through code; defined throughput with existing examination evidence.
- 102: ISA/accelerator/latency → instruction set/specialist hardware/response time; throughput defined with examination rationale.
- 106: spooling → print queue. Older F453 paper credits spooling, but this is not H446 evidence.
- 108: context/polling → CPU state/repeated checking. OCR system software delivery guide mentions polling; no live H446 paper citation established in the limited search.
- 111: BIOS/UEFI → BIOS; hypervisor → virtual machine software. 113 vendor lock-in → dependence on one supplier. 115 lexer/parser → lexical analysis/syntax analysis.
- Additional terminology: throughput in 100 and 102. June 2024 H446/01 Q1(c) mark scheme, PDF page 9 (printed page 8), visually verified; explicitly credited in pipelining context, not GPU-specific assessment. No new unsupported terminology introduced deliberately.
- All eight initial changed sources re-fetched and verified by blob SHA; follow-up label changes in six files re-fetched and verified by content. No CSS/JS changes; teaching diagram labels and example comments only adjusted, not executable code. Residual specialist terminology in 107, 109 and 110 (page fault, frame, preemptive, time quantum, context switch etc.) awaits focused live-paper evidence review; retain existing content until resolved. No exhaustive terminology or browser audit; layout/text-fit and deployment unverified. Checkpoint: 113/300 screened through 115 excluding deferred 036–037; next 116–135.

## 2026-12-11 — Scope review 116–135
Screened vocabulary and New Learning in all 20 lessons; five edited and 15 unchanged. Compared OCR specification sections 1.2.2–1.3.2 (official indexed v2.7 text; specification screenshot unavailable). Direct examination evidence for dynamic linking: June 2017 H446/01 Q10(d)(ii), 9-mark indicative content, official mark scheme https://www.ocr.org.uk/Images/472539-mark-scheme-computing-principles.pdf#page=21 (visually inspected pp18–21). Explicit rationale added in 116 New Learning; required linker/loader/library terms taught normally.
- 118 TDD/refactoring/continuous integration shorthand → tests before code, improving code structure without changing behaviour, combining and testing changes regularly. Retain pair programming as working vocabulary for specified extreme programming.
- 122 acceptance criterion → condition for success.
- 133 digest → hash value; salt → random value before password hashing; removed named Argon2id from worked explanation while keeping suitable password-hashing algorithm requirement. Corrected integrity explanation: matching a trusted hash is evidence of unchanged data, not proof or prevention of tampering. SHA-256 remains a named example, not required recall.
- 135 cardinality/junction table → relationship type/linking table; preserve many-to-many resolution and keys.
- 131–132: digital signature, certificate, session key and hybrid encryption need focused live H446 exam evidence; no reliable exact official question located in this limited search. Leave unchanged pending verification rather than remove entire worked examples or cite practice papers as exams. Other unconfirmed terms may remain. No CSS/JS or executable code changes; some SVG wording only adjusted. All five changed sources re-fetched and verified, including follow-up corrections to 116/118. Browser, deployment and diagram fit unverified. Checkpoint 133/300 screened through 135 excluding deferred 036–037; next 136–155.

## 2026-12-11 — Scope review 136–155
Screened vocabulary and New Learning in all 20 lessons; ten edited and ten unchanged. Checked official H446 v2.7 specification 1.3.2–1.3.4 indexed PDF text; screenshot failed. Retained normalisation dependencies, SQL, ACID, TCP/IP layers, hardware, HTML/CSS/JavaScript and PageRank concepts.
- 144 resolver → DNS server in the lookup example; TTL expiry → cached answer expires.
- 146 CIA triad → security goals; retained confidentiality, integrity and availability concepts. 147 TLS/defence in depth → encryption/layers of protection. 149 scalability → handling more users. 150 semantic element → element with a clear purpose; named UTF-8 removed from explanatory prose, actual HTML encoding syntax unchanged.
- 151 specificity/cascade → selector priority/rule order and priority; preserve selector comparisons and conditions. 152 DOM → page elements; preserve JavaScript API and events. 153 trust boundary → server-side checks.
- 154 inverted index/tokenisation → search index/splitting text into searchable words; retained web crawler/spider with explicit rationale and October 2021 H446/01 Q3(e)(i) (4 marks), official mark scheme PDF p9 https://www.ocr.org.uk/Images/666849-mark-scheme-computer-systems.pdf#page=9.
- 155 outdegree → number of outgoing links; retained damping factor with explicit rationale and direct exam evidence, October 2021 H446/01 Q3(e)(ii) (1 mark), question paper p11 https://www.ocr.org.uk/Images/666846-question-paper-computer-systems.pdf#page=11. Official mark scheme p9 describes probability of not following a link; lesson formula uses d as probability of following, so clarify that 1-d is the complementary probability. June 2024 H446/01 mark scheme PDF p24 also credits damping factor. Question paper cover/date, relevant question and both mark-scheme pages visually checked. Limited searches did not establish exact live H446 evidence for replaced specialist labels; not proof of absence.
- All ten changed files re-fetched and blob SHAs match. CSS, JS, pre and code blocks unchanged; some SVG labels and lesson titles revised. Browser/deployment, text-fit and hub title consistency remain unverified. Residual specialist terminology and previously deferred items require focused checks; no exhaustive exam-corpus audit. Checkpoint 153/300 directly screened through 155 excluding 036–037; next 156–160 before Year 13 (NEA 161–180 outside scope).

## 2026-12-11 — Finish Year 12 screening (156–160); begin Year 13 (181–185)
Screened New Learning and key vocabulary in ten lessons. 156–160 unchanged: preserve named legislation and distinction between the acts specified by OCR and modern legal context; this is a terminology review, not a legal-currentness audit. 161–180 NEA not reviewed. Year 13: 181–183 align with Year 12 recursion wording, replacing stack frame/unwind/stack overflow labels with call details, returning from calls, and stack runs out of space. 184 unchanged. 185 sorted prefix → sorted part of array; in-place/stable → little extra storage/preserving equal-item order. No new extra-spec examination terms introduced. OCR specification v2.7 sections 1.5.1, 2.2.1 and 2.3.1 checked in extracted official PDF text; screenshot inaccessible. Limited official examination searches did not establish live question/mark scheme evidence for the additional recursion/sort labels; 2018 trial-paper candidate answer and 2022 examiner report were located but are not live question/mark scheme evidence under the agreed rule. Four changed lessons and follow-up corrections re-fetched and verified. CSS, JavaScript and code blocks unchanged; some SVG labels amended only. Browser/render checks outstanding. Checkpoint 163/300 directly screened: Y12 158/160 (036–037 deferred), Y13 5/140. Next 186–205.

## 2026-12-11 — Year 13 scope review 186–205
All 20 lessons screened via New Learning and key vocabulary; six edited, 14 unchanged. Official H446 specification v2.7 sections 1.4.1–1.4.3, 2.2.1 and 2.3.1 checked in extracted text; specification screenshot inaccessible. Direct live mark-scheme evidence visually checked: June 2023 H446/01 Q2(c)(iii), 1 mark, PDF p19 (printed 18), https://www.ocr.org.uk/Images/703953-mark-scheme-computer-systems.pdf#page=19, accepts immutable or cannot be changed at runtime; June 2019 H446/01 Q5(d), 4 marks, PDF p16 https://cdn.savemyexams.com/uploads/2024/04/h446-01-june-2019-ms-ocr-a-level-computer-science.pdf#page=16, credits linear probing as one possible collision-handling method. Explicit plain-English-first rationale added in 196 and 201; not compulsory exact word recall. New immutable evidence should be applied to earlier tuple teaching if needed in a focused follow-up.
- 186 sorted runs → sorted sublists, including remaining diagram labels. 192 side effect → change outside the method; 2022 examiner report uses side effect, but live mark-scheme evidence not established in this limited search.
- 200 sparse graph → graph with few edges, preserving graph representation and efficiency concepts. 201 bucket/home index → location/starting index. 203 Gray code → one-bit-change order (OCR delivery guide mentions Gray code; no verified live question/mark scheme usage located in this search), product terms → AND terms.
- 195 rounding/truncation labels retained pending focused evidence/accuracy review; other unconfirmed terms may remain. No CSS/JS/executable code or original OCR question changes. SVG labels updated where needed; browser rendering and text fit not verified. All six edited sources and 186 follow-up verified by re-fetch. Checkpoint 183/300 screened: Year 12 158/160 (036–037 deferred), Year 13 25/140. Next 206–225.

## 2026-12-11 — Revised evidence rule: official OCR H446 delivery guides
User approved extending permitted evidence to explicit relevant terminology in official H446 delivery guides, alongside the specification and live examination papers/mark schemes. Specification terms taught normally. Additional terms: plain English first, name term, explain relevance and cite exact source/page; do not imply guide terminology is compulsory recall. External links listed by a guide are not themselves evidence of OCR wording.
- Restored Gray code in 028 and 203 with OCR H446 Boolean Algebra delivery guide (2017), pp.14–15, https://www.ocr.org.uk/Images/231760-boolean-algebra-delivery-guide.pdf#page=14. Restored polling in 108 with OCR H446 System Software delivery guide (2015), p.7, https://www.ocr.org.uk/Images/248488-system-software-delivery-guide.pdf#page=7. Both source pages visually inspected. Three edited files re-fetched and verified; protected CSS/JS/code blocks unchanged. Browser/deployment not checked.
- Targeted checks: no quantum or hypervisor match in System Software guide; no refactor match in Software Development guide (https://www.ocr.org.uk/Images/231756-software-development-delivery-guide.pdf); no tokenisation match in Web Technologies guide (https://www.ocr.org.uk/Images/231759-web-technologies-delivery-guide.pdf). Keep current plain-English wording for now. Stack frame/stack overflow: no qualifying delivery-guide or live exam source found in limited searches; trial paper example excluded under agreed rule. Not proof of absence. No blanket restoration. Wider retrospective review of other removed terminology remains outstanding; next new lesson range 206–225. Progress unchanged at 183/300 screened.

## 2026-12-11 — Year 13 scope screening 206–225
Screened New Learning and key vocabulary in 20 lessons. Eight edited and re-fetched with matching blob SHAs (206, 210, 219–222, 224–225); 12 unchanged. Applied revised evidence rule (specification, live H446 examination materials, official H446 delivery guides). 206/219 priority queue explained as a queue organised by priority/distance; 210 off-by-one error explained as loop running once too often or too few times; 220 frontier/open set → nodes waiting to be checked; 221 admissible/suboptimal/consistency labels simplified in teaching prose while retaining overestimate and route-cost reasoning; 222 predecessor → previous node; 224 successor → next value in sorted order; 225 getter → get method. No new cited terms added in this batch. No CSS/JS/pre/code changes; SVG labels may have changed. Residual specialist terms in protected examples (e.g. 221) and SVG wording still need review; no exhaustive corpus search, no browser validation. User asked about time quantum and stack frame: both valid CS terms; further searches surfaced third-party teaching materials, not verified official H446 evidence. Do not infer that OCR never uses them; do not change either term further solely on this result. Checkpoint: 203/300 screened (Year 12 158/160, Year 13 45/140). Next 226–245.

## 2026-12-11 — Year 13 scope screening 226–245
Screened New Learning and key vocabulary in all 20 lessons. Ten modified (228, 233, 235–239, 243–245), ten unchanged. All ten changed files re-fetched with matching returned blob SHAs. Protected script/style/pre/code blocks unchanged; diagram labels may have changed. No browser or deployment check.
- 228 getter → get method, consistent with 225. 233 simplified XP wording for tests before code, improving code structure, and combining/testing changes regularly. 235/237 regression → faults introduced by changes/retesting after changes. 236 postcondition/invariant → expected final condition/condition that remains true. 239 cache hit/miss, prefetching and stale/invalidate language simplified while retaining caching and anticipatory loading concepts. 243 unwind wording simplified. 245 correlation → relationship (OCR sample assessment material Q4 credits correlation, but no live-paper/delivery-guide evidence established in limited search; leave sample-material status explicit).
- Additional terms with verified evidence retained and explicitly explained: 233 and 237 unit testing, OCR H446 Software Development delivery guide p6 https://www.ocr.org.uk/Images/231756-software-development-delivery-guide.pdf#page=6; 238 layers of abstraction, Thinking Abstractly delivery guide p6 https://www.ocr.org.uk/Images/231761-thinking-abstractly-delivery-guide.pdf#page=6; 244 bottleneck, Thinking Ahead delivery guide p7 https://www.ocr.org.uk/Images/231762-thinking-ahead-.pdf#page=7; 244 throughput, June 2024 H446/01 Q1(c) mark scheme PDF p9 https://www.ocr.org.uk/Images/726741-mark-scheme-computer-systems.pdf#page=9 (pipelining context). All four pages visually verified this turn. Delivery-guide evidence supports teaching but is not mandatory exact recall. Specification PDF could not be opened; official delivery-guide curriculum sections checked. Additional testing categories in 237, abstraction categories in 238 and functional paradigm in 229 left unchanged pending focused evidence checks; no exhaustive corpus claim. Full OCR teaching materials are now behind Teach Cambridge; public guides are examples, so lack of evidence is not proof of absence. Earlier XP lesson 118 can be cross-checked for unit testing in retrospective review. Checkpoint 223/300 (Y12 158/160, Y13 65/140); next 246–265.

## 2026-12-11 — Year 13 scope screening 246–265
Screened New Learning and key vocabulary in all 20 lessons; seven modified (246–248, 253–254, 264–265), 13 unchanged. All seven changed sources re-fetched and blob SHAs matched. Protected CSS/JS/pre/code blocks unchanged. 246 nearest neighbour → closest unvisited stop; 247/253 pipeline stall → pipeline delay; 248 heatmap/outlier → colour-coded table/unusually different value; 254 modified Harvard label removed, hybrid architecture → combined architecture, preserve separate instruction/data caches example; 264–265 spooling → print queue, preserve resource-management concept. Limited searches did not establish qualifying H446 evidence for these removed labels; no claim of absence from full corpus. ADC, actuator, effective address and other unconfirmed terms not altered in this pass. Official specification indexed section 2.2.2 consulted; system software guide curriculum page visually checked.
- 247 and 253 retain throughput, 247 retains latency, with new verified direct evidence June 2025 H446/01 Q2(a)(ii), 2 marks, PDF p12 (printed 11) https://www.ocr.org.uk/Images/752415-mark-scheme-computer-systems.pdf#page=12. Also visually confirmed Autumn 2021 H446/02 Q6(b) p18. Distinguish reduced waiting/idle time from latency of an individual instruction; pipelining does not necessarily reduce individual instruction completion time. 254 retains bottleneck with verified OCR Thinking Ahead delivery guide p7 https://www.ocr.org.uk/Images/231762-thinking-ahead-.pdf#page=7 (general system/caching context, not explicitly Von Neumann architecture). Actual source pages inspected visually. No new exam-specific labels beyond these. Browser deployment, diagram text fit, protected examples and wider retrospective checks outstanding. Checkpoint 243/300 (Year 12 158/160, Year 13 85/140); next 266–285.

## 2026-12-11 — Year 13 scope screening 266–285
Screened New Learning and key vocabulary in all 20 lessons; seven modified (267, 268, 270, 274, 276, 278, 283), 13 unchanged. Re-fetched all seven and confirmed blob SHAs. No changes to protected script/style/pre/code blocks or central styles/scripts. Browser/rendering and deployment not verified.
- 267 polling retained with OCR H446 System Software delivery guide p7, https://www.ocr.org.uk/Images/248488-system-software-delivery-guide.pdf#page=7; context explained as saved program state.
- 268 pre-emptive scheduling retained with same guide p8 https://www.ocr.org.uk/Images/248488-system-software-delivery-guide.pdf#page=8, which explicitly calls SRT pre-emptive. Guide describes RR as fixed time per process. Replace quantum with fixed time allocation, context-switch overhead with time spent switching processes, starvation with processes waiting indefinitely. Review earlier scheduling lessons for the same evidence in retrospective pass.
- 270 UEFI/hypervisor → BIOS/virtual machine software, consistent with 111. 274 dynamic linking retained with June 2017 H446/01 Q10(d)(ii), indicative content p21 https://www.ocr.org.uk/Images/472539-mark-scheme-computing-principles.pdf#page=21. Guide pages 7–8 and mark scheme pp20–21 visually inspected. Note: same mark scheme also uses abstract syntax tree and symbol table; earlier compiler lessons can be checked for consistent explanations.
- 276/278 cardinality/junction table → relationship type/linking table (including school-authored answers); 283 TLS → encrypted HTTPS connection in teaching explanation. Limited searches did not establish qualifying evidence for these simplified labels; not proof of absence. 266 page/frame/page fault and security terminology in 285 left unchanged pending focused evidence review. Screening is not exhaustive source verification or a reading-age measurement. Checkpoint 263/300 (Year 12 158/160, Year 13 105/140), next 286–305.

## 2026-12-11 — Year 13 scope screening 286–305
Screened New Learning and key vocabulary in all 20 lessons. Eight modified (288, 289, 292, 294, 298–300, 302), 12 unchanged. All eight changes re-fetched and content checked; protected script/style/pre/code blocks unchanged. 288 TLS → encrypted connection and hybrid protocol explained in plain English. 289 digest/salt/KDF → hash value/random value/password-hashing algorithm; retain slow purpose-built password hashing. 292 DOM → page elements, preserving actual JavaScript code. 294 inverted index/out-degree → search index/number of outgoing links. 298 pruning → skipping impossible choices. 299 correlation/outlier → relationship/unusually different value. 300 stall → pipeline delay. 302 invariant → condition that remains true. Limited external searches for salt and pruning found third-party resources, not qualifying OCR evidence; no exhaustive examination corpus search. Other labels retained where evidence remains uncertain. 294 web crawler/spider and damping factor rationale added, with actual October 2021 H446/01 Q3(e)(i–ii) mark scheme PDF p9 and question paper p11 visually rechecked: https://www.ocr.org.uk/Images/666849-mark-scheme-computer-systems.pdf#page=9 and https://www.ocr.org.uk/Images/666846-question-paper-computer-systems.pdf#page=11. Explain probability convention explicitly. 300 throughput rationale added with June 2025 H446/01 Q2(a)(ii) mark scheme PDF p12 visually verified: https://www.ocr.org.uk/Images/752415-mark-scheme-computer-systems.pdf#page=12. Browser/deployment and diagram fit checks outstanding; no measured reading age or legal currency audit. Checkpoint 283/300 screened (Year 12 158/160, Year 13 125/140); next 306–320, then deferred 036–037 and retrospective checks.

## 2026-12-11 — Final Year 13 scope screening 306–320
Screened New Learning and key vocabulary in all 15 lessons; four modified (310, 311, 315, 317), 11 unchanged. 310 unwinding → returning from calls; 311 and 317 invariant → condition that remains true, with the algorithm's required condition preserved; 311 processed prefix → values seen so far; 315 TLS/digest → encryption/hash value. Retain run as a defined group of equal consecutive values (needed for the task and related to named run-length encoding). Targeted web searches did not find qualifying official H446 evidence for invariant/unwinding; no proof of absence. No new additional-term references introduced. All four changes re-fetched and verified; protected script/style/pre/code blocks unchanged. Browser checks, diagram fit, full retrospective source checks and measured reading age remain outstanding. Checkpoint 298/300 screened: Year 13 140/140, Year 12 158/160 (036–037 deferred mind-map pages). NEA 161–180 excluded. Next: inspect the actual content of 036–037 and targeted retrospective consistency checks, not a new whole-site audit.


## 2026-12-11 — Do Now refresh: batch 1
Scope: Do Now only. Preserve question concepts, difficulty and existing layout; update question and model answer together where appropriate. Source lesson references are provisional unless confirmed. No curriculum architecture, SoL, revision guide, assessment, CSS or JavaScript changes.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 099 | Q1 | What is instruction set? / Instruction Set Architecture—programmer-visible instruction operations. | What is an instruction set? / The set of instructions a processor can execute. | 098 (provisional) | Committed and re-fetched |
| 110 | Q1 | Which scheduler preempts a running task when a shorter one arrives? | Which scheduling algorithm pauses a running process when a new process needs less CPU time than the running process has left? | 109 | Committed and re-fetched |
| 111 | Q1 | In round robin, what happens when a running process's quantum expires but it is unfinished? | In round robin, what happens if a process has not finished when its allocated time runs out? | 110 | Committed and re-fetched |
| 133 | Q1 | How does hybrid encryption usually protect bulk web traffic? / Use asymmetric establishment/authentication then symmetric traffic keys. | How can asymmetric and symmetric encryption work together to protect web traffic? / Use asymmetric encryption techniques to establish a shared key securely, then use symmetric encryption to protect the data. | 132 | Committed and re-fetched |
| 154 | Q1 answer | Client checks are bypassable. | Checks in the browser can be bypassed. | 153 | Committed and re-fetched |
| 181 | Q1 answer | current invocation | current function call | Year 12 functions (exact source pending) | Committed and re-fetched |
| 268 | Q3 answer | Saving and restoring execution context when changing process. | The CPU saves the state of one process and restores the state of the next. | 267 (provisional) | Committed and re-fetched |

Seven targeted fixes verified on GitHub. Not a complete Do Now screening. Browser rendering and measured reading age outstanding. Next: systematic screening from 001; exclude NEA and handle 036–037 guided mind maps separately.


## 2026-12-11 — Do Now systematic review 001–020
Reviewed question and answer wording in lessons 001–020. Eleven lessons modified (001, 002, 004, 005, 007, 008, 009, 012, 015, 017, 020); nine unchanged (003, 006, 010, 011, 013, 014, 016, 018, 019). All modified files re-fetched and verified against the submitted content. Each change was limited to text within the Do Now section and checked for identical HTML tags; no changes to other phases, code, CSS/JS, question order, numerical values or layout structure. Source references are best-fit provisional mappings, not a dependency audit. Reading age 12 is an editorial target, not a measured score; browser rendering remains unverified.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 001 | Q1 answer | A temperature may contain a fractional part. | A temperature may include a fraction. | 001 (introductory recall) | Verified |
| 001 | Q2 answer | The value is an identifier rather than a number for calculation. | The value identifies a student. It is not used in calculations. | 001 | Verified |
| 002 | Q2 | A room identifier is | A room ID is | 001 | Verified |
| 002 | Q2 answer | the identifier must retain its leading zeros. | the room ID must keep its leading zeros. | 001 | Verified |
| 004 | Q1 answer | a number with a fractional part. | a number that may include a fraction. | 001 | Verified |
| 004 | Q4 answer | exceeds the byte’s maximum 255. | is greater than the byte’s maximum of 255. | 003 | Verified |
| 005 | Q4 answer | clears the upper nibble and preserves the lower nibble | sets the left four bits to 0 and keeps the right four bits | 003 | Verified |
| 007 | Q1 answer | Because corresponding mantissa bit positions must represent the same scaled place values. | Because matching bit positions in the mantissas must have the same place values. | 006 | Verified |
| 007 | Q1 explanation | Aligning the exponents puts both operands on the same scale before the mantissas are added. | Matching the exponents makes this possible before adding the mantissas. | 006 | Verified |
| 008 | Q1 answer | it is an identifier, not a quantity for arithmetic. | it identifies a phone number and is not used in calculations. | 001 | Verified |
| 008 | Q3 answer | The low four bits are preserved; the high four are cleared. | The right four bits stay the same; the left four are set to 0. | 003 | Verified |
| 009 | Q1 | for a multilingual application? | for an application that uses several languages? | 008 | Verified |
| 009 | Q1 answer | Unicode supports a much larger repertoire of characters from many writing systems. Standard ASCII has 128 codes and is centred on a limited character set. Unicode provides code points for many languages and symbols. | Unicode supports many more characters from different languages. Standard ASCII has only 128 codes. Unicode assigns codes to characters from many languages, including symbols. | 008 | Verified |
| 012 | Q2 | always executes its body at least once? | always runs the code inside it at least once? | 010 | Verified |
| 012 | Q2 answer | Its condition is checked after the body has run. | Its condition is checked after the code inside the loop has run. | 010 | Verified |
| 012 | Q3 answer | compares two values for equality | checks whether two values are equal | 009 (provisional) | Verified |
| 015 | Q3 answer | Traverse every row and column. | Visit every row and column. | 014 | Verified |
| 017 | Q4 answer | An array has one declared element type, so every element must be compatible with that type. | An array has a set data type, so each element must match that type. | 013–016 | Verified |
| 020 | Q3 answer | The location or index of the first node in the logical sequence. | The location or index of the first node in the linked list. | 019 | Verified |
| 020 | Q4 answer | then -1 ends the traversal. | then -1 marks the end of the list. | 019 | Verified |

Systematic checkpoint: 20/300 lesson numbers screened (plus seven earlier targeted corrections outside this range). Next: 021–040, treating 036–037 guided mind maps separately. No wider resource or architecture changes.


## 2026-12-11 — Do Now systematic review 021–040
Reviewed 18 standard Do Now pages and inspected the entry files for guided mind-map lessons 036–037, which have no standard Do Now section in those files and were not edited. Eight lessons modified (023, 025, 028, 030, 032, 033, 034, 038); ten standard lessons unchanged (021, 022, 024, 026, 027, 029, 031, 035, 039, 040). Every edited file re-fetched and verified against submitted content; identical HTML tags within Do Now, and all content outside Do Now preserved. Linear probing retained on established June 2019 H446/01 Q5(d) evidence. Essential technical vocabulary, numerical values, question order and academic challenge retained. Source mappings below are best-fit, provisional unless explicitly labelled in the lesson. Reading age 12 is an editorial target, not a measured score; browser rendering not checked.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 023 | Q4 | what bucket does key 17 map to | which hash table location does key 17 map to | 023 | Verified |
| 025 | Q2 answer | Linear search checks sequentially; binary search repeatedly halves the remaining sorted range. | Linear search checks each item in order. Binary search repeatedly halves the remaining sorted range. | 025 | Verified |
| 028 | Q2 answer | NOT of an OR becomes AND of the individually negated inputs. | Apply NOT to each input and change OR to AND. | 027 | Verified |
| 030 | Q2 answer | pad the magnitude to seven bits: | add leading zeros to make the magnitude seven bits: | 002 | Verified |
| 032 | Q4 answer | Prefixing the magnitude gives sign-and-magnitude | Adding a sign bit before the magnitude gives sign-and-magnitude | 002 | Verified |
| 033 | Q4 | A five-bucket hash table | A hash table with five locations | 023 | Verified |
| 033 | Q4 answer | so probes to 3. | so the next location, 3, is checked and used. | 023 | Verified |
| 034 | Q1 | In a seven-bucket hash table, a collision occurs at bucket 6. Which bucket is checked next by linear probing, and why? | In a hash table with seven locations, a collision occurs at location 6. Which location is checked next by linear probing, and why? | 033 | Verified |
| 034 | Q1 answer | Bucket 0: | Location 0: | 033 | Verified |
| 034 | Q1 answer | so probing wraps around. | so the search returns to the start of the table. | 033 | Verified |
| 038 | Q1 answer | A local variable is accessible within its declaring subroutine or block. | A local variable can be accessed within the subroutine or block where it is declared. | 037 | Verified |

Checkpoint: 40/300 lesson numbers visited, 38 standard Do Now sections screened, two guided mind-map entry pages set aside. 19 standard lessons modified across 001–040; seven additional targeted fixes outside that range. Next: 041–060. No CSS, JavaScript, curriculum architecture or other curriculum-resource changes.


## 2026-12-11 — Do Now systematic review 041–060
Reviewed all 20 standard Do Now sections. Twelve lessons modified (041, 044, 047, 048, 051, 052, 054, 055, 057, 058, 059, 060); eight unchanged (042, 043, 045, 046, 049, 050, 053, 056). All modified files re-fetched and verified against submitted content. Identical HTML tags within Do Now and content outside Do Now unchanged. No code, CSS, JS, question order or numeric changes. Source mappings below are provisional unless explicit in the question label. Reading age 12 remains an editorial target, not measured; browser rendering unverified. Existing phase headings preserved, including legacy heading VIRTUAL DISPATCH in 044 (outside the agreed question/answer text-only edit scope).

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 041 | Q4 answer | Each separately instantiated Book stores independent attribute values. | Each Book object stores its own attribute values. | 038–040 | Verified |
| 044 | Q1 | Which implementation runs when | Which version of the method runs when | 043 | Verified |
| 044 | Q2 answer | negate both inputs and change OR to AND. | apply NOT to both inputs and change OR to AND. | 027 | Verified |
| 044 | Q4 answer | Virtual dispatch uses the actual type of each array element. | The version of the method that runs depends on the type of each object. | 043 | Verified |
| 047 | Q2 answer | A member exposing data through get/set accessors. | A property lets code read or change data using get and set. | 038–041 (provisional) | Verified |
| 048 | Q3 | What is aliasing between references? | What happens when two references point to the same object? | 047 (provisional) | Verified |
| 048 | Q3 answer | Two references identify the same object. | Both references give access to the same object. | 047 (provisional) | Verified |
| 051 | Q3 answer | Value identifying an object instance. | A value that identifies an object. | 038–041 (provisional) | Verified |
| 051 | Q4 answer | Saving the existing successor first preserves access to node9. | Saving the link to the next node first keeps node9 accessible. | 019 | Verified |
| 052 | Q3 | What is an invariant of a BST? | What rule must always hold in a BST? | 022 | Verified |
| 052 | Q3 answer | Left subtree keys less and right keys greater under chosen policy. | Smaller keys are in the left subtree and larger keys are in the right subtree when duplicate keys are not allowed. | 022 | Verified |
| 054 | Q4 answer | and 23 probes to 4. | and 23 is placed at the next free location, 4. | 023, 033 | Verified |
| 055 | Q1 answer | Two different keys map to the same bucket. | Two different keys map to the same hash table location. | 023 | Verified |
| 055 | Q2 answer | When a reference to the insertion node is already known. | When the location of the node needed for insertion is already known. | 019, 051 | Verified |
| 057 | Q3 answer | Names/labels can repeat; ID enables unambiguous lookup. | Names or labels can repeat. A unique ID identifies one record. | 018 | Verified |
| 058 | Q3 answer | Different keys map to the same hash bucket. | Different keys map to the same hash table location. | 023 | Verified |
| 059 | Q1 answer | Information needed for the model/use case. | Information needed for the task. | 018 | Verified |
| 059 | Q2 answer | To identify instances unambiguously. | To identify each record uniquely. | 018, 057 | Verified |
| 059 | Q3 | What is a precondition? | What must be true before a calculation can run correctly? | Exact source pending | Verified |
| 059 | Q3 answer | Assumption that must hold for a calculation to be valid. | Any required condition must be met before the calculation starts. | Exact source pending | Verified |
| 060 | Q3 answer | An input at/around an important threshold. | An input at or near the limit of an allowed range. | 034 | Verified |

Checkpoint: 60/300 lesson numbers visited; 58 standard Do Now sections screened; 036–037 guided mind maps set aside. 31 standard lessons modified in 001–060, plus seven earlier targeted fixes outside the range. Next 061–080. No other curriculum resources or architecture changed.


## 2026-12-11 — Do Now systematic review 061–080
All 20 standard Do Now sections screened. Thirteen lessons modified (061, 062, 063, 065, 066, 068, 069, 070, 071, 074, 075, 078, 080); seven unchanged (064, 067, 072, 073, 076, 077, 079). All modified files re-fetched and verified against submitted content. Identical HTML tags and content outside Do Now preserved. Source mappings provisional unless verified; unresolved mappings marked pending. Reading age 12 remains an editorial target, not measured; browser rendering unverified. No other phases, CSS/JS, curriculum resources or architecture changed.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 061 | Q2 answer | Invalid values can violate preconditions. | Invalid values can break the rules needed for processing. | 034, 060 (provisional) | Verified |
| 062 | Q1 | What is a precondition? | What must be true before an operation starts? | 061 (provisional) | Verified |
| 062 | Q1 answer | Rule that must hold before an operation. | Any condition needed for the operation to work correctly. | 061 (provisional) | Verified |
| 062 | Q3 answer | A stage requiring another stage's completed result. | A stage that needs the result of another stage. | Exact source pending | Verified |
| 063 | Q2 | What is a decision boundary? | What is the value at which a condition changes from true to false or false to true? | 060 (provisional) | Verified |
| 063 | Q2 answer | A value at which condition outcome changes. | The value where the result of the condition changes. | 060 (provisional) | Verified |
| 063 | Q3 answer | Earlier branch can prevent later branch ever being checked. | If an earlier condition is true, later conditions are not checked. | 009 (provisional) | Verified |
| 065 | Q1 | What is a precondition? | What must be true before an algorithm starts? | 061–062 (provisional) | Verified |
| 065 | Q1 answer | Condition required for an algorithm to work correctly. | Any condition needed for the algorithm to work correctly. | 061–062 (provisional) | Verified |
| 065 | Q2 answer | Selecting relevant details and omitting irrelevant ones. | Keeping relevant details and removing irrelevant ones. | 060 (provisional) | Verified |
| 066 | Q1 answer | Explicit inputs, constraints and a testable outcome. | Clear inputs, limits and a result that can be tested. | 065 (provisional) | Verified |
| 066 | Q2 answer | A representation keeping relevant detail and omitting irrelevant detail. | A representation that keeps relevant details and removes irrelevant details. | 060 (provisional) | Verified |
| 068 | Q2 answer | A state unable to reach any valid solution. | A point in the search from which no valid solution can be reached. | Exact source pending | Verified |
| 068 | Q3 answer | To stop further calls at a terminal state. | To stop further calls when the stopping condition is met. | 045 | Verified |
| 069 | Q2 | What is an outlier? | What is an unusually different value in a set of data? | Exact source pending | Verified |
| 069 | Q2 answer | Value unusually different from others. | A value that is much higher or lower than most other values. | Exact source pending | Verified |
| 069 | Q3 answer | Displays association between two numerical variables. | Shows the relationship between two numerical variables. | Exact source pending | Verified |
| 070 | Q1 | What is correlation? | What does a relationship between two variables show? | 069 (provisional) | Verified |
| 070 | Q1 answer | Statistical association, not proof of causation. | The variables may change together, but this does not prove that one causes the other. | 069 (provisional) | Verified |
| 070 | Q3 | What is an optimisation objective? | What is the aim of optimisation? | Exact source pending | Verified |
| 070 | Q3 answer | A quantity to minimise/maximise. | To make a chosen value as small or as large as possible. | Exact source pending | Verified |
| 071 | Q1 answer | Estimate guiding choices, not necessarily guaranteeing optimum. | An estimate that guides choices but does not guarantee the best result. | 070 (provisional) | Verified |
| 071 | Q3 answer | Completed items per unit time. | The number of items completed in a given time. | 064 (provisional) | Verified |
| 074 | Q3 | What is an invariant? | What must remain true throughout a loop? | 071–072 (provisional) | Verified |
| 074 | Q3 answer | Property maintained through a loop. | A condition that stays true throughout the loop. | 071–072 (provisional) | Verified |
| 074 | Q2 answer | Record of intermediate variables/states. | A record of how variable values change as an algorithm runs. | 073 (provisional) | Verified |
| 075 | Q3 | Which algorithm naturally explores include/exclude branches? | Which algorithm can explore choices by including or excluding items? | 068 (provisional) | Verified |
| 075 | Q3 answer | Subset backtracking or exhaustive enumeration. | Backtracking or checking every possible combination. | 068 (provisional) | Verified |
| 078 | Q1 | Binary search precondition? | What must be true of the data before binary search starts? | 025, 076 | Verified |
| 078 | Q2 answer | First possible candidate index. | The first index still in the search range. | 025 (provisional) | Verified |
| 080 | Q3 | What does sorted prefix mean? | What is the sorted part at the start of an array? | Exact source pending | Verified |
| 080 | Q3 answer | Initial already-ordered portion. | The items at the start of the array that are already in order. | Exact source pending | Verified |

Checkpoint: 80/300 lesson numbers visited; 78 standard Do Now sections screened, two guided mind maps set aside. 44 standard lessons modified in 001–080 plus seven earlier targeted fixes outside this range. Next: 081–100.


## 2026-12-11 — Do Now systematic review 081–100
All 20 standard Do Now sections screened. Eleven lessons modified (081, 082, 084, 086, 088, 092, 093, 094, 095, 098, 100); nine unchanged in this batch (083, 085, 087, 089, 090, 091, 096, 097, 099), with 099 already corrected in the initial targeted batch. All modified files re-fetched and verified against submitted content; identical HTML tags and content outside Do Now preserved. Apply the refined user rule: terminology and reading age plus standalone question sense and curriculum relevance; preserve retrieval concepts. In 094 clarified a circular question/answer so it tests the benefit of a cache hit in plain English. Retain throughput based on established OCR evidence. Source mappings provisional unless confirmed; reading age 12 remains an editorial target, not measured. Browser rendering not checked. User flagged a data-mining true/false question about correlation and causation: targeted retrospective review of the 44 previously modified systematic lessons and locating that exact question remain outstanding; do not restart the audit or change other phases without agreement.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 081 | Q1 answer | Contiguous segment already in ascending order. | A group of neighbouring items already in ascending order. | 080 (provisional) | Verified |
| 081 | Q2 answer | Inserts each next key into its sorted prefix. | Inserts each item into the correct position in the sorted part of the array. | 080 (provisional) | Verified |
| 081 | Q3 answer | Work scaling with n times log n. | The amount of work grows in proportion to n × log n. | 074–075 (provisional) | Verified |
| 082 | Q1 answer | Merge two individually sorted runs. | Merge two sorted sublists into one sorted list. | 081 | Verified |
| 084 | Q1 | What is Dijkstra's best distance so far? | What does the best distance recorded for a node in Dijkstra's algorithm represent? | 083 | Verified |
| 084 | Q1 answer | Known best route cost from source. | The lowest route cost found so far from the starting node. | 083 | Verified |
| 086 | Q1 | What is a loop invariant? | What must remain true throughout a loop? | 072 (provisional) | Verified |
| 086 | Q1 answer | Property maintained after each iteration. | A condition that remains true before and after each iteration. | 072 (provisional) | Verified |
| 086 | Q2 answer | A test at or next to a threshold. | A test at or next to the limit of an allowed range. | 034 (provisional) | Verified |
| 088 | Q1 | What is a precondition for binary search? | What must be true of the data before binary search starts? | 025, 078 | Verified |
| 092 | Q1 | What did PC advance to after sequential instruction at20? | If the PC holds address 20, what will it hold after advancing to the next consecutive instruction? | 091 | Verified |
| 092 | Q3 | Which unit emits control signals? | Which unit sends control signals? | 089–091 (provisional) | Verified |
| 093 | Q3 | Define contention. | What happens when two operations need the same limited resource at the same time? | 092 (provisional) | Verified |
| 093 | Q3 answer | Two operations compete for same limited resource. | The operations compete for access to the resource. | 092 (provisional) | Verified |
| 094 | Q1 | What happens when data is found in the cache? | What is the benefit of finding the requested data in the cache? | 093 (provisional) | Verified |
| 094 | Q1 answer | Requested item found in cache. | The CPU can read the data from the cache without fetching it from RAM. | 093 (provisional) | Verified |
| 094 | Q2 answer | A unit of processor clock timing. | One tick of the processor clock. | 093 (provisional) | Verified |
| 094 | Q3 answer | An independent CPU execution unit. | A processing unit within the CPU that can execute instructions. | 093 (provisional) | Verified |
| 095 | Q1 answer | Rate of completed instructions. | The number of instructions completed in a given time. | 094 | Verified |
| 095 | Q2 answer | Dependency/resource/control issue that interrupts pipeline. | An instruction may need the result of an earlier instruction, or two instructions may need the same hardware. A branch can also delay the pipeline. | 094 | Verified |
| 098 | Q3 answer | Instruction throughput through overlapped stages. | Instruction throughput, by processing stages of different instructions at the same time. | 094 | Verified |
| 100 | Q2 answer | Actually running independent work at same time. | Carrying out multiple tasks at the same time. | 099 (provisional) | Verified |

Checkpoint: 100/300 lesson numbers visited; 98 standard Do Now sections screened, two guided mind maps set aside. 55 lessons modified during the systematic passes; seven initial targeted fixes also verified, including lesson 099 within this range. Next: 101–120. No other curriculum resources, CSS/JS or architecture changed.


## 2026-12-11 — Do Now systematic review 101–120
All 20 standard Do Now sections screened. Thirteen lessons modified (101, 102, 103, 104, 106, 107, 111, 114, 115, 117, 118, 119, 120); seven unchanged in this pass (105, 108, 109, 110, 112, 113, 116). Every changed file re-fetched and verified against submitted content, with identical HTML tags and content outside Do Now preserved. 104 and 114 received follow-up wording refinements. Apply the refined clarity and curriculum relevance rule. Big O question quoted by the user at local lesson 081 was absent from GitHub main on re-check; local/main version mismatch possible and exact question not edited. Preferred Big O wording: use time complexity, input size and number of operations rather than dominant work or quadratic growth where not needed. No local browser access or reading-age measurement. Source mappings provisional where not explicitly confirmed. No other phases, CSS/JS, curriculum resources or architecture changed.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 101 | Q1 answer | A CPU processing unit able to run a hardware thread or more, depending on design. | A processing unit within the CPU that can execute instructions. | 100 (provisional) | Verified |
| 101 | Q2 answer | Several tasks progress over overlapping time. | Several tasks make progress during the same period of time. | 100 (provisional) | Verified |
| 102 | Q1 answer | A reduced/regular instruction-set design approach. | A processor design that uses a reduced set of simple instructions. | 099 | Verified |
| 102 | Q2 answer | Large quantities of similar parallel operations. | Performing many similar operations at the same time. | 100 | Verified |
| 102 | Q3 answer | Yes. instruction set and core count are independent characteristics. | Yes. The instruction set does not determine the number of cores. | 099–101 | Verified |
| 103 | Q1 answer | Captures user/environment data. | Collects data from a user or the environment. | Exact source pending | Verified |
| 103 | Q2 answer | Communicates information or causes action. | Presents information or causes an action. | Exact source pending | Verified |
| 104 | Q1 answer | Retains contents without power. | Keeps data when the power is switched off. | 103 (provisional) | Verified |
| 104 | Q2 | What is seek time? | Why can moving to a different track on a magnetic hard disk delay access to data? | 103 (provisional) | Verified |
| 104 | Q2 answer | Time to position/locate data for a storage access. | The read/write head must move to the correct track. This takes time. | 103 (provisional) | Verified |
| 106 | Q1 answer | RAM is local working memory; virtual storage presents remote/pooled file storage. | RAM holds programs and data in use. Virtual storage allows users to access storage without needing to know its physical location. | 105 | Verified |
| 107, 111, 115, 117 | Binary search answer | It discards half the search space using an ordering comparison. | Comparing the target with the middle value allows half the remaining items to be ruled out. | 025, 078 | Verified |
| 114 | Q1 | Does free-of-charge imply that software is open source? | If software is free to use, does that mean it is open source? | 113 | Verified |
| 114 | Q1 answer | No. Price is not the same as licence/source rights. | No. Software that costs nothing is not necessarily open source. The licence determines whether users can access and modify the source code. | 113 | Verified |
| 117 | Q1 answer | Linker resolves modules/symbols; loader maps executable into memory to run. | A linker combines compiled code and resolves references between modules. A loader places the executable program into memory so it can run. | 116 | Verified |
| 118 | Q1 | Which lifecycle uses relatively fixed sequential stages? | Which software development lifecycle follows a set of stages in order? | 117 | Verified |
| 119 | Q1 | What is one distinguishing XP practice? | Name one practice used in extreme programming (XP). | 118 | Verified |
| 119 | Q1 answer | For example TDD, pair programming, CI or frequent refactoring. | For example, writing tests before code, pair programming, regularly combining and testing code, or improving code structure without changing its behaviour. | 118 | Verified |
| 120 | Q1 answer | Identification, assessment and mitigation of risk. | Identifying risks, assessing them and taking steps to reduce them. | 119 | Verified |

Checkpoint: 120/300 lesson numbers visited; 118 standard Do Now sections screened, two guided mind maps set aside. 68 lessons modified during systematic passes; seven initial targeted fixes also verified, three within this range (099, 110, 111). Next 121–140. Targeted retrospective checks remain outstanding.


## 2026-12-11 — Do Now systematic review 121–140
All 20 standard Do Now sections screened. Eleven lessons modified (121, 123, 125, 127, 128, 129, 130, 131, 134, 136, 140); nine unchanged in this pass (122, 124, 126, 132, 133, 135, 137, 138, 139). All modified files re-fetched and verified against submitted content. Identical HTML tags and content outside Do Now preserved. Text-only changes to questions and answers, with retrieval concepts preserved; no CSS/JS, other phases or curriculum resource changes. Source mappings are provisional best-fit references rather than a verified dependency model. Reading age 12 remains an editorial target; formal measurement and local browser verification outstanding.

| Lesson | Question | Original wording | Revised wording | Source lesson | Status |
|---|---|---|---|---|---|
| 121 | Q1 answer | It reveals execution path and when variable values change. | It shows which instructions run and when variable values change. | 120 (provisional) | Verified |
| 121 | Q3 answer | It discards half the search space using an ordering comparison. | Comparing the target with the middle value allows half the remaining items to be ruled out. | 025, 078 | Verified |
| 123 | Q1 | What development approach is most explicitly risk-driven? | Which software development approach focuses on identifying and reducing risks? | 119 (provisional) | Verified |
| 125 | Q1 answer | It passes a computed result to the caller. | It sends the result back to the part of the program that called the function. | 011, 124 (provisional) | Verified |
| 127 | Q1 answer | The instruction points to a location holding the effective address. | The instruction refers to a memory location that holds the address of the data. | 126 | Verified |
| 128 | Q1 answer | When exact reconstruction is necessary, such as executable code. | When the original data must be recovered exactly, such as program code. | 127 | Verified |
| 129 | Q1 answer | Long consecutive runs of identical symbols. | Long sequences of the same symbol repeated in a row. | 128 | Verified |
| 130 | Q1 | What is the main role of a dictionary token in compression? | Why does dictionary compression replace repeated sequences with shorter codes? | 129 | Verified |
| 130 | Q1 answer | A shorter representation for a repeated substring. | Shorter codes reduce the amount of data that needs to be stored. | 129 | Verified |
| 131 | Q1 | What is the principal challenge of symmetric encryption between distant users? | What is the main challenge when two users in different locations use symmetric encryption? | 130 | Verified |
| 131 | Q1 answer | Securely sharing and managing the secret key. | Sharing the secret key securely and keeping it safe. | 130 | Verified |
| 134 | Q1 | What does a cryptographic digest help verify? | How can a hash value help check the integrity of a file? | 133 | Verified |
| 134 | Q1 answer | Integrity, when compared against a trusted expected digest. | Compare the file's hash value with a trusted original hash value. A match provides evidence that the file has not changed. | 133 | Verified |
| 136 | Q1 answer | A junction/associative table. | A linking table containing keys that link the two tables. | 135 | Verified |
| 140 | Q2 answer | Tracking variable state changes as an algorithm runs. | Recording how variable values change as an algorithm runs. | 120 (provisional) | Verified |

Checkpoint: 140/300 lesson numbers visited, 138 standard Do Now sections screened and two guided mind maps set aside. 79 lessons modified in systematic passes; seven initial targeted fixes also verified, four within this range (099, 110, 111, 133). Targeted retrospective checks outstanding. Next: 141–160.


## 2026-12-11 — Do Now systematic review 141–160
All 20 standard Do Now sections screened. Sixteen modified (141, 142, 144–148, 150, 152, 153, 155–160); four unchanged in this pass (143, 149, 151, 154). Each modified file re-fetched and verified against submitted content; identical HTML tags and content outside Do Now preserved. Source lesson mappings are provisional unless explicitly confirmed. No code, CSS/JS or other phases modified. Reading age 12 is an editorial target, not measured. Browser rendering unverified.

| Lesson | Question | Original wording | Revised wording | Source lesson (best fit) | Status |
|---|---|---|---|---|---|
| 141 | Q1 | What does foreign-key referential integrity prevent? | What does referential integrity prevent when using foreign keys? | 135, 140 | Verified |
| 141 | Q1 answer | A child key pointing to a nonexistent parent. | A foreign key referring to a record that does not exist in the linked table. | 135, 140 | Verified |
| 142, 144 | Trace table answer | Tracking variable state changes as an algorithm runs. | Recording how variable values change as an algorithm runs. | 121 | Verified |
| 145 | Q1 answer | Map names such as example.org to relevant resource records including IP addresses. | Find information linked to domain names, such as the IP address for example.org. | 144 | Verified |
| 146 | Q1 answer | Use sequence information to reassemble the byte stream correctly. | Use sequence numbers to put the received data back into the correct order. | 145 | Verified |
| 147 | Q1 answer | A denial-of-service attack, potentially distributed (DDoS). | A denial-of-service (DoS) attack, or a distributed denial-of-service (DDoS) attack if it comes from multiple sources. | 146 | Verified |
| 147, 148, 150 | Foreign key answer | Referencing a candidate key in another relation. | Linking to a candidate key in another table. | 135 | Verified |
| 148 | Q1 answer | A policy of rules, for example addresses, ports or connection state. | A set of rules, for example rules based on IP addresses or ports. | 147 | Verified |
| 152, 153, 155 | Cache question | What does a cache hit mean? | What does it mean if the CPU finds the data it needs in the cache? | 093 | Verified |
| 152, 153, 155 | Cache answer | Required data already present in cache. | The CPU can access the data without fetching it from RAM. | 093 | Verified |
| 153 | Q1 | Which property writes safe plain text in DOM? | Which JavaScript property changes the text of a page element without treating it as HTML? | 152 | Verified |
| 155 | Q1 | What does the inverted index map? | What does a search index link each search term to? | 154 | Verified |
| 155 | Q1 answer | Search terms to document IDs. | The pages or documents that contain the search term. | 154 | Verified |
| 156 | Q1 answer | Each outgoing link gets a share of source importance. | Each linked page receives a share of the original page's importance. | 155 | Verified |
| 157 | Q1 answer | Client-side checks can be bypassed, so authoritative checks belong on the server. | Checks in the browser can be bypassed, so the server must also check the data. | 154 | Verified |
| 157–159 | Binary search question | What is the worst-case order of binary search? | What is the worst-case time complexity of binary search? | 025, 074 | Verified |
| 157, 159, 160 | HTTPS question | Why does the TLS padlock not guarantee a site is honest? | Why does an encrypted HTTPS connection not guarantee that a website is trustworthy? | 133 | Verified |
| 157, 159, 160 | HTTPS answer | Encryption in transit does not establish trustworthiness of operator. | Encryption protects data as it travels between the browser and server. It does not prove that the website owner is trustworthy. | 133 | Verified |
| 158–160 | Referential integrity answer | Foreign keys refer to valid parent keys, subject to allowed NULL/policies. | A foreign key must refer to an existing key in the linked table, unless a missing value (NULL) is allowed. | 140 | Verified |
| 159 | Q1 | What matters more than having a valid password under the Computer Misuse Act? | Under the Computer Misuse Act, why is knowing a valid password not enough to make access lawful? | 158 | Verified |
| 159 | Q1 answer | Actual authorisation to access the resource. | The person must have permission to access the computer system or data. | 158 | Verified |
| 160 | Q1 | Does giving attribution automatically permit copying protected software or images? | Does naming the creator automatically give you permission to copy copyrighted software or images? | 159 | Verified |
| 160 | Q1 answer | No. A licence or applicable exception is required. | No. You need permission, a licence that allows copying, or a legal exception. | 159 | Verified |

Checkpoint: Year 12 systematic Do Now screening complete: 160/300 lesson numbers visited, 158 standard Do Now sections screened, two JS-driven guided presentations deferred (036–037). 95 distinct lessons modified in systematic passes; seven initial targeted fixes also verified (five within Year 12; 181 and 268 in Year 13). NEA 161–180 excluded. User requested a targeted retrospective quality check before Year 13; next action is that review, not 181–200 yet. Exact local correlation and Big O questions not located in GitHub main; investigate separately without guessing.


## 2026-12-11 — Year 12 retrospective quality check, first targeted pass
Reviewed the logged systematic corrections for 001–080 and selected later flagged question/answer pairs. Found circular or overly general questions after removal of unfamiliar terminology. Corrected fourteen previously edited lessons (048, 059, 062, 063, 065, 069, 070, 074, 075, 080, 086, 152, 153, 155). Use a concrete scenario where removing a technical label makes a definition question meaningless. Preserve the retrieval concept; new illustrative score 40 in 063 was added to give the previously abstract question a determinate answer. In 070, used the user-agreed true/false formulation in the matching data-mining retrieval concept; this is not confirmation that the exact local question was found. All fourteen files re-fetched and verified; unchanged markup and other phases. No CSS/JS changes. This is a first targeted retrospective pass, not a full second review or formal readability assessment. Remaining logged corrections in 081–160 need retrospective screening before Year 13, plus local/main mismatch investigation where applicable.

| Lesson | Question | Previous revised question | Final revised question | Final answer | Source lesson | Status |
|---|---|---|---|---|---|---|
| 048 | Q3 | What happens when two references point to the same object? | If two references point to the same object and one is used to change an attribute, can the change be seen through the other reference? | Yes. Both references give access to the same object, so they see the same attribute value. | 047 (provisional) | Verified |
| 059 | Q3 | What must be true before a calculation can run correctly? | Why should a program check that a divisor is not zero before dividing? | Division by zero is not valid. The program must check the value before carrying out the calculation. | Exact source pending | Verified |
| 062 | Q1 | What must be true before an operation starts? | Why should a program check that input values are valid before processing them? | Invalid values may cause the operation to fail or produce an incorrect result. | 061 (provisional) | Verified |
| 063 | Q2 | What is the value at which a condition changes from true to false or false to true? | A condition checks whether a score is at least 40. What is the lowest score that makes the condition true? | 40. Scores below 40 make the condition false. | 060 (provisional) | Verified |
| 065 | Q1 | What must be true before an algorithm starts? | What must be true of the input data for binary search to work correctly? | The input data must be sorted. | 025 | Verified |
| 069 | Q2 | What is an unusually different value in a set of data? | Why might data mining identify a value that is very different from most other values? | It may reveal a data error or an unusual event worth investigating. | 068 (provisional) | Verified |
| 070 | Q1 | What does a relationship between two variables show? | True or false? Finding a relationship between two sets of data during data mining proves that one causes the other. | False. Data mining can identify patterns and relationships, but a relationship does not prove that one thing causes another. | 069 | Verified |
| 074 | Q3 | What must remain true throughout a loop? | A loop adds each array value to a running total. What should the total contain after each iteration? | The sum of all the array values processed so far. | 071–072 (provisional) | Verified |
| 075 | Q3 | Which algorithm can explore choices by including or excluding items? | Which problem-solving technique can try including an item and then undo that choice if it cannot lead to a valid solution? | Backtracking. | 068 (provisional) | Verified |
| 080 | Q3 | What is the sorted part at the start of an array? | During insertion sort, what is true of the items before the item currently being inserted? | They are already in sorted order. | 080 (provisional) | Verified |
| 086 | Q1 | What must remain true throughout a loop? | A loop counts the items it has processed. What should its counter represent after each iteration? | The number of items processed so far. | 072 (provisional) | Verified |
| 152, 153, 155 | Cache question | What does it mean if the CPU finds the data it needs in the cache? | Why is it useful for the CPU to find the data it needs in the cache? | The CPU can access the data without fetching it from RAM. (Answer unchanged.) | 093 | Verified |


## 2026-12-11 — Year 12 retrospective quality check, second targeted pass
Reviewed logged systematic changes for 081–160, following the earlier 001–080 retrospective review. Twelve previously modified lesson files refined (081, 092, 093, 104, 107, 111, 114, 115, 117, 118, 121, 130). All changes confined to Do Now text, with markup and content outside the section preserved at construction. Eleven files immediately re-fetched and matched submitted content; lesson 115 initially returned a verification mismatch, then the main and commit-specific blobs were re-fetched and confirmed identical by SHA and containing the intended answer. No CSS/JS or other lesson phase changes. Use explicit time complexity, input size and number of operations in Big O questions; exact local O(n²) question still not located in main. Use concrete scenarios or clarify assumptions when an unfamiliar-term definition would otherwise become vague. Review of logged changes complete, not an exhaustive re-audit of all untouched questions, independent OCR assessment-corpus verification, formal reading-age measurement or browser rendering. Source mappings remain provisional where not confirmed.

| Lesson | Question | Previous wording | Revised question | Final answer | Source lesson | Status |
|---|---|---|---|---|---|---|
| 081 | Q3 | What is O(n log n) complexity? | For an algorithm with time complexity O(n log n), how does the number of operations grow as the input size n increases? | The number of operations grows approximately in proportion to n × log n. | 074–075 (provisional) | Verified |
| 092 | Q1 | If the PC holds address 20, what will it hold after advancing to the next consecutive instruction? | The PC holds address 20. Each instruction occupies one memory location. What address will the PC hold after it moves to the next instruction? | 21 (unchanged). | 091 | Verified |
| 093 | Q3 | What happens when two operations need the same limited resource at the same time? | Why might a CPU operation have to wait if another operation is already using the same bus? | The bus cannot carry both transfers at the same time, so one operation must wait. | 092 (provisional) | Verified |
| 104 | Q2 | Why can moving to a different track on a magnetic hard disk delay access to data? | Why can reading data from different tracks on a magnetic hard disk take longer than reading data from the same track? | The read/write head must move between tracks, which adds time to each access. | 103 (provisional) | Verified |
| 107, 111, 115, 117, 121 | Binary search answer | Comparing the target with the middle value allows half the remaining items to be ruled out. | Question unchanged: Why must a binary search operate on ordered data? | Because the data is sorted, comparing the target with the middle value shows which half cannot contain the target. | 025, 078 | Verified |
| 114 | Q1 | If software is free to use, does that mean it is open source? | If software costs nothing to use, does that mean it is open source? | No. Software that costs nothing is not necessarily open source. The licence determines whether users can access and modify the source code. (Unchanged.) | 113 | Verified |
| 118 | Q1 | Which software development lifecycle follows a set of stages in order? | Which software development lifecycle normally completes each stage before starting the next? | Waterfall (unchanged). | 117 | Verified |
| 130 | Q1 | Why does dictionary compression replace repeated sequences with shorter codes? | How can dictionary compression reduce the storage needed for repeated sequences of characters? | A repeated sequence is stored in a dictionary. Shorter codes refer to that sequence instead of storing it in full each time. | 129 | Verified |

Year 12 checkpoint: 160 lesson numbers visited, 158 standard Do Now sections screened; 036–037 deferred as JS-driven guided presentations. 95 distinct lessons changed in systematic review, and 26 of those received further targeted retrospective corrections (14 + 12). Initial targeted fixes recorded separately. No restart. NEA 161–180 excluded. Next systematic batch: Year 13, 181–200, applying terminology, reading age, question meaning, technical accuracy and curriculum relevance checks. Browser/local-main discrepancy and formal readability checks remain open.


## 2026-12-11 — Curriculum sequencing and source-mapping audit: 001–020
User-approved rule: verify teaching before editing retrieval. Q1 retrieves previous lesson; Q2/Q3 retrieve older taught content where available; Q4 applies previously taught knowledge. No new knowledge in Do Now. Source evidence below checked against actual New Learning (NL) and worked teaching sections, not inferred from title or Do Now. For the first lesson, no preceding H446 lesson exists; retain entry diagnostic and flag prior KS4 knowledge as unverified. Early-course spacing exceptions explicitly recorded. This audit supersedes provisional source mappings for these questions only. Eleven lesson files changed (003, 004, 008, 009, 013, 014, 015, 017, 018, 019, 020), nine unchanged. All eleven changed files re-fetched and checked against submitted content; same HTML tag sequences and same content outside Do Now. Question changes are limited to sequencing failures or incorrect retrieval timing labels, with matched answers. No CSS/JS, executable code, teaching sequence, or other phase edits. This is a mapping and sequencing check, not an independent complete examination corpus audit or measured reading-age score. Browser/local verification still outstanding.

| Lesson | Q1 verified source/evidence | Q2 verified source/evidence | Q3 verified source/evidence | Q4 verified source/evidence | Decision |
|---|---|---|---|---|---|
| 001 | Entry diagnostic: data type | Entry diagnostic: string ID | Entry diagnostic: unsigned conversion | Entry diagnostic: unsigned range | Exception: no previous H446 lesson; all topics appear in 001 New Learning, not evidence of prior teaching. Retained as diagnostic pending confirmation of KS4 prerequisite. |
| 002 | 001 NL: types incl. Boolean | 001 NL: string identifier | 001 NL: unsigned place values | 001 NL: denary→binary and range | Early-course exception: only 001 available; all four supported. |
| 003 | 002 NL step 1: sign bit | 001 NL step 2: place values | 002 NL steps 1–2: signed representation | 002 NL steps 3–4: add and overflow | Q1 corrected; Q3 repeats immediate prior source because of limited older teaching; all supported. |
| 004 | 003 NL step 1 and I Do: hex/binary | 001 NL types | 002 NL step 2: two’s complement | 003 NL shifts and unsigned overflow rule | Q1/Q2 reordered; original values and answers preserved. |
| 005 | 004 I Do: +6.5 normalisation | 003 NL step 1: 6D | 002 NL step 2: signed places | 003 NL mask and hex | Pass. |
| 006 | 005 I Do: 01011000 0011 | 004 NL fractions and normalisation | 002 NL signed places | 003 I Do: AD conversion; NL logical shift | Pass. |
| 007 | 006 NL step 1: alignment | 005 NL mantissa/exponent evaluation | 003 NL step 1: hex | 002 NL step 4: subtraction as addition | Pass. |
| 008 | 007 NL steps 1–4: float subtraction | 003 NL hex conversion | 003 NL AND mask | 007 NL float subtraction method | Q1 corrected from data types to immediate previous lesson. |
| 009 | 008 NL steps 2–3: ASCII/Unicode | 005 I Do: same float value | 003 NL hex | 002 NL signed places | Q2 timing label corrected (four lessons back). |
| 010 | 009 NL step 4: assignment/equality | 008 NL ASCII/Unicode | 005 I Do float conversion | 009 NL else-if and I Do result checker | Pass. |
| 011 | 010 NL step 2: count-controlled loop | 009 NL step 4: AND | 001 NL range | 009 NL sequence/selection + 010 NL iteration | Pass. |
| 012 | 011 NL steps 2–3: functions/procedures | 010 NL step 4: do...while | 009 NL step 4: equality | 011 NL step 4: Triple argument/parameter | Pass. |
| 013 | 012 NL step 4: ref | 010 NL step 2: for header | 009 NL step 4: equality | 012 NL step 3 and I Do: pass-by-value | Q1/Q3/Q4 replaced because arrays and GetLength not yet introduced in numbered teaching; Q2 removed array context. |
| 014 | 013 NL board indices and I Do | 010 NL step 2: for header | 011 NL step 4: parameter | 013 NL step 3 and worked display: centre cell | Q1/Q2/Q3/Q4 corrected; GetLength introduced in current lesson, not earlier. |
| 015 | 014 NL step 5: DrawBoard | 013 NL 2D board indexes | 011 NL functions/procedures | 013 NL board diagram: centre cell | Q3 now spaced retrieval rather than another previous-lesson question. |
| 016 | 015 NL step 3: MakeMove returns true | 014 NL step 5: GetLength(0) | 011 NL step 4: Triple | 014 NL steps 2–5: nested loops and reuse | Pass. |
| 017 | 016 I Do: board loops; 014 NL step 5 explicitly defines dimensions | 011 NL steps 2–3: functions/procedures | 003 NL hex place values | 016 I Do: check win before draw | Q4 replaced because general array element-type rule explicitly taught in 017 itself; Q2 timing label corrected. |
| 018 | 017 NL step 1: indexing | 014 NL step 5: column dimension | 010 NL step 1: iteration | 017 NL step 2: string array name/score | Q3 changed for spacing; Q4 now retrieves prior array typing rather than anticipating records. |
| 019 | 018 NL steps 1–2: array vs list | 017 NL step 1: index | 017 NL step 3: dimension lengths | 018 NL step 1 and I Do: Student record mixed fields | Q3/Q4 removed premature linked-list pointer retrieval. |
| 020 | 019 NL step 1: start pointer | 018 NL step 2: list size | 017 NL step 1: zero-based index | 019 NL steps 1–2 and I Do: follow pointers | Q1/Q3 reordered; challenge retained. |

Checkpoint: 20 lesson numbers screened; 76 retrieval questions in 002–020 mapped to preceding numbered teaching; four in 001 explicitly classified as unverified entry diagnostics. Eleven files corrected for sequence or timing. Next: 021–040 (036–037 guided presentation treatment to be determined; no JS edits).
