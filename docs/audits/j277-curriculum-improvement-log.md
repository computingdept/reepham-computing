# J277 revision guide — curriculum improvement log

Purpose: record possible gaps, excess depth and unclear or incomplete presentation identified during revision guide development. These are review proposals, not approved changes or confirmed specification gaps. The lesson database remains the source of truth. Complete the revision guide before reviewing and approving any curriculum changes at source. Update this single log after each unit; do not make lesson changes during the revision build.

## 1.1 Systems architecture

Guide: [1.1 preview](j277-spec-led-1.1.html) · Local teacher review approved.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.1.1 | Assembly-style register trace in Lesson 126 exceeds required GCSE depth. | Retain as a labelled illustrative example; no register transfer sequences required. | Low | Open |
| 1.1.1 | Cache purpose covered in 1.1.2 (Lessons 011 and 127). | Cross-reference CPU performance; check cache alongside primary storage. | Review | Open |
| 1.1.2 | Additional existing cache and core SVGs are registered. | Consider reusing these at final review. | Low | Open |
| 1.1.3 | Limited standalone vocabulary. | Review whether additional terminology is necessary at final moderation. | Review | Open |

No confirmed curriculum gaps identified in this draft; full specification coverage has not yet been certified.

### 21 December 2026 — cross-resource review checkpoint (1.1)

Specification: [OCR J277 v3.1 May 2026, printed p.6](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=8). Source review of objectives, vocabulary, New Learning, I Do and We Do for lessons 008, 010, 011, 126, 127 (We Do sampled 010/011/126/127); checked existing Skills Hub mapping and CPU skills question source `assets/j277-systems-skill.js`. No content or presentation changes approved here. The existing OCR-derived practice entries 085, 137, 139 and 140 are mapped to 1.1.1–1.1.3; full official mark-scheme comparison and browser execution remain outstanding.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Excess register-transfer detail | OCR does not require register-to-register transfer sequences. Lessons 010/126 I Do and CPU simulator retain illustrative practice; detailed 126 sequence already removed from revision. | No new material or source removal proposed; distinguish optional illustration from exam requirements. |
| Cache in 1.1.1 | Lesson 008 vocabulary Cache and New Learning stage 4 define fast storage of frequently used data/instructions; 010 stage 4 and 011 stage 2 repeat purpose. | Candidate for existing-record selection in revision 1.1.1; do not create new teaching content. |
| CPU performance | Lesson 011 stages 1–4 and I Do/We Do cover speed, cache, cores and workload-dependent comparisons; 127 revisits. | Retain existing teaching. |
| Embedded characteristics/examples | Lesson 127 NL4 and vocabulary define dedicated systems; We Do washing-machine controller explains specific control role. CPU Skills Lab includes washing machine, microwave, traffic light, thermostat and tailored power/memory characteristics. | No confirmed course-wide omission in sampled content; consider projecting existing examples/characteristics using supported central references. Do not add speculative vocabulary. |
| Extra SVGs | Existing improvement log notes alternatives. | Defer optional presentation changes; approved layout remains locked. |

This is a cross-resource evidence checkpoint, not whole-unit certification. No source lesson, Skills Lab, question bank, generator, manifest or database changes. Next review 1.2 against existing conversion/storage/image/sound skills and central lesson records.

## 1.2 Memory and storage

Guide: [1.2 preview](j277-spec-led-1.2.html) · Local teacher review approved.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.2.1 | Virtual memory example refers to inactive pages and swapping. | Keep as illustration; paging and segmentation not required. | Low | Open |
| 1.2.2 | All six comparison criteria named; no single comparative table selected. | Review existing comparisons for all three technologies. | Review | Open |
| 1.2.4 | Explicit denary-to-hex and hex-to-binary methods not selected; image quality versus resolution not explicit in selected text. | Check existing examples and quality explanations before any source amendments. | Review | Open |
| 1.2.4 | Existing binary conversion, addition and shift visuals not selected in this draft. | Consider adding registered examples in final presentation review. | Low | Open |
| 1.2.4 | Unicode visual shows code points, not encoded byte sequences. | Retain distinction; avoid requiring encoding internals. | Low | Open |

### 21 December 2026 — cross-resource review checkpoint (1.2)

OCR J277 v3.1 May 2026, printed pages 7–9 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=9)). Reviewed selected New Learning records across lessons 001–009, 096–104, I Do/We Do examples for storage, images, conversion and units, 1.2 revision selection manifest, Skills Hub mapping register and actual conversion, systems and Paper 1 skill sources. This is a sampled source review, not a browser or whole-unit assessment certification.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Primary storage / virtual memory | 008, 096, 097 teaching records cover purposes, volatility, secondary storage as extra memory and slower access. | Retain; no need for additional memory-management detail. |
| Storage comparisons | 009 We Do covers stationary archive HDD, portable SSD, optical media and USB; 098 compares SSD/HDD, optical capacity and contextual trade-offs. Storage Selector source includes all four device types. | Existing material available; consider central-reference projection of guided comparisons rather than a new table of invented content. Explicit reliability comparisons require further review. |
| Units / capacity | 004 NL5 and 099 NL1–4 cover decimal units; 009 NL5 calculates capacity for multiple files; Paper 1 text/image/sound skills exist. | Reuse; review selection of explicit conversion factors and file-size calculations in guide. |
| Hex conversion | 003 We Do denary 62 -> binary -> 3E; 102 We Do 3E -> 00111110, 2F -> 47. Conversion generator uses denary, binary and hex prompts and outputs. | Existing method coverage confirmed in sampled sources; revision selection opportunity only. |
| Binary shifts | 002 NL5 and 101 NL3–5 cover both directions; Paper 1 skill=shift implements both. | Existing separate skill available; review launch mappings rather than create another lab. |
| Character representation | 004 NL6 covers number of codes and neighbouring ASCII codes; 103 NL1–2 covers standard ASCII and Unicode. | Retain; ensure OCR's eight-bit exam representation convention is clear in examples. |
| Image quality and metadata | 005 NL1–4 and 103 NL3–5 cover pixels, colour depth and raw size; 103 We Do includes colour depth and richer colour representation. Resolution-to-quality relationship and examples of metadata fields are not explicit in sampled teaching records. | Two targeted source-review candidates: resolution versus detail at comparable display size; metadata (width, height, colour depth) needed to interpret bitmap data. Inspect remaining vocabulary, guided/independent questions and visuals before declaring curriculum gaps. |
| Sound / compression | 006 and 104 teaching records cover sampling, rate, bit depth and file size; 007 describes exact versus lossy recovery and scenarios. | Retain; check duration versus quality distinction and explicit compression trade-offs during final moderation. |

