# H446 specification-led revision improvement log

## 1.1.1 Structure and function of the processor

Pilot commit: 8762c42e4111d8839df467430eea1f7ba797ad0d. Seven content groups, 38 selected vocabulary references, 23 teaching references, four I Do examples (13 stages), two stored LMC programs, 22 original SVG occurrences, 11 existing point-marked exam questions and 29 ticks. Counts of teaching and vocabulary references are selection counts; no curriculum edits. Original SVGs matched uniquely by registered label within source lesson and phase; rendered fingerprints not recaptured. Selected source references and marking counts checked at generation; no live lesson or exam-bank edits. No standalone H446 specification coverage CSV exists; use central lesson hub_spec_ref and question spec_point for this pilot. Full specification coverage remains to be independently moderated. Deferred: pipeline table questions 057 and 397, additional LMC instruction/branch coverage including BRP, and original LMC I Do models not selected in this pilot. Browser and print inspection pending. Existing compact H446 guide remains unchanged. Apply comparison tables for concepts and expandable sequences only where the state genuinely changes. Initial generation errors were resolved before publishing.

## 1.1.2 Types of processor

Committed e71ad36248dfdbb43760f95199ef806fe11cd78d. Four content groups: RISC/CISC, GPU, multicore/parallel systems, processor selection. Original comparison tables restored from exact registered teaching text, existing assembly illustration retained; cumulative GPU artwork condensed to its complete overview. 13 vocabulary and 14 teaching references, two worked examples with six stages, five SVG occurrences, six point-marked questions (13 ticks) and one 12-mark banded response (254). Existing AO teaching annotations are illustrative, not independently moderated or awarded marks. Question 004 deferred because the source bank requires layout review.

## 1.1.3 Input, output and storage

Committed 555d021fc5ab1f0e29837ed91e0394318376f86d. Four groups: device selection and feedback, magnetic/optical/flash storage, RAM/ROM, virtual storage versus virtual memory. 15 vocabulary and 11 teaching references, three worked examples with nine stages, four SVG occurrences, eight point-marked questions (22 ticks) and one nine-mark banded response (340). Existing source tables and banded AO teaching annotations reused.

## 1.1 section close — teacher review

All three previews verified on main. 1.1.1 approved by teacher and its generated HTML blob unchanged during this batch. Across 1.1: 27 practice questions (25 point-marked, two banded), 64 existing award ticks, 28 worked stages and 31 original SVG occurrences. Source-reference and marking-config checks passed during generation. The two extended responses use stored levels-of-response guidance, with no individual marks awarded. Commit comparison confirms changes confined to five revision-specific files before this log update; no changes to database, live lessons, exam bank, J277 or existing compact guide. Independent subject coverage, final browser/print inspection and deferred source-dependent questions remain outstanding. Next section 1.2 Software and software development.

## 1.2 Software and software development — draft batch complete

1.2.1 (ef4458af1b652721a682ad7a0325930d7a64323d): OS resource functions, paging and segmentation, interrupts, all five process scheduling methods, OS types, BIOS/drivers and virtual machines. 31 vocabulary references, 25 teaching references, three worked examples / 10 stages, 13 SVG occurrences, 14 questions (two banded, 31 ticks).

1.2.2 (fb2f35a54417b44c81ab42b1eb03571acbb822d0): applications/utilities, open/closed source, translators, compiler stages, linkers/loaders/libraries. 21 vocabulary references, 20 teaching references, three worked examples / 10 stages, five SVG occurrences, 12 point-marked questions / 31 ticks.

1.2.3 (2b7e1080e205abe192cd748591789a070f8c8fad): Waterfall, Agile, XP, Spiral and RAD, algorithms and documentation, validation and testing. 33 vocabulary references, 25 teaching references, four worked examples / 13 stages, 10 SVG occurrences, four questions (one banded, three ticks). Only four mapped questions currently selected; development-method and testing practice breadth needs final review.

1.2.4 (bc2cb5022954d0ff3bc37b2556492f1206476749): programming paradigms, procedural programming, LMC instructions and branching (including BRP), immediate/direct/indirect/indexed addressing. 27 vocabulary references, 17 teaching references, five worked examples / 21 stages, nine SVG occurrences, eight questions (two banded, 21 ticks). The additional BRP lesson addresses the earlier 1.1.1 deferred teaching coverage, while 1.1.1 itself remains unchanged.

Across 1.2: 112 vocabulary references, 87 teaching references, 15 worked examples / 54 stages, 37 SVG occurrences, 38 questions (33 point-marked, five banded), 86 existing award ticks. Reused central marking configurations and original authored visuals. No new mark allocations. All four previews verified on main; selected references and markup counts checked. Eight changes limited to four revision manifests and four generated HTML previews. No changes to curriculum data, live lessons, J277, 1.1 or existing compact guide. Deferred questions requiring original table/code/SVG review: 092, 163, 030, 094, 281, 022, 082, 083, 247, 248, 268, 269, 366, 367; 376 not selected because no eligible point/band config in this renderer. Browser inspection, print and full independent spec coverage moderation remain pending. Next: 1.3 Exchanging data.

## 1.3 Exchanging data — draft batch complete

