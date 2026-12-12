# H446 Exit Summary — text-only audit (12 December 2026)

## Scope and safeguards
Lesson 225 is the approved model: Today we learned… (short recap), Next lesson… (mapped lesson title and a short first-objective preview). Preserve all other phases, shared CSS/JS, J277, protected NEA and assessment endings. No lesson or runtime assets changed by this audit.

The current shared renderer (assets/h446-lesson/exit-summary.js) reads the existing overview objectives for both the recap and the next-lesson preview. It has no independent text override. Changing a legacy exit section's text will not change the generated summary; changing an overview objective would affect another phase. Proposed wording below is therefore recorded only, not published to students.

## Coverage
300 mapped lessons (001–160 and 181–320); 161–180 are protected NEA slots. All adjacent mapped lesson pairs match the published H446 Q1 previous-lesson relationship (source audit, not a browser test). 036 and 037 are guided mind maps without the regular shared engine or exit section in their published route. The renderer also protects assessments and may omit a preview at a gap or the end of a year.

## Initial review: 001–020
All 20 have an overview objective list, exit section and shared lesson script; no assessment opt-out was found in these pages' You Do section. Source-based review only; classroom/browser checks outstanding. 021 first objective also checked for preview of 020.

| Lesson | Topic | Decision |
| --- | --- | --- |
| 001 | Data types and unsigned binary | Keep |
| 002 | Signed integers and binary arithmetic | Proposed concise recap |
| 003 | Hexadecimal, shifts and masks | Proposed concise recap |
| 004 | Denary to floating point | Proposed concise recap |
| 005 | Floating point to denary | Keep |
| 006 | Floating-point addition | Keep |
| 007 | Floating-point subtraction | Keep |
| 008 | ASCII and Unicode | Keep |
| 009 | Sequence and branching | Keep |
| 010 | Iteration | Keep |
| 011 | Modularity, functions and procedures | Keep |
| 012 | Scope and parameter passing | Keep |
| 013 | Noughts and Crosses 1 | Keep |
| 014 | Noughts and Crosses 2 | Keep |
| 015 | Noughts and Crosses 3 | Keep |
| 016 | Noughts and Crosses 4 | Keep |
| 017 | Arrays | Keep |
| 018 | Records, lists and tuples | Keep |
| 019 | Linked lists | Keep |
| 020 | Stacks and queues | Keep |

## Proposed text (not published)
002:
- Convert between denary, sign-and-magnitude and two's complement.
- Add binary integers and subtract using two's complement.
- Explain signed overflow and range; compare logical and arithmetic right shifts.

003:
- Convert between hexadecimal, binary and denary.
- Apply fixed-width logical shifts and compare logical and arithmetic right shifts.
- Use AND, OR and XOR masks to inspect, clear, set and toggle bits.

004:
- Convert denary fractions to binary.
- Represent positive and negative numbers using a two's-complement mantissa and exponent.
- Normalise floating-point numbers without changing their value.

Preview wording for 001 (next: 002): Convert between denary, sign-and-magnitude and two's complement.
Preview wording for 002 (next: 003): Convert positive integers between hexadecimal, binary and denary.
Preview wording for 003 (next: 004): Convert denary fractions to binary.

## Progress
Initial checkpoint: 20/300 wording review completed; 3 proposed recaps, 17 retained. No source lesson changes made. An exit-only text source would require separate approval of a narrowly scoped implementation, or retain the existing generated text unchanged.

## Expanded review: 021–100

All 80 published routes fetched and reviewed for objective wording, presence of the exit and shared engine, and apparent assessment eligibility. Source inspection, not browser verification or full pedagogical review of every phase.