No source lesson, question bank, manifest, generator, Skills Lab or database changes. No new material created. Next 1.3 network roles, protocols and layering.

### 1.1–1.2 exam-answer presentation follow-up

Existing shared You Do marking renderer and handwriting styles reused in revision only. No question bank or marking configuration changes.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.2.4 | RHS-J277-003 and RHS-J277-191 have no existing point or band annotation. | Retain student-style model answers without ticks; review marking configuration at final moderation if required. | Review | Open |

## 1.3 Computer networks, connections and protocols

Guide: [1.3 preview](j277-spec-led-1.3.html) · Local teacher review approved.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.3.1 | Network hardware and transmission media are described in text; no registered revision-use hardware SVG selected. | Review existing hardware diagram availability at final moderation. | Low | Open |
| 1.3.1 | Cloud examples cover remote computing and storage, but selected teaching text does not explicitly compare file server and web server roles. | Review existing lesson records for clear hosting examples before any source changes. | Review | Open |
| 1.3.2 | Layering explanation does not explicitly state two benefits of dividing protocol functions into layers. | Review existing explanations against the selected question RHS-J277-063; do not add new teaching content in this build. | Review | Open |
| 1.3.2 | No registered revision-use SVG selected for wired/wireless or protocol layers. | Review existing registered artwork for suitability; retain text and worked models for now. | Low | Open |

### 21 December 2026 — cross-resource review checkpoint (1.3)

OCR J277 v3.1 May 2026, printed pages 10–11 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=12)). Reviewed New Learning for 021–029 and 133–136, sampled I Do/We Do records, 1.3 revision manifest, Skills Hub mappings and DNS/protocol activity sources. Compared layering with official [June 2023 Q2(a)(ii) mark scheme](https://www.ocr.org.uk/Images/704882-mark-scheme-computer-systems.pdf#page=10), linked to RHS-J277-063.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Network types/performance/models | 021, 022, 133, 136 cover network types, sharing roles, demand and bandwidth; 022 guided comparison differentiates central file services and direct sharing. | Retain. |
| Hardware and topology | 023 and 134 cover NIC, WAP, switch, router and transmission media; 025/134 cover star and mesh trade-offs; existing Hardware and Build a Network activities. | No new activity proposed; check existing visual registry before selecting additional figures. |
| Server roles/hosting | 024 NL1 explains web hosting; NL3 explains remote file storage; 022 guided practice explicitly refers to central file services. DNS journey and Protocol Paths support web requests and FTP file server contexts. | Existing concepts available; consider clearer explicit file-server storage/retrieval vs web-server page serving at source if not already stated in other phases. |
| DNS | 024 NL2 refers to domain name servers in plural; I Do and existing journey explain resolution and web request. | Check explicit distributed DNS service explanation (multiple servers) in remaining phases/vocabulary; no new lab. |
| Wired/wireless and addressing | 026 NL1–4 and I Do compare copper/fibre, wireless options, security; 027 explains IPv4/IPv6 and MAC roles/formats. | Retain. Skills audit reports partial transmission-media fit; existing lesson model already covers comparison. |
| Standards/protocols | 028 NL2–4 and 029 NL1–3 cover named protocols and interoperability; existing Protocol Paths scenarios. | Retain. |
| Benefits of layering | 029 NL4 focuses on stages and excluded depth; 029 We Do and Protocol Paths explain separation of responsibilities and compatibility. 135 We Do also mentions separation. RHS-J277-063 already includes independent change; official scheme accepts independent development, developer specialisation and compatibility as distinct reasons. | Priority candidate: explicitly teach two distinct benefits, e.g. independent updates with stable interfaces and developer specialisation, in existing 029/135 source after checking remaining phases. No memorisation of TCP/IP layer names required. No duplicate lab or new lesson. |

No teaching, database, assessment or generator changes. This checkpoint is a sampled content review, not full assessment moderation or browser validation. Next: 1.4 Network security.

## 1.4 Network security

Guide: [1.4 preview](j277-spec-led-1.4.html) · Local teacher review approved.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.4.1 | Selected malware teaching text names trojans, worms and ransomware; retrieval text also names spyware and viruses without explaining their individual behaviour. | Review existing malware explanations for spyware and viruses; check whether more detail is useful at final moderation. | Review | Open |
| 1.4.1 | Only the existing threat-identification overview SVG is selected; no separate registered revision-use diagrams for the individual attacks. | Consider reuse of existing registered threat illustrations at final review. | Low | Open |
| 1.4.2 | All seven prevention methods are represented; physical security and access levels share one source record. | Consider clearer separation and scenario-specific explanations in the source at final moderation. | Low | Open |
| 1.4.1–1.4.2 | Only three eligible non-visual questions are available in the selected source bank for this unit. | Review existing question coverage and visual question eligibility at final moderation; no new questions created. | Review | Open |

### 21 December 2026 — cross-resource review checkpoint (1.4)

OCR J277 v3.1 May 2026, printed p.12 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=14)). Reviewed New Learning and vocabulary for 030–034, 137–138; sampled I Do, We Do, Do Now and You Do; inspected existing Cybersecurity Investigator activity source (assets/j277-systems-skill.js), Skills Hub mappings, revision manifest and exam bank entries 016/017/074/075. Official specification checked; official mark-scheme moderation not repeated in this checkpoint.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Attack categories | 030/031 and 137 cover all six specification attack categories, including conceptual SQL injection. 034 teaches matching threats to scenarios and justified responses. | Retain; no additional attack mechanics needed. |
| Individual malware types | 030 NL2 explains trojans, worms and ransomware; 137 NL1 names spyware and viruses without distinct behaviours. Sampled vocabulary, guided practice and skills source did not establish separate explanations. 137 You Do mentions spyware; 138 You Do asks for a matching prevention method. | Medium priority source-review candidate: distinguish spyware (covert collection of information) and viruses (infect host files/programs and spread when executed), at GCSE depth. Individual types are examples of malware, not separately listed compulsory categories. Check remaining source visuals before editing. |
| Prevention | 032/033/138 cover all seven prescribed methods; guided examples connect controls to risks. | Retain. 032/138 anti-malware depth review: existing vocabulary includes detection/blocking/removal and 032 We Do already mentions quarantine. Reuse these explanations rather than duplicate teaching. |
| Exam practice | Three selected non-visual questions (016/017/075); 074 is held for figure review. Existing question and answer records retained. | Revisit figure eligibility and moderation separately; do not manufacture questions or change protected OCR material. |
| Existing Skills Lab | Cybersecurity Investigator covers threat identification, choice of control and justification; ransomware example located in activity source. | Reuse existing lab; no new activity or visual redesign. Browser execution not checked. |