1.3.1 (b15f3f4d5caa8079b7c71ac3d61f0ec147bdf67c): lossless/lossy compression, run-length and dictionary coding, symmetric/asymmetric/hybrid encryption, cryptographic hashing. 20 vocabulary references, 12 teaching references, four worked examples / 12 stages, 11 SVG occurrences, three questions (one banded, eight ticks).

1.3.2 (3b1603411e451cf9c5925d5850acd7a58b9f7e57): entities and keys, relationships, normalisation, SQL SELECT/JOIN/nested queries, data modification and pattern matching, data capture and ACID. 28 vocabulary references, 19 teaching references, six worked examples / 19 stages, 12 SVG occurrences, ten questions (one banded, 18 ticks). Explicit UPDATE, additional data exchange and schema-dependent SQL practice to check in final coverage review.

1.3.3 (17ff5577d2ce9b0386786949f59dec226278629d): network architectures and hardware, TCP/IP, DNS, switching, threats and mitigations. 20 vocabulary references, 15 teaching references, four worked examples / 13 stages, 15 SVG occurrences, eight questions / 25 ticks. Specific protocol detail and firewall/proxy coverage to review against full spec.

1.3.4 (c4511cd7bc03430805812358898322f87f835bb1): HTML forms, CSS and JS/DOM, client/server processing, crawling/indexing and PageRank. 20 vocabulary references, 12 teaching references, four worked examples / 12 stages, 10 SVG occurrences, nine questions (one banded, 22 ticks).

Across 1.3: 88 vocabulary references, 58 teaching references, 18 worked examples / 56 stages, 48 SVG occurrences, 30 questions (27 point-marked, three banded), 73 existing ticks. Reused central answer configurations and authored diagrams; CSS reused from 1.2.4 without alteration. Four manifests and four generated previews only; database, live lessons, previous revision sections and exam bank unchanged. Original table, code and schema-dependent questions remain deferred (including 033–036, 038, 041, 110, 193, 197, 199, 255–259, 341–344 and 352 where mapped to this unit); question 037 not selected due to marking mode. Limited question selection in 1.3.1 and no standalone SQL question in the current 1.3.2 selection require final review. Browser/print checks and full independent spec coverage moderation remain pending. Next: 1.4.

## 1.4 Data types, data structures and Boolean algebra — draft batch complete

1.4.1 (7db141da15b2845258251926c4ae20c81d9f19fd): 33 vocabulary and 33 teaching references; eight worked examples / 27 stages; nine SVG occurrences; 30 point-marked questions / 62 ticks. Binary, signed arithmetic, hex, masks, floating point and character encoding.

1.4.2 (07c5aa26e004cd517a6a4d66e71a14b0c9ec6668): 38 vocabulary and 36 teaching references; five worked examples / 18 stages; 28 SVG occurrences; 23 questions (one banded) / 52 ticks. Arrays, records, lists, tuples, stacks, queues, linked lists, trees, graphs and hash tables. Review tuple immutability wording against C# value tuples during final content moderation; include only spec-relevant collision handling and avoid treating linear probing as an explicit specification requirement. Additional traversal and code-dependent practice remains deferred.

1.4.3 (1a3fded947e58f5a1b8e744a154e1880ebbeba24): 24 vocabulary and 24 teaching references; three worked examples / 10 stages; 19 SVG occurrences; six point-marked questions / 11 ticks. Logic gates, Boolean laws, Karnaugh maps, adders and D-type flip-flops. Additional original circuit and K-map exam questions require visual review.

Across 1.4: 95 vocabulary references, 93 teaching references, 16 worked examples / 55 stages, 56 SVG occurrences, 59 exam questions (58 point-marked, one banded), 125 existing award ticks. Source lookup and markup checks passed. Three groups of duplicate SVG labels (BST, K-map, half-adder) were resolved using explicit registered asset IDs and source occurrence indices, rather than modifying source content or dropping stages. Changes confined to three manifests, three previews and revision generator; prior generated previews and curriculum database unchanged. Source-dependent questions, full independent specification coverage and browser/print validation remain outstanding. Next: 1.5.

## 1.5 Computing legislation and moral/ethical issues — draft batch complete

Committed d7173deb138bee58a8dfb431017abbc2995cf54c. 1.5.1: five groups, 23 vocabulary and 15 teaching references, five worked examples / 19 stages, six questions (two banded), ten ticks. 1.5.2: three groups, ten vocabulary and eight teaching references, two worked examples / nine stages, four SVG occurrences, three banded questions. Nine questions overall, five banded. Historical specification legislation and later legal framework are presented using the existing source wording, not independently updated legal research. Question 195 deferred because it lacks an eligible marking configuration for this renderer. Review complete specification coverage (including ethical topics and any additional legal updates) separately. Four revision files only; central curriculum, lessons and exam bank unchanged. All selected references validated during generation. Browser and print checks remain outstanding.

Teacher clarification: use existing database content, stored marking and registered lesson assets; revision-specific labels, ordering, comparisons and expandable sequences are presentation choices, not new subject teaching. Log gaps for central correction and regeneration rather than silently filling them in the guide. Paper 1 (five major units, 16 specification sections) now drafted, not fully moderated. Next: 2.1.