| Routes | Decision |
| --- | --- |
| 021–027 | Keep recap; 025 has a legacy homework cue (see below) |
| 028 | Condense four objectives to three |
| 029–032 | Keep |
| 033 | Clarify collision handling in plain language |
| 034–035 | Keep recap; 035 next preview cannot be generated from guided 036 |
| 036–037 | Guided route exceptions; no regular exit section/engine |
| 038–053 | Keep |
| 054 | Clarify collision methods in plain language |
| 055–057 | Keep |
| 058 | Protected synoptic assessment |
| 059–062 | Keep |
| 063 | Simplify decision and condition wording |
| 064–071 | Keep |
| 072–087 | Condense detailed teaching statements into short, action-led recaps |
| 088 | Mixed assessment and feedback; retain authored ending pending review of existing eligibility rule |
| 089–097 | Condense detailed statements; retain hardware/assembly terminology |
| 098 | Protected synoptic assessment |
| 099–100 | Condense detailed statements |

### Proposed three-line recaps (not published)
Each line is separated by a semicolon in this register; the intended display uses three bullets.

| Lesson | Proposed recap |
| --- | --- |
| 028 | Transfer truth-table values into a Karnaugh map; Explain the Gray-code order used in three-input maps; Group adjacent 1s and simplify by keeping unchanged inputs |
| 033 | Write a hash function and store usernames in an array; Resolve collisions by checking successive positions until a free one is found (linear probing); Write retrieval questions about linked structures and hash tables |
| 054 | Calculate storage locations using a hash function; Handle collisions using linked groups (chaining) or checking successive positions (linear probing); Use a dictionary and explain how collisions affect it |
| 063 | Write Boolean conditions for decisions and valid ranges; Order overlapping conditions correctly; Test normal, erroneous and boundary data using truth or decision tables |
| 072 | Identify inputs, outputs, boundaries and invalid cases; Write a loop that counts qualifying values; Test around the threshold and check expected results |
| 073 | Record variable values in a trace table; Choose normal, erroneous and boundary tests; Test searches with first, last, missing and empty cases |
| 074 | Explain how Big O describes growth as input size increases; Recognise constant, linear and logarithmic time; Compare scanning with repeatedly halving the input |
| 075 | Explain why two nested loops can give quadratic time; Recognise exponential growth from repeated binary choices; Compare Big O classes by input growth |
| 076 | Choose algorithms using input properties; Compare time and extra memory for linear and binary search; Consider sorting costs and repeated searches |
| 077 | Trace linear search on sorted or unsorted data; Return the first matching index or a not-found value; Explain O(n) time and O(1) extra space and test edge cases |
| 078 | Explain why binary search needs sorted data; Trace low, high and mid as the search range shrinks; Explain O(log n) time and O(1) extra space for the iterative version |
| 079 | Trace adjacent comparisons and swaps in bubble sort; Explain how each pass places the largest remaining value; Compare best and worst time and extra space |
| 080 | Identify the sorted part of an array; Trace shifting and inserting the next value; Compare best and worst time and extra space |
| 081 | Explain how merge sort divides and merges lists; Trace iterative merges of increasing size; Explain O(n log n) time and O(n) extra space for standard array merging |
| 082 | Trace partitioning around a pivot; Explain how quicksort sorts the remaining subarrays; Compare best, average and worst time and recursion memory |
| 083 | Explain why Dijkstra needs non-negative edge weights; Trace the smallest recorded distance and update neighbouring distances; Use previous nodes to reconstruct the shortest path |
| 084 | Calculate f(n) = g(n) + h(n); Explain why the heuristic should not overestimate remaining cost; Trace candidates and previous nodes to find a route |
| 085 | Distinguish searching, sorting and weighted path problems; Compare algorithm costs and requirements; Justify choices using correctness, time and memory |
| 086 | Trace variables, indexes and conditions before changing code; Identify off-by-one and empty-array errors; Correct faults and test using fresh data |
| 087 | Handle empty and all-negative arrays; Trace an algorithm that tracks the largest value; Compare a linear scan with a sorting-based solution |
| 089 | Identify the Control Unit, ALU and registers; Explain the roles of memory and the three buses; Compare Von Neumann and Harvard architectures |
| 090 | Explain the roles of the Control Unit and ALU; Trace simple arithmetic and logic operations; Identify the roles of PC, MAR, MDR, CIR and ACC |
| 091 | Trace PC, MAR, MDR and CIR during fetch; Explain how the Control Unit decodes instructions; Trace execution of a load instruction into ACC |
| 092 | Explain the purpose of the address bus; Explain the purpose of the data bus; Explain how control signals coordinate read and write operations |
| 093 | Explain shared memory in Von Neumann architecture; Explain separate instruction and data pathways in Harvard architecture; Compare the benefits and limitations of both designs |
| 094 | Explain clock speed and its limits; Explain when multiple cores improve performance; Explain how cache reduces slower memory accesses |
| 095 | Explain how pipelining overlaps instruction stages; Calculate ideal completion times with and without overlap; Explain how dependencies and branches can cause delays |
| 096 | Explain how LMC uses mailboxes and the accumulator; Trace INP, STA, LDA and ADD; Trace output, accumulator, memory and PC separately |
| 097 | Trace unconditional and conditional branches; Update and reload a loop counter in memory; Trace the accumulator, branch decisions and loop output |
| 099 | Compare RISC and CISC instruction sets; Explain how load/store instructions use registers and memory; Compare design trade-offs without assuming one is always faster |
| 100 | Explain how GPUs process many data items at once; Identify applications of GPUs beyond graphics; Explain why data transfer and sequential tasks can limit performance |