No lesson, database, question bank, manifest or generator changes. Sampled coverage review only, not full examination or browser certification. Next: 1.5 Systems software.

## 1.5 Systems software

Guide: [1.5 preview](j277-spec-led-1.5.html) · Local teacher review approved; recorded issues deferred.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.5.1 | No non-visual exam questions with the exact 1.5.1 specification reference were found in the source bank. | Review exam-bank mapping and eligibility later; use existing worked models in this guide. | Review | Open |
| 1.5.1 | GUI and CLI are explained in teaching text but do not have separate terms in the selected vocabulary records. | Review whether separate vocabulary entries are useful at final moderation. | Low | Open |
| 1.5.2 | No registered revision-use utility diagram selected; defragmentation is explained using existing text and worked model. | Review availability of existing registered utility SVGs. | Low | Open |
| 1.5.2 | RHS-J277-129 has no existing point or band marking annotation. | Retain student-style answer without ticks; review existing annotation eligibility later. | Review | Open |

### 21 December 2026 — cross-resource review checkpoint (1.5)

Checked OCR J277 v3.1 (2026), printed p.13 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=15)); reviewed New Learning, vocabulary, I Do and We Do records for 037–039 and 139–140, existing Skills Hub mapping audit, revision manifest and question bank.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Operating system functions | 037–038 explain all five required function categories. Existing models cover allocating RAM, sharing CPU time, printer driver communication, permissions and file organisation. 139 revisits these. | Retain; no new lesson or replacement Skills Lab. |
| Memory transfer | 037 NL3 says data is moved as needed; 097 NL2–3 explicitly explains transfers between RAM and secondary storage. OCR June 2024 Q3(a) asks about this transfer. | Candidate for explicit connection in 037/139 or selection of existing 097 material; no paging/segmentation depth. |
| GUI/CLI vocabulary | 037 NL2 and 139 NL1 and We Do distinguish features and usage; standalone vocabulary entries not present in sampled records. | Optional terminology enhancement, not a teaching omission. |
| Utility software | 039 and 140 explain encryption, compression and defragmentation; worked models explain HDD head movement and distinguish SSDs. | Retain. Check explicit misconceptions: encryption does not prevent interception; defragmentation does not increase storage capacity (OCR June 2024 Q3(b)). |
| Skills practice | Existing OS and Utility Software activities mapped to 037–039 and 139–140 in the prior source-checked Skills Hub register. | Reuse; no fresh browser validation. |
| Exam coverage | 128 and 175 are exact 1.5.1 bank entries marked requires_source_figure_review. 079, 129, 176 and 177 are 1.5.2 entries; three selected. | Review existing question figures and marking eligibility separately; absence in revision is not absence from bank. |

No teaching, database, manifest, generator or assessment changes. Source audit only; full official mark-scheme moderation and browser testing remain outstanding. Next 1.6.

## 1.6 Ethical, legal, cultural and environmental impacts of digital technology