For 028 and the dense statement-based lessons, the proposed recap is intentionally a summary, not a replacement for detailed lesson objectives. The preview in the previous lesson can use the first approved concise statement where relevant. For 033 and 054 the technical terms are already taught in the source; the proposed summaries explain them rather than introducing new material. 101's first objective was also inspected for the 100 preview, but 101 is not counted as fully audited.

### Coverage/behaviour exceptions
- 025: authored legacy exit contains a teacher homework cue about an Arbor binary-search worksheet. The central summary replaces the legacy content on eligible pages, so this cue may already be hidden. Do not move or delete it automatically; check whether the cue is still required.
- 035: next route is 036 guided mind map; its authored route has no normal overview objective/title structure. The existing summary may omit the next preview. Do not invent a lesson or redirect to 038.
- 036 and 037: preserve guided mind-map routes.
- 058 and 098: assessment title triggers the current protection rule.
- 088: title includes assessment AND feedback, so the current eligibility rule may allow the summary despite 45-minute independent assessment. Flag as an assessment-ending exception; do not edit the shared rule in this audit.
- 057 and 097 may preview the next assessment's first objective, since nextLessonContent does not explicitly check next-page eligibility. Review whether assessment previews are desired, without changing the assessment itself.

### Cumulative status: 001–100
100/300 mapped routes reviewed; 61 keep recap (including 025 and 035 with separate coverage/cue flags), 34 proposed recap improvements, 5 guided/assessment exceptions (036, 037, 058, 088, 098). Proposals only; no lessons, objectives, other phases, CSS, JS or J277 changed. Next: 101–160, then 181–320. Browser checks and exit-only implementation decision remain outstanding.

## Year 12 completion: 101–160

All 60 mapped routes inspected. All contain the overview objective list, exit section and shared lesson script. No protected assessment title or explicit You Do assessment timing/flag was found in this batch. No student-facing assets changed.

- Keep existing recap (26): 106, 107, 108, 112, 113, 121, 122, 124, 127, 128, 129, 130, 131, 133, 138, 140, 142, 144, 146, 147, 148, 149, 152, 153, 156, 159.
- Proposed concise/clearer recap (34): 101, 102, 103, 104, 105, 109, 110, 111, 114, 115, 116, 117, 118, 119, 120, 123, 125, 126, 132, 134, 135, 136, 137, 139, 141, 143, 145, 150, 151, 154, 155, 157, 158, 160.

| Lesson | Proposed three-point recap (not published) |
| --- | --- |
| 101 | Explain how multicore CPUs run independent threads; Explain when parallel processing reduces completion time; Explain why dependencies and shared resources can limit speed gains |
| 102 | Distinguish instruction sets, CPU cores and GPUs; Choose a CPU or GPU for a given workload; Justify processor choices using performance, energy and compatibility |
| 103 | Distinguish input and output devices; Explain the roles of sensors, actuators and displays; Choose suitable devices based on user and task requirements |
| 104 | Explain how magnetic storage works; Explain how optical and flash storage work; Compare capacity, cost, access speed and durability |
| 105 | Compare RAM and ROM; Explain how virtual storage presents remote or pooled storage; Distinguish virtual storage from virtual memory |
| 109 | Trace first come, first served (FCFS); Trace shortest job first (SJF); Trace shortest remaining time (SRT) and explain when a running process is interrupted |
| 110 | Trace round robin scheduling using fixed time slices; Explain the effect of changing the time slice; Explain how multilevel feedback queues adjust priorities |
| 111 | Compare types of operating system; Explain the roles of BIOS and device drivers; Explain the purpose of system and language virtual machines |
| 114 | Explain how a compiler translates source code before execution; Explain how an interpreter translates or evaluates code during execution; Explain how an assembler converts assembly into machine code |
| 115 | Explain how lexical analysis identifies tokens; Explain how syntax analysis checks language rules; Explain code generation and optimisation |
| 116 | Explain how a compiler produces object code; Explain how linkers resolve references to code and libraries; Explain how a loader places programs into memory |
| 117 | Describe the stages of waterfall development; Explain how agile development uses short cycles and feedback; Justify a method using project requirements |
| 118 | Explain the main practices of extreme programming; Explain how RAD uses prototypes and user feedback; Compare their suitability for different projects |
| 119 | Identify objectives and constraints in a spiral development cycle; Assess and reduce risks; Develop and test a solution before planning the next cycle |
| 120 | Identify variables and trace changes in a trace table; Check outputs against expected results and edge cases; Trace recursion and compare it with iteration |
| 123 | Explain procedural programming using instructions and reusable routines; Explain declarative programming using a desired result or relationship; Explain OOP using objects, inheritance and polymorphism |
| 125 | Explain the roles of the accumulator, program counter and mailboxes in LMC; Use LMC instructions to write simple programs; Trace register and memory values |
| 126 | Distinguish immediate and direct addressing; Trace indirect addressing through a stored address; Trace indexed addressing using a base address and index |
| 132 | Explain how a client checks the server's identity and establishes shared keys; Explain how both ends obtain symmetric keys; Explain how symmetric encryption protects transmitted data |
| 134 | Explain why repeated data causes problems in flat files; Separate data into related tables; Identify primary and foreign keys |
| 135 | Identify entities and their relationships; Distinguish one-to-many and many-to-many relationships; Resolve a many-to-many relationship using a linking table |
| 136 | Convert repeating groups into first normal form (1NF); Identify composite keys and partial dependencies; Remove partial dependencies to reach second normal form (2NF) |
| 137 | Recognise the requirements of 1NF and 2NF; Identify transitive dependencies between non-key attributes; Remove transitive dependencies to reach third normal form (3NF) |
| 139 | Insert records using INSERT INTO; Update records using UPDATE and WHERE; Delete selected records using DELETE and WHERE |
| 141 | Explain why linked database updates form a transaction; Explain atomicity using commit and rollback; Explain how isolation, locking and durability protect transactions |
| 143 | Explain the application layer's role; Distinguish TCP segments and IP packets; Explain how link-layer frames carry packets across each link |
| 145 | Explain packet switching using shared network links; Explain that packets can arrive out of order; Explain how TCP reorders data and retransmits missing data |
| 150 | Construct a valid HTML document and accessible form; Distinguish HTML content, CSS presentation and JavaScript behaviour; Explain how labels, colours and character sets support accessibility |
| 151 | Select elements using element, class and ID selectors; Compare selector priority when rules otherwise have equal priority; Explain content, padding, border and margin |
| 154 | Explain how a web crawler or spider discovers web pages; Explain how a search index links terms to pages; Explain how search engines match and rank results |
| 155 | Represent web pages and links as a directed graph; Explain how pages share rank through outgoing links; Calculate updated PageRank values |
| 157 | Identify the Data Protection Act 1998 and the newer UK data protection framework; Explain principles of lawful and secure personal data handling; Discuss ethical risks of monitoring and automated decisions |
| 158 | Explain unauthorised access under the Computer Misuse Act; Distinguish access intended to support further offences; Explain unauthorised acts that impair computers or data |
| 160 | Explain the purpose of RIPA 2000 and later investigatory powers legislation; Explain why lawful authority, necessity and proportionality matter; Evaluate ethical issues including censorship, online harm, automated work and environmental effects |