Guide: [1.6 preview](j277-spec-led-1.6.html) · Draft committed; local teacher review pending.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 1.6.1 | Digital divide and e-waste are used in the selected knowledge records but have no standalone terms in the selected vocabulary records. | Review whether explicit vocabulary entries are useful at final moderation. | Low | Open |
| 1.6.1 | Licensing teaching text describes licence conditions and vendor support but does not explicitly compare all benefits and limitations for creators and users in one place. | Review the existing teaching and model examples before considering source improvements. | Review | Open |
| 1.6.1 | RHS-J277-018 requires source figure review. | Retain outside the guide until its eligibility is reviewed; do not change the question or figure. | Review | Open |
| 1.6.1 | Only the existing digital inclusion worked-model visual sequence is selected. | Review availability of registered legislation, licensing and environmental illustrations at final moderation. | Low | Open |


### 21 December 2026 — cross-resource review checkpoint (1.6)

Reviewed OCR J277 v3.1 May 2026, printed p.14 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=16)), and official [June 2024 Q4 mark scheme](https://www.ocr.org.uk/Images/727652-mark-scheme-computer-systems.pdf#page=15), pp.14–15. Checked New Learning, vocabulary, sampled I Do/We Do for 040–044 and 141–142, revision manifest, Skills Hub mapping, actual legislation and impact activity source and existing 1.6.1 question bank entries.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Societal impacts | 040 NL1–4 covers ethical, legal, cultural, environmental and privacy issues; 044 and 141 model contextual evaluation and balanced judgements; 044 We Do compares repair/replacement and energy/manufacturing trade-offs. | Retain existing teaching; no new lesson or lab. |
| Digital divide / e-waste vocabulary | 040 NL2–3 explicitly teaches both concepts, but sampled vocabulary lacks separate entries. | Optional terminology enhancement, not missing teaching. |
| Legislation | 041–043 and 142 cover the three prescribed Acts, permissions, prohibited actions and application; existing Legislation and Licences scenarios. | Retain sampled explanations; no new law content proposed. Full legal/assessment moderation remains separate. |
| Licensing depth | 043 NL2–4 and We Do explain licence terms, code access, changes and redistribution; I Do recommends open source for a club. Existing lab notes support costs/vendor support. Exam entries 082/083/130 already address creator/customer benefits and balanced recommendation. Official 2024 Q4 high band requires contextual discussion of both licence types, legal/ethical implications, pros/cons and justified choice. | Priority teaching-depth candidate: make creator and user trade-offs explicit in 043/142, reusing existing assessment explanations and scenario models; distinguish potential commercial benefits from guarantees. Both licensing types retain copyright; open source need not be free of charge. No new assessment or lab. |
| Exam eligibility and artwork | 018 held for source figure review; existing non-visual extended answers include 015/084/130/178. | Revisit existing selection and visual eligibility separately; retain approved layout. |

Paper 1 initial cross-resource review is now 6/6 units (1.1–1.6). This is a sampled content/source audit, not full specification certification, browser validation or complete mark-scheme moderation. No teaching, database, manifest, generator, Skills Lab or question bank edits. Continue with Paper 2 unit 2.1; retain all proposed changes for teacher approval before implementation.


### Visual sequence review — 1.1

Lesson 126: all seven registered I Do SVG stages restored in source order with existing text. Comic-strip layout awaits local approval. Lesson 011 has a single static I Do diagram, not a staged sequence; possible reuse remains for review. No source changes.

### Visual sequence review — 1.1 and 1.2

1.1: teacher approved comic-strip presentation but requested removal of the illustrative detailed register trace from GCSE revision. Removed revision selection only; simpler fetch–decode–execute teaching and SVG retained. Original lesson and seven-stage artwork untouched.

1.2: complete original visual sequences paired with every written stage for lessons 097, 098, 099, 100, 101, 102, 104. 33 panels, including all nine addition stages. Static worked-example visuals for lessons 004, 007 and 103 remain for review; no staged sequence recorded for those lessons. Reuse existing source artwork and renderer; no new visuals or questions.

## 2.1 Algorithms

Guide: [2.1 preview](j277-spec-led-2.1.html) · Draft committed; local teacher review pending.

39 original visual stages retained across six worked examples: flowcharts (4), linear search (4), binary search (4), bubble sort (5), insertion sort (18), merge sort (4). Existing marking annotations retained for all 16 selected exam questions.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 2.1.1 | Computational-thinking worked example retained as text; registered visual sequence needs separate runtime-source review. | Review existing diagrams for abstraction, decomposition and structure diagrams after the course is drafted. | Low | Open |
| 2.1.2 | Existing trace and IPO worked examples retained as text; visual exam questions are held for source figure review. | Review complete original trace-table and IPO visual sequences and eligible flowchart/trace question figures. | Review | Open |
| 2.1.3 | All five search/sort worked sequences included; insertion sort uses 18 original stages and two arrays. | Review print space and whether a shorter existing in-place example is desirable; do not drop stages of the selected example. | Low | Open |
| 2.1.3 | Some sorting/searching questions require source figure review. | Review existing question figures and marking after completing the course. | Review | Open |

### 21 December 2026 — cross-resource review checkpoint (2.1)

OCR J277 v3.1 May 2026, printed pp.15–16 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=17)); checked 2.1.1–2.1.3 against sampled central New Learning and I Do/We Do records (012–014, 045–049, 059–061, 080–087, 105–112, 125, 149, 159 where available), revision manifest, existing Skills Hub mapping audit, actual Computational Thinking and Merge Sort generators, and Coding Lab challenge catalogue/implementation sample. The catalogue contains 515 shared challenge definitions; curriculum-specific coverage must be checked through implementation mappings, not inferred from legacy challenge IDs. No complete Coding Lab implementation audit or new official mark-scheme review performed at this checkpoint.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Computational thinking and structure diagrams | 012/045/105 explain abstraction, decomposition and ordered steps; 045 NL2 and 105 NL4 explicitly mention structure diagrams. Existing thinking.js supports recognition, choosing relevant details and subproblems. | Retain; check independent production of linked structure diagrams against 2.1.2, including existing visual and exam resources before adding anything. |
| Algorithm representation / IPO | 046–049 and 106 cover inputs/processes/outputs, flowchart symbols (048 NL2 includes subprogram), algorithms and tracing. Existing Flowchart Builder and Trace Table Lab mapped. | Reuse; verify subprogram symbol and nesting practice in remaining activities before declaring a gap. |
| Errors and refinement | 061/081/125 explicitly distinguish syntax and logic errors and model corrections and retests. Prior Skills Hub audit notes Algorithm Repair independently assesses logic errors but syntax repair not established. | Review existing independent syntax-error exercises and Coding Lab before extending the existing lab. Some 061/125 extracted I Do stage strings appear to concatenate repeated stage text; log as a separate data-quality review, not a confirmed classroom presentation fault. |
| Search and sort coverage | 082–086 and 108–112 explain all five required algorithms, including binary search's sorted-data prerequisite and successful/unsuccessful searches. 087/159 compare methods; existing dedicated labs and full revision worked sequences. | Retain. OCR requires understanding steps/code, prerequisites, application and algorithm identification from code, not memorising full implementations. Verify identification tasks across existing exam bank and labs separately. |
| Merge sort independent practice | 086/112 I Do shows splitting down to singletons and all merging stages. exercise/paper2/merge-sort.js makeDemo covers split and merge, but checkAnswer assesses final merge from pre-sorted halves (and final merge code gaps at hard level). | Priority enhancement candidate: extend existing Merge Sort Lab independent task to include splitting and intermediate merges using existing examples/approved conventions. No replacement lab or additional lesson. |
| Coding Lab and exam practice | Sampled challenge catalogue includes array searching and record processing; existing coding implementations expose code and tests. Full topic-tag/implementation coverage and visual exam eligibility not verified. | Reuse practical programming for transfer; don't assume every standard algorithm has an independent Coding Lab challenge or require memorising algorithm code. Review held visual questions separately. |