The proposed recaps preserve the existing lesson topics; they are not a new specification audit or legal update. The 141 proposal retains the transaction concepts actually present in the objectives, rather than adding unverified new teaching content. The 145 source objectives do not explicitly recap circuit switching despite the title; check teaching content separately before adding that concept to a summary. Lesson 160 has no next mapped taught lesson in its own year (161–180 are protected NEA slots); do not jump to 181 or invent a next lesson.

### Cumulative status: 001–160
160/300 mapped routes reviewed. 87 keep existing recap, 68 proposed recap improvements, 5 guided/assessment exceptions. Year 12 taught-route audit complete; 20 NEA slots excluded. Next: 181–320 (Year 13). Proposed content not published, no changes to HTML, other phases, CSS/JS or J277. Actual classroom display and an exit-only text source remain outstanding.

## Year 13 completion: 181–320

All 140 published routes fetched and inspected for title, objective text, exit section, shared engine and assessment/timing markers. All have an objective list, exit section and shared script. Retain the Lesson 225 exemplar unchanged. Review classifications concern summary wording and eligibility, not complete classroom or specification validation.

- Retain existing wording (85): 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197, 198, 199, 200, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 215, 216, 217, 218, 219, 220, 221, 223, 224, 225, 226, 227, 228, 230, 231, 233, 234, 235, 236, 237, 238, 240, 241, 242, 243, 244, 245, 246, 247, 248, 249, 251, 252, 253, 254, 255, 256, 257, 258, 259, 260, 262, 267, 274, 278, 283, 284, 285, 296, 303, 316, 317, 318, 319, 320.
- Proposed recap improvements (46): 201, 229, 232, 239, 261, 263, 264, 265, 266, 268, 269, 270, 271, 272, 273, 275, 276, 277, 279, 281, 282, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 297, 298, 299, 300, 301, 302, 304, 307, 309, 310, 311, 312, 313, 314, 315.
- Protected timed/assessment endings (9): 212, 213, 214, 222, 250, 280, 305, 306, 308.

| Lesson | Proposed three-point recap (not published) |
| --- | --- |
| 201 | Calculate a hash-table index; Resolve collisions by checking successive positions (linear probing); Explain what makes a good hash-table design |
| 229 | Recognise procedural, object-oriented and functional styles; Compare how paradigms organise data and operations, including languages that support several styles; Distinguish method overriding from hiding when using base-class references |
| 232 | Read OCR pseudocode for opening and closing files; Trace readLine and end-of-file conditions; Write file output using openWrite, writeLine and close |
| 239 | Identify inputs, outputs and preconditions; Explain how caching works and its benefits and drawbacks; Explain why reusable components are needed |
| 261 | Explain immediate, direct, indirect and indexed addressing; Calculate the value retrieved using a memory table; Distinguish general assembly notation from LMC instructions |
| 263 | Distinguish BRP, BRZ and BRA; Trace a counter-controlled LMC loop; Explain how a negative accumulator stops the loop |
| 264 | Explain how an operating system manages access to hardware; Explain process, memory, file and device management; Explain how permissions and isolation protect data |
| 265 | Trace INP and STA in LMC; Explain Ready, Running and Waiting process states; Explain how a print queue manages jobs from several programs |
| 266 | Explain how a page table maps pages to frames; Calculate page numbers, offsets and physical addresses; Explain page faults and how segmentation differs from paging |
| 268 | Trace FCFS, SJF and SRT scheduling; Trace round robin and multilevel feedback queues; Compare responsiveness, waiting times and switching overhead |
| 269 | Explain real-time operating system deadlines; Describe embedded and distributed operating systems; Distinguish multi-user systems from multitasking |
| 270 | Explain how BIOS starts the boot process; Explain how device drivers allow an OS to communicate with hardware; Explain uses and resource costs of virtual machines |
| 271 | Distinguish application software from utilities; Explain rights associated with open-source licensing; Compare open and closed source using cost, support and suitability |
| 272 | Identify primary and foreign keys; Use INNER JOIN to retrieve matching records; Filter joined results using WHERE |
| 273 | Explain how a compiler translates source code; Explain how an interpreter executes program statements; Explain how an assembler translates assembly instructions |
| 275 | Distinguish entities, attributes and records; Explain primary and foreign keys; Explain how indexes support searches and foreign keys link tables |
| 276 | Draw entity relationship diagrams; Represent one-to-many relationships using a foreign key; Resolve many-to-many relationships using a linking table |
| 277 | Explain 1NF and 2NF, including partial dependencies; Remove transitive dependencies to reach 3NF; Explain the benefits and costs of database indexing |
| 279 | Use INSERT and DELETE to change records; Distinguish DELETE from DROP TABLE; Use LIKE with % and _ wildcards |
| 281 | Distinguish data capture, validation, verification and referential integrity; Explain atomicity, consistency, isolation and durability; Explain how transactions and locking protect shared records |
| 282 | Distinguish LANs and WANs; Compare client-server and peer-to-peer models; Explain the roles of network interface cards, switches, access points and routers |
| 286 | Explain how lossless compression preserves the original data; Explain how lossy compression discards some information; Choose a compression method for a given application |
| 287 | Encode and decode consecutive repeated values using RLE; Explain how dictionary coding replaces repeated strings; Compare storage savings and overheads |
| 288 | Explain symmetric encryption and its key-sharing problem; Explain public and private keys in asymmetric encryption; Explain why secure connections can combine the two methods |
| 289 | Explain the purpose of a fixed-length cryptographic hash; Explain integrity checking and hash collisions; Explain why passwords need suitable one-way hashing and a unique random value |
| 290 | Identify and explain specific misconceptions; Correct errors using worked examples; Apply corrected knowledge to a new problem |
| 291 | Construct HTML documents using head and body elements; Explain how labels and names identify form inputs; Distinguish client-side checks from server-side validation and explain GET limitations |
| 292 | Use CSS selectors and declarations to control appearance; Use JavaScript events to update page elements; Distinguish HTML structure, CSS presentation and JavaScript behaviour |
| 293 | Explain client-side processing and why checks can be bypassed; Explain how server-side processing validates and protects records; Compare processing choices using speed, security and workload |
| 294 | Explain crawling and indexing; Explain how PageRank uses links between pages; Explain damping, repeated calculation and other ranking signals |
| 295 | Identify the four Acts named in H446 and distinguish historical from current data protection law; Explain principles for handling personal data; Distinguish computer misuse, copyright and investigatory powers |
| 297 | Evaluate energy use, hardware lifetime and electronic waste; Evaluate censorship and freedom of expression; Explain accessible design using contrast, labels and keyboard access |
| 298 | Trace a backtracking algorithm that chooses or skips values; Identify dead ends using the stopping conditions; Return to earlier decisions and explore alternative branches |
| 299 | Explain how data mining finds useful patterns; Choose suitable charts for different types of data; Interpret relationships without assuming causation |
| 300 | Explain why a heuristic may not find the best solution; Compare local and total route costs using a model; Explain how pipelining overlaps stages and why delays affect throughput |
| 301 | Identify growth in the number of operations using Big O; Distinguish time complexity from space complexity; Explain why Big O describes growth rather than exact runtime |
| 302 | Identify the sorted-input precondition; Trace how the algorithm counts distinct values; Evaluate time and space complexity and test empty, equal and distinct values |
| 304 | Demonstrate knowledge using unfamiliar questions rather than topic checklists alone; Connect Paper 1 knowledge with Paper 2 algorithms and programming; Identify specific misconceptions for targeted revision |
| 307 | Identify the precise error in an exam response; Show full working and explain the method; Apply the corrected method to a new problem |
| 309 | Identify errors in problem reading, algorithm state or pseudocode; Explain bound updates, recursive returns and data-structure operations; Retest the method with new data |
| 310 | Trace recursive calls and returned values; Identify the base case and progress towards it; Explain how recursion uses call-stack memory |
| 311 | Distinguish runs of equal adjacent values from unique values; Trace a counter that counts runs; Test empty, all-equal, alternating and separated-repeat arrays |
| 312 | Normalise signed binary mantissas and adjust exponents; Convert negative integers to eight-bit two's complement; Simplify Boolean expressions and show each law used |
| 313 | Trace LMC accumulator and mailbox values; Schedule processes and label Gantt chart boundaries; Distinguish processor performance factors from OS services |
| 314 | Explain primary and foreign keys; Use INNER JOIN and WHERE to retrieve matching records; Explain the roles of HTML, CSS, JavaScript and server-side checks |
| 315 | Explain the roles of DNS, IP and TCP; Compare run-length, dictionary and lossy compression; Distinguish hashing from symmetric and asymmetric encryption |