Initial cross-resource review of 2.1 complete. No lesson, database, lab, manifest, generator or question bank changes. Proposed enhancements require approval after the full initial audit; no browser certification or full mark-scheme moderation. Next 2.2.

## 2.2 Programming fundamentals

Guide: [2.2 preview](j277-spec-led-2.2.html) · Draft committed; local teacher review pending.

16 worked examples, 51 stored code stages with indentation, 12 complete original comic-strip SVG stages, six registered teaching figures, 21 existing exam questions and 62 marking ticks. Existing shared marking renderer; no curriculum database edits.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 2.2.1 | Selected teaching records demonstrate FOR, WHILE and IF/ELSEIF/ELSE; DO UNTIL, SWITCH and the complete operator list are not explicit throughout the selected examples. | Review the ERL register and existing teaching before approving any source additions. | Review | Open |
| 2.2.2 | Selected casting example uses int(); other conversions have limited worked coverage. | Review existing casting examples and question coverage at final moderation. | Low | Open |
| 2.2.3 | Selected string text covers concatenation, slicing, length and case; full ERL command coverage including ASC/CHR and array return examples is not established. | Review existing curriculum records against the ERL register. | Review | Open |
| 2.2.3 | SQL uses four registered teaching diagrams and full text worked stages; runtime I Do SVG sequence and visual exam questions were not selected. | Review original runtime sequence and eligible question figures; retain complete sequences when approved. | Low | Open |
| 2.2.1–2.2.3 | Code stages use separately stored source code with original stage order; runtime code-panel/trace styling has not been browser-reviewed. | Review local display, trace panels and print length during final presentation pass. | Low | Open |

### 21 December 2026 — cross-resource review checkpoint (2.2)

Checked OCR J277 v3.1 May 2026, printed pp.17–18 and ERL pp.28–29 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=19)). Reviewed central New Learning for 019–020, 051–058, 062–074 and 114–119, sampled I Do/We Do including 071, revision manifest and existing Skills Hub mapping audit. Scanned source_fields.code in all 17 implementation shards: 515 implementations mapped to J277. Static regex feature detection, not runtime testing or exhaustive semantic proof.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Core constructs and operators | 051–058 cover sequence, selection, FOR and WHILE; 053 includes arithmetic, DIV, MOD and exponentiation. Coding Lab scan finds 13 UNTIL examples, 60 <=, 40 != and 9 exponentiation examples. | Reuse existing DO UNTIL examples and WHILE/UNTIL activity for pre-/post-condition comparison; review full operator presentation. |
| SWITCH | No switch keyword detected in 515 stored implementation code strings; sampled central teaching focuses on IF/ELSEIF and nested IF. OCR ERL p.28 includes SWITCH/CASE. | Candidate for recognition/tracing in 056 after checking remaining lesson/runtime and assessment sources; no new standalone lesson. |
| Types and casting | 020 covers five types; 053 uses int(). Coding Lab scan finds 55 str() and 17 float() examples. | Reuse existing casts; check Boolean casting and full ERL coverage separately. |
| String operations | 114 covers concatenation, substring, left/right, length, upper/lower. No ASC()/CHR() detected in 515 implementation code strings; OCR ERL p.29 includes both. | Candidate for 114 extension using existing 004/103 character representation context; verify other lesson and activity sources first. |
| Arrays and records | 065–068, 115 cover fixed length, zero-based indexing, traversal, 2D arrays and records. Implementation topic tags include 38 1D arrays, 45 2D arrays and 39 records. | Retain; no blanket expansion. |
| Subprograms and scope | 069–071 and 116 cover parameters, functions, procedures, local/global variables/constants. 071 I Do and guided examples pass arrays but return scalar elements or sums. OCR 2.2.3 explicitly requires passing and returning arrays. | Highest priority candidate: check remaining assessments and actual function return semantics in Coding Lab before adding one complete-array return worked/guided example and targeted practice. Simple regex for array-named return values found no matches; not conclusive for all variable names. |
| Files, SQL and random | 072/117 cover open/read/write/close plus newFile/endOfFile; 073/118 SELECT/FROM/WHERE; 074/119 random numbers. 42 file-handling and 39 random-number-generation implementation topic tags. Existing SQL Builder mapped; no SQL statements detected in Coding Lab code scan, consistent with separate activity route. | Retain and reuse; no requirement for SQL execution in Coding Lab. |