### Specific exceptions and verification notes
- 266: third objective is visibly truncated at “fragmentatio”. The New Learning phase contains the complete explanation and worked address calculation. The proposed recap is based on that actual content. Do not change the Objectives phase in this task.
- 298–302 and 304: inspected New Learning as well as overview to expand very short or generic headings into useful lesson-specific recaps. 303 remains sufficiently concise.
- 229 and 201: preserve the concepts already taught, including method hiding and linear probing, rather than introduce new concepts. The proposals clarify where needed.
- Protected assessment/timed endings above remain unchanged, including 222 whose closed-book timing triggers the protection. Feedback lessons 215, 307 and 309 remain normal teaching/reteaching candidates. Prior lesson previews of assessments may still be generated by the central renderer; no change made.
- 320: final taught lesson; the next preview is omitted by the current sequence logic. Do not invent a next lesson.
- Proposals do not change legal content or claim independent specification verification.

## Final course-wide audit status
300/300 mapped routes inspected (160 Year 12, 140 Year 13); 20 protected Year 12 NEA slots outside the mapped teaching routes.

| Decision | Year 12 | Year 13 | Total |
| --- | ---: | ---: | ---: |
| Retain recap | 87 | 85 | 172 |
| Proposed recap changes | 68 | 46 | 114 |
| Guided or assessment exceptions | 5 | 9 | 14 |
| Total | 160 | 140 | 300 |

All proposals are documentation only. No lesson HTML, objective text, shared CSS/JavaScript or J277 source changed. The shared generator currently derives text from the overview and does not support exit-only overrides. A separately approved H446-only override source and narrowly scoped exit renderer change would be needed to publish proposed wording without changing other phases. Retain fallback to existing objectives and verified curriculum sequencing; never override protected assessment or NEA endings. Browser verification remains outstanding. No claims that proposed text is already live.