No changes to teaching, Coding Lab, database, question bank, manifests or generators. No runtime, complete semantic implementation or official assessment moderation in this checkpoint. Next 2.3 Producing robust programs.

## 2.3 Producing robust programs

Guide: [2.3 preview](j277-spec-led-2.3.html) · Draft committed; local teacher review pending.

Two specification sections, five worked examples with all 25 selected source stages retained (10 stored OCR ERL code stages, four original comic-strip stages), three registered teaching figures, 11 existing exam questions and 37 existing marking ticks. No curriculum database edits.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 2.3.1 | The selected range-check code assumes integer input; type validation is explained separately. Authentication and anticipating misuse are covered in teaching text. | Review existing type-check and authentication code models and the distinction between checking inputs and checking identity. | Review | Open |
| 2.3.2 | Lesson 124 has seven written test-plan stages, but its standalone year11 diagram renderer produced only four distinct SVG states when passed seven focus indices. All seven original written stages are retained. | Review the full lesson runtime renderer and restore the original test-plan sequence where verified. | Review | Open |
| 2.3.2 | Test-data questions RHS-J277-051, 165 and 197, debugging question 054 and testing question 101 require source figure review and were not selected. | Review the existing figures and answer annotations at final moderation. | Review | Open |
| 2.3.2 | Existing error and test-data teaching figures are included; additional I Do runtime visuals are not selected. | Review complete original debugging and test-plan visual sequences and print length. | Low | Open |

### 21 December 2026 — cross-resource review checkpoint (2.3)

Checked OCR J277 v3.1 May 2026, printed p.19 ([specification](https://www.ocr.org.uk/Images/558027-specification-gcse-computer-science-j277.pdf#page=21)), central New Learning for 017, 064, 075–077, 080–081, 122–125 and 151, sampled I Do/We Do, revision manifest, Skills Hub mapping, actual Test Data generator and Coding Lab implementations 001–006. Source review only.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Defensive design/authentication | 075/122 guided code checks both fictional credentials; 123 I Do models attempt limit and non-revealing error messages. 076 covers naming, indentation, comments and subprograms. | Retain existing teaching and practice. |
| Validation and erroneous input | 122 NL3 describes type/presence checks, but 075/122 range-check I Do explicitly assumes integer input and casts immediately. Coding Lab 004–006 also cast before checking ranges. 077/124 and test-data.js explicitly distinguish wrong-type input. | Priority candidate: reuse existing teaching distinction and investigate supported ERL input/type-handling semantics before proposing a runnable model. Do not imply unsupported exception handling or type-check APIs. |
| Test categories and plans | 077/124 model normal, valid edge, invalid correct-type and erroneous wrong-type data; test-data.js independently checks four categories and iterative/final testing. Coding Lab 001–006 sample includes normal, boundary and invalid cases. | Retain OCR-aligned distinctions. Review actual/expected results and wrong-type cases where appropriate; no blanket requirement to add erroneous input tests to every challenge. Full test-case inventory not audited. |
| Errors/refinement | 081/125 cover syntax vs logic errors, tracing, correction and retesting. Prior Algorithm Repair audit indicates independent syntax-error practice not established. | Carry forward 2.1 review candidate; reuse rather than duplicate. |
| Visual/exam eligibility | 124 seven written stages retained; existing visual renderer has four distinct states as previously logged. Held exam questions 051/054/101/165/197 require figure review. | Separate presentation/assessment review; no speculative artwork or question replacement. |

Initial 2.3 review complete. No teaching, database, generator, manifest, question bank or lab changes. Validation activity mapping checked but its implementation and full Coding Lab test coverage not re-audited; no browser testing or full mark-scheme moderation. Next 2.4 Boolean logic.

## 2.4 Boolean logic

Guide: [2.4 preview](j277-spec-led-2.4.html) · Draft committed; local teacher review pending.

Four worked examples with all 16 selected written stages, four original comic-strip SVG stages, seven registered teaching figures (including AND, OR and NOT symbols, combined circuit and complete eight-row table), two existing exam questions with three marking ticks. No curriculum database edits.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 2.4.1 | Seven of nine exact-spec exam-bank questions require source figure review (033, 098, 099, 153, 154, 211, 212). Only the two non-visual questions were selected. | Review the existing gate drawing and truth table answer artwork and marking annotations before approving them for revision. | Review | Open |
| 2.4.1 | Existing AND alarm artwork is retained in full. The other selected worked examples have all written stages; their standalone runtime artwork does not match the registered visual labels or complete worked method. | Review original lesson runtime before including additional comic strips. | Low | Open |
| 2.4.1 | NOT symbol rendered from registered lesson 145 original renderer, with NOT truth table explained in lesson 089 text; AND/OR truth tables and complete combined truth table are existing SVGs. | Review whether the existing two-row NOT table can be included visually. | Low | Open |

### 21 December 2026 — cross-resource review checkpoint (2.4)

Checked OCR J277 v3.1 May 2026, printed p.20 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=22)), central New Learning, I Do and We Do samples for 088–090 and 145–146, revision manifest, existing Skills Hub mapping, and actual logic.js, truth.js, logic-app.js and truth-app.js sources.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Individual gates and symbols | 088/089/145 cover AND, OR and NOT, including one-input NOT and its two-row table. Logic activity draws gate symbols and checks outputs. | Retain; optional revision reuse of NOT table artwork. |
| Combined logic and truth tables | 090/146 model intermediate outputs and all eight combinations. Truth generator supports one, two and three inputs and combined AND/OR/NOT with intermediate columns; Logic activity supports combined circuits and expression selection. | Retain; no new lab or extra gate types required. |
| Diagram construction/editing | OCR explicitly requires creating, completing or editing diagrams for scenarios. Logic-app.js independently checks wire values and expression choices in supplied diagrams, not drawing/wiring new circuits. 145 I Do instructs drawing an AND symbol. | Targeted practice-review candidate: check existing classroom independent tasks and held visual exam questions for complete circuit construction before considering an extension to the existing Logic Gates activity. |
| Assessment figures | Existing revision log identifies seven held visual questions (033/098/099/153/154/211/212). | Review source figure eligibility separately; no new question or artwork proposed. |

Initial 2.4 cross-resource review complete. No teaching, database, generator, manifest, question bank or lab changes. Static source review only, not browser testing or full assessment moderation. Next 2.5.

## 2.5 Languages and IDEs

Guide: [2.5 preview](j277-spec-led-2.5.html) · Draft committed; local teacher review pending.

Two specification sections, five worked examples with all 21 selected written stages (five stored code stages), nine registered teaching figures, four existing exam questions and 14 existing marking ticks. Revised after teacher feedback: paired comparisons for language levels and translators; one translation overview instead of four repetitive storyboard panels. No curriculum database edits.

| Spec point | Finding | Suggested improvement | Priority | Status |
| --- | --- | --- | --- | --- |
| 2.5.1 | Question RHS-J277-086 requires source figure review. High-/low-level languages and compiler/interpreter comparisons are included. | Review existing question figure and answer annotation at final moderation. | Review | Open |
| 2.5.2 | Question RHS-J277-102 requires source figure review. IDE facilities and the five-stage debugger code model are included. | Review existing question figure and answer annotation; inspect debugger stage readability. | Review | Open |
| 2.5.1–2.5.2 | Single-image worked examples for lessons 091, 092 and 093 have complete written stages, but are not presented as generated comic sequences. | Review whether the existing single illustrations improve the worked examples and printable layout. | Low | Open |


### 21 December 2026 — cross-resource review checkpoint (2.5)

Checked OCR J277 v3.1 May 2026, printed p.21 ([specification](https://www.ocr.org.uk/images/558027-specification-gcse-computer-science-j277.pdf#page=23)), central New Learning, I Do and We Do records for 091–093 and 147–148, revision manifest, Skills Hub mapping and actual ides.js activity source.

| Issue | Evidence | Disposition |
| --- | --- | --- |
| Language levels and translation | 091/147 cover readability, portability, processor dependency and hardware control; 092 explains translation. | Retain. Assemblers are explicitly outside required depth; illustrative references only. |
| Compiler/interpreter comparison | 092 NL2–4 and We Do explain translation timing, executable reuse, error feedback and development context. 147 We Do avoids oversimplified universal claims. | Retain; check explicit benefits and drawbacks of both against existing assessment records before adding content. |
| IDE facilities | 093 NL1–4 explains all four specified facilities; 093/148 models editing, diagnostics, running, breakpoints and watches. ides.js has corresponding recognition/application questions and guided examples. | Retain; verify evidence of actual pupil use of a range of facilities in at least one IDE separately, as OCR requires practical experience. Source inspection does not establish learner experience. |
| Assessment eligibility | 086 and 102 held for figure review in earlier log. | Separate exam-figure and marking review; no replacement assessment. |

No teaching, database, question bank, manifest, generator or lab changes. Initial 2.5 review complete.

## Whole-course initial curriculum review — 21 December 2026

All eleven units now have cross-resource review checkpoints. This is sampled content and source coverage review, not full curriculum certification. The initial review supports retaining the existing course structure and prioritising targeted improvements before revisiting presentation or adding resources. The following is a proposed order for teacher approval; candidates require remaining-source checks before implementation.

| Priority | Area | Candidate action | Source/location |
| --- | --- | --- | --- |
| 1 | 2.2.3 Returning arrays | Verify other examples and ERL runtime support, then address whole-array return if absent. | 071/116, Coding Lab |
| 2 | 1.3.2 Protocol layering | Explicit independent development/change and developer specialisation benefits. | 029/135 |
| 3 | 1.2.4 Images | Check resolution/detail and metadata explanations, then fill actual omissions. | 005/103 |
| 4 | 2.1.3 Merge sort | Extend existing independent practice beyond final merge if remaining tasks do not already assess full split/merge. | 086/112, Merge Sort Lab |
| 5 | 2.3.1 Defensive design | Verify ERL-supported safe wrong-type handling; improve practical example without introducing unsupported syntax. | 075/122 |
| 6 | 1.6.1 Licensing | Strengthen balanced creator/user benefits and limitations using existing assessment examples. | 043/142 |
| 7 | 2.2.1/2.2.3 ERL coverage | Review SWITCH and ASC/CHR examples; reuse existing DO UNTIL and casting challenges. | 056/114, Coding Lab |
| 8 | 2.4.1 Logic diagrams and 2.1.2 structure diagrams | Check existing independent construction/editing practice before expanding labs. | 088–090/145–146, 045/105 |
| 9 | 2.1.2/2.3.2 Syntax errors | Check existing independent repair tasks before extending Algorithm Repair. | 061/081/125 |
| 10 | Smaller teaching and selection candidates | Review malware examples, explicit OS memory transfer, cache, storage reliability, server roles and other logged items; reuse existing records first. | Earlier unit checkpoints |

Separate tracks: held assessment figures and answer annotations; source extraction quality; visual/print QA; actual IDE experience; complete runtime/Coding Lab coverage. Do not expand the scope of teaching edits to these tracks without agreement. Validate central source changes and regenerated outputs individually, preserving the approved presentation. No new curriculum or resource edits authorised by this summary.


### Revision presentation principle — teacher review, 20 December 2026

Use a storyboard only for genuinely sequential changes (e.g. sorting, processor cycles). Use comparisons for contrasting concepts, annotated diagrams for structures, and code stages for programming/debugging. Keep source records and assessment feedback unchanged; select presentation in the revision manifest and renderer. The 2.5 pilot preserves all written worked-example stages in collapsible solutions, uses two paired comparisons and one translation diagram, and retains the five debugger code stages. The other ten J277 drafts have not been regenerated. Apply the agreed principle to H446 after reviewing the pilot; revisit existing J277 storyboards during final moderation. Local browser and print checks remain outstanding.

### Presentation audit batch 1 — 1.1–1.3

Committed: 383545c9f15d3ae4494a0b39650c40ff39ae49a5. Reproducible presentation rules in the three manifests and the shared revision builder. 1.1 CPU performance factors grouped in one table; existing fetch-execute diagram and CPU comparison retained. 1.2 memory, storage technologies and compression compared in tables; six repetitive storyboards replaced by concise worked solutions and selected existing overview SVGs; all nine binary-addition panels remain available in an expandable two-column sequence. 1.3 client-server/peer-to-peer shown side-by-side; hardware, media and addressing grouped into tables.

Validation: 100 selected teaching references, 117 vocabulary references and 16 worked-example references resolved in the current source database; all 33 exam questions and their answer markup byte-identical; all 341 source notes and keyword highlight counts preserved. All original static figures unchanged. Commit comparison confirms only seven revision-specific files changed; no curriculum database, live lesson or exam-bank edits. This validates selected source references and change isolation, not a fresh subject-content moderation. Browser and print inspection pending. Remaining J277 units untouched.

### Presentation audit batch 2 — 1.4–1.6

Committed: e5e9d54180704fde004f8f4d32aaa48664d43cc8. 1.4 threats, vulnerabilities and defences grouped by concept in five tables. 1.5 memory management and multitasking use the existing combined overview, with three supporting diagrams available on demand; user and file management compared in a table. 1.6 legal concepts, licence types and evaluation grouped in four tables; digital exclusion and inclusive alternatives displayed side-by-side, with two supporting diagrams available on demand. Supplementary diagrams are omitted from the print presentation; original source artwork is retained online.

Validation: 53 teaching references, 45 vocabulary references, 13 worked-example references, 10 static visual references and five specification sections resolved against current database records. All 12 exam question/answer blocks are byte-identical; all 172 source notes, original static figures and keyword highlight counts preserved. Commit comparison confirms only seven revision-specific files changed. No curriculum database, live lesson or exam bank edits. These are structural and source-reference checks, not fresh subject-content moderation or browser/print validation. Next: 2.1–2.4.

### Presentation audit batch 3 — 2.1–2.4 and whole-guide close

Committed: 969fee701533bf673ca7a7f50f274e7306e7f090. 2.1 retains all 35 search/sort sequence panels as expandable two-column sequences, with an existing overview image for each; the flowchart worked example is condensed to one overview plus all written steps. 2.2 retains all 51 stored code stages and the four-stage subprogram call sequence; arrays, random selection and SQL use selected original overview diagrams; Boolean and scope concepts use tables. 2.3 uses maintainability and test/error comparison tables, removing the repetitive maintainability storyboard. 2.4 uses gate and truth-table comparison layouts and removes the repetitive AND-alarm storyboard. All 50 exam question/answer blocks, 61 code blocks, 522 source notes, original static figures and keyword counts in this batch are unchanged. Only eight revision-specific files changed.

Whole-course source-reference and generated HTML check at 969fee701533bf673ca7a7f50f274e7306e7f090: 11/11 units, 26 specification sections, 345 teaching references, 291 vocabulary references, 68 worked examples with 302 written stages, 56 registered static figures, 99 exam practice questions plus one additional model answer. Zero missing or ambiguous selected references. All 66 stored code stages retained; 48 original storyboard panels remain in expandable sequences (nine binary addition, 35 search/sort, four subprogram call). 92 original sequence stage references still resolve in manifests, even where the presentation now uses a summary. No curriculum database, lesson or assessment content edits in the refinement commits. This is a structural/reference audit, not independent validation of every database fact. Teacher visual review and print rendering/pagination remain outstanding; deferred source figure/marking reviews remain open. H446 can adopt the content-specific presentation principles; no further J277 expansion is required to begin H446 draft work.
