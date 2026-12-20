# Responsive Curriculum — strategic design and presentation log

18 December 2026 · Working discussion · Not implementation approval

## Strategic purpose

A teacher-led, AI-supported process for **managing and continuously improving a curriculum**, not simply generating lessons. AI generation is one capability. The Responsive Curriculum is the strategic ambition; Curriculum Manager is a provisional name for a possible tool.

**Standardise the infrastructure, not the teaching.** Preserve subject ownership, professional judgement, effective existing provision and choice of delivery format. Common access and useful relationships between resources matter more than uniform lesson design.

## Why import before generate?

Established departments may have years of investment in schemes of learning, PowerPoints, worksheets, assessment and third-party platforms. Requiring them to abandon these creates an unnecessary barrier. A department with effective independent provision is not inherently a problem; fragmentation becomes an issue when it limits pupil access, curriculum continuity or creates duplicated work.

Proposed cycle: **Import → Structure → Evaluate → Improve → Deliver → Reflect → Repeat**.

- Start with a scheme of learning and existing resource links/files; preserve originals and access restrictions.
- Extract/map lesson sequence, objectives, essential knowledge, vocabulary, explanations, examples, practice and answers to shared data structures where evidence exists.
- Record source provenance (e.g. file and slide), coverage, confidence and review status. Distinguish extracted content from generated suggestions; missing information stays missing until reviewed.
- Review and approve structured content with the subject team. Coverage is not quality.
- Address the team's chosen gap rather than imposing every possible output. Generate missing resources only as useful and subject to review.
- Keep original PowerPoints usable. Generated presentations or web lessons can be optional outputs. Updating arbitrary original PPTX files with fidelity to animations, equations, embedded media, diagrams and speaker notes is a separate, unresolved problem.
- Where shared content changes, refresh direct dependencies deterministically and flag semantic dependencies (questions, explanations, model answers) for review. Never silently change live assessments.

## Department onboarding: graduated, voluntary and benefit-led

| Level | Engagement | Potential value |
| --- | --- | --- |
| 0 Register | Provide or link scheme of learning | Curriculum map |
| 1 Connect | Link existing lessons and resources | Access and continuity without replacing teaching |
| 2 Structure | Extract and review existing content | Searchable curriculum, coverage and gap analysis |
| 3 Enhance | Choose a specific need and approve additional resources | Catch Up, revision, retrieval, cover or accessible resources |
| 4 Respond | Maintain shared content and review dependent resources | Continuous improvement |

Different departments can remain at different levels. Maths is an illustrative example of a potentially well-established department, not an assertion about its actual needs or systems. Ask what problem they want solved; e.g. curriculum-aligned catch-up after absence. If they already have effective provision, connect it rather than duplicate it. Do not measure adoption by abandonment of PowerPoint.

## Presentation storyline (January discussion, proposed)

1. Existing curriculum islands: separate approaches can be strong; show the specific opportunities for connection without criticising departments.
2. Common infrastructure with subject autonomy: connect the curriculum, not necessarily the classroom delivery.
3. Low-friction onboarding: register/link/import an existing unit; preserve originals.
4. Curriculum coverage dashboard: show extracted, partial, missing, and review-required content; presence is not quality.
5. Choose one improvement need; generate/reuse a useful resource such as catch-up for absent pupils.
6. Show one teacher-approved change and its impact on linked resources; distinguish automatic refresh from review required.
7. Position the technology as an enabler of curriculum leadership, inclusion and workload reduction, not a mandate to switch platforms. Ask for permission to evaluate, not approval for rollout.

Illustrative screens, counts and outputs must be labelled as such. Demonstrate only what is tested. No claims of proven workload savings or educational outcomes until evaluated.

## Christmas pilot — provisional, for further discussion

Original Bronze/Silver/Gold proposal focused on one lesson, then AI generation, then four lessons. Revised import-first framing is a candidate, not a frozen specification.

- Bronze: one existing non-Computing lesson with a small scheme/context; preserve original presentation; map evidenced content into isolated structured records; show one useful connected resource and one controlled edit/dependency update.
- Silver (time permitting): import a four-lesson unit, show gaps, generate a missing resource or content component and teacher-review it.
- Gold (stretch): demonstrate incremental improvements and controlled cascading updates across the unit, potentially with multiple output formats. One-click generation from scratch remains an optional capability, not the headline.

Use existing central question model and presentation contracts where suitable. Do not change live J277/H446, migrate production data, alter renderer defaults, introduce a new subject-specific schema, or start AI backend work on the basis of this note.

## Open questions for further discussion

- What is the minimum useful onboarding offer for a department already satisfied with its own provision?
- Should departments link originals, upload copies, or choose both? How are versions, permissions, copyright and source ownership maintained?
- Where should teachers author improvements: existing PowerPoint/Word files, shared curriculum records, or both? How can re-import identify changes without overwriting teacher-approved improvements? Avoid dual authoritative sources.
- Which data fields are genuinely common to all subjects, and which are optional or subject-specific? Do not force Computing's phase sequence on practical or other subject pedagogy.
- Which resource should the first pilot improve, and what existing subject materials and specialist review are available?
- How can onboarding effort, review workload, accessibility, curriculum alignment and pupil benefit be evaluated against the current approach? Agree success criteria, capacity and costs before wider trial.
- Which existing systems should be linked rather than recreated? How will access and restricted assessment material be protected?
- What can be demonstrated reliably in January, and what is explicitly future vision?

## Related architecture evidence

- [Central question model and migration audit](../data/database/central-question-model-2026-12-17.md)
- [Catch Up content reference register](../data/database/catchup.md)

This is a living strategic discussion log and a source for a later presentation, not the presentation itself. Keep future decisions and changes dated. No implementation or release authorized.

## Discussion checkpoint — 18 December 2026: demonstrate the destination first

Presentation order revised: lead with the educational wow moment, then explain the low-disruption route towards it. The earlier storyline above remains useful for the adoption explanation, rather than the opening.

- **Wow 1: Improve once, benefit everywhere.** Show a teacher improving one explanation or misconception in a lesson, then inspect actual connected resources: classroom, Catch Up, print, revision, cover, and where feasible homework/retrieval/accessibility. Direct references refresh; semantic dependencies require review. Show actual changed content, not only status indicators. No claim that all eight outputs are already implemented.
- **Wow 2: Bring what you already have.** Demonstrate how an existing unit, scheme and presentation can be linked or imported without starting again. Show mapping and gaps, not an assumption that every teacher must replace their resources.
- Explain potential benefits in terms of attendance, inclusion, workload, cover and continuity, not database internals.
- Address minimal disruption and cost: reuse existing investment and tools where practical, no compulsory switch from PowerPoint, no mandated Trust-wide platform or immediate rollout. Real costs include development, hosting/API use, staff review, support and protected time; establish a bounded trial budget and compare net workload/benefit with current provision.
- January ask remains permission to evaluate with willing subject/phase teams, agreed ownership, safeguards, capacity, costs and success criteria, not approval for deployment.

### Devil's advocate: teachers want to do their own thing

| Objection | Proposed response |
| --- | --- |
| Some teachers want their own lesson resources or methods. | Retain professional autonomy in teaching, explanations, examples, activities, presentation, pacing and adaptation, within agreed curriculum expectations. |
| A teacher does not want to use the system. | No requirement to deliver through the system in the initial trial. Department-level agreed content can support shared provision, subject to ownership, access and review. |
| Existing resources are better. | Retain or connect them; do not recreate effective resources solely to enforce a common platform. |
| This creates another job. | Measure onboarding and ongoing review effort as well as potential savings. If net benefit is absent, simplify or stop. |
| Why Trust-wide? | Explore shared infrastructure where it helps continuity, inclusion and access or reduces duplication; subject independence is not inherently a problem. |

Proposed responsibility layers: Trust/school supports common infrastructure, accessibility and continuity; departments own curriculum intent, sequence, knowledge and assessment; teachers retain professional judgement over delivery and adaptation. Actual governance and participation arrangements require agreement. Make it easy for teachers to share successful improvements voluntarily; do not assume every classroom variation should become the departmental default.

Presentation principle: **Curriculum consistency is not teaching conformity. Individual excellence can become collective improvement.** Consider a dedicated professional autonomy slide. These are discussion positions, not settled policy.

Open design questions: What is the minimum shared curriculum entitlement without extra bureaucracy? How do individual improvements become proposed, reviewed departmental changes? How do teachers who do not participate still benefit without an obligation to duplicate authoring? What is the smallest compelling tested wow moment within Bronze, and what should remain a labelled future concept?

No pilot specification, software, database, production release or expenditure authorised by this checkpoint.

## Research checkpoint — 18 December 2026: alignment with published Trust priorities

Public-source research only; no assumption about current internal financial position, individual circumstances or approval for spending.

- Synergy's [2024/25 trustees' report and accounts](https://www.sheringhamhigh.org.uk/seecmsfile/?id=10012), printed pp. 7–8 and 11–12, identifies financial recovery, workforce development, secondary curriculum development, inclusive teaching, SEND, collaboration and cost-effective IT as priorities. The proposed curriculum improvement process could support these existing objectives, not create a parallel strategy. Accounts are historical and forecasts are not current management results.
- [Synergy school improvement approach](https://www.synergymat.org.uk/about-our-trust/school-improvement/): use existing collaboration and review processes; avoid separate compliance dashboards or additional administrative returns.
- [EEF/NFER KS3 science ChatGPT trial, December 2024](https://www.nfer.ac.uk/publications/chatgpt-in-lesson-preparation-a-teacher-choices-trial): 31% lower measured lesson/resource preparation time (25.3 minutes/week for studied classes). Not evidence of cash savings or this product's effectiveness.
- [EEF Aila trial, 6 October 2026](https://educationendowmentfoundation.org.uk/news/ai-tool-reduced-primary-teachers-lesson-planning-time-by-a-quarter-but-views-on-the-tool-were-mixed): 24% lower measured planning time, approximately 49 minutes/week; experienced teachers often preferred to adapt existing materials and use declined. Supports testing an import/improve-first approach, not a guarantee of adoption.
- [Ofsted school inspection operating guide, September 2026](https://www.gov.uk/government/publications/school-inspection-toolkit-operating-guide-and-information/school-inspection-operating-guide-for-inspectors-for-use-from-september-2026): curriculum, inclusion, leadership and attendance are relevant educational areas; no inspection rating or compliance guarantee.
- [DfE AI and data protection guidance](https://www.gov.uk/guidance/data-protection-in-schools/generative-artificial-intelligence-ai-and-data-protection-in-schools): use approved environments, permissions and source safeguards; pilot should avoid personal pupil data.

Presentation implications: show a concrete improvement and continuity of provision, then explain the limited trial, its costs and safeguards. Distinguish time released for educational work from actual cash-releasing savings. No reduction in staffing, SEND entitlement, specialist teaching or PPA assumed. Compare against current departmental workflow and existing tools (including Oak); no speculative Trust-wide savings projection. Agree capped expenditure, staff capacity, ownership, measures of net time saved including review/import, resource quality, repeat use and pupil access; stop or simplify if value is not established. No implementation change authorized.

## Presentation concept checkpoint — 18 December 2026

Working theme welcomed for further development: **Synergy 2030 — A curriculum of many colours**. Use a subtle multicoloured coat metaphor: individual schools, subjects and teachers retain their identity while contributing to a shared ambition. Original visual treatment; avoid excessive theatrical parody or copyrighted artwork/lyrics.

The national curriculum reform programme offers a potential reason to act now. Explore coordinated preparation for the proposed 2028 changes rather than independent duplicated effort. AI, the Responsive Curriculum, Synergy Assist and Arbor are enabling mechanisms, not separate competing strategic ambitions. Verify the DfE timetable and Oak digital national curriculum/data-model developments against official sources before finalising slides; do not duplicate emerging national infrastructure.

Provisional ten-slide narrative:
1. Any Dream Will Do? — from ambition to practical action.
2. The national picture — reform, workload, inclusion and financial constraints.
3. Countdown to 2028 — proposed national milestones, subject to confirmation.
4. Many colours, one Trust — existing strengths and subject autonomy.
5. Imagine if… — tested Responsive Curriculum wow moment.
6. Better together — collaboration and reduced duplication.
7. What about the cost? — distinguish cash savings from released capacity; evidence and costs required.
8. Professional autonomy — retain PowerPoint and effective existing approaches.
9. From dream to reality — bounded, low-disruption trial with willing teams.
10. Synergy 2030 — permission to evaluate, ownership, capacity and success measures.

Keep the previous wow-first approach: consider a brief live demonstration immediately after the opening slide, before the fuller national context. Timing must accommodate both AI and MIS and leave room for executive discussion. The ten slides are a candidate narrative, not a commitment to present every slide. Positive reputation and sharing good practice are possible consequences of demonstrated results, not claims of current impact.

Key message: **Many schools. Many strengths. One Synergy.** Start small, prove value, scale what works. No change to pilot scope, live systems or agreed responsibilities; no presentation file created at this checkpoint.

## Proposed implementation roadmap — 18 December 2026 (discussion only)

Operating model: a centrally coordinated curriculum development service, not a compulsory teacher-facing platform. Existing classroom delivery and approved repositories remain in place. Subject teams retain authority over content and approve changes in protected time; no routine duplicate data entry, compulsory training or new teacher login in the pilot.

| Window | Proposed output / decision gate |
| --- | --- |
| Christmas 2026–January 2027 meeting | Isolated Bronze proof: one permitted non-Computing lesson, source mapping, one useful connected output, actual change propagation and review flags. If time permits, four lessons or genuine AI-assisted extraction. Demo must clearly distinguish tested and illustrative features. |
| January 2027 | Seek permission to evaluate, identify executive sponsor and existing curriculum leadership links, agree two willing subject/phase teams, named reviewers, access, capacity, cost ceiling, evaluation and stop criteria. No commitment to roll out. |
| February–March 2027 | Bounded 8–10 week trial: two small existing units (suggest 4–6 lessons each); capture baseline; inventory and extract source-backed records; review and resolve gaps; return one selected useful output per unit via existing channels; test updates; measure all effort and quality. No pupil personal data or confidential assessments. |
| April 2027 | Review with leaders and teams: quality, net time after central and subject review, actual avoidable expenditure, repeat usefulness, access, maintenance and risks. Stop, revise or approve limited expansion. |
| May–July 2027 | If approved, extend to a small number of additional units; compare with existing tools and Oak; prepare mappings without treating consultation proposals as final. |
| September 2027–July 2028 | Subject-led mapping to the final published national curriculum, prioritise genuine gaps, coordinate shared work and return reviewed materials through existing platforms. Workload/cost gates each term. |
| September 2028 onward | Support phased implementation and evaluation; GCSE changes planned from 2029 in phases. Extend only where evidenced value and sustainable ownership exist. |

National anchors verified 18 December 2026: [DfE consultation](https://www.gov.uk/government/consultations/education-for-all-a-national-curriculum-with-ambition-for-every-child) intends final publication summer 2027 and first teaching September 2028; [Ofqual GCSE consultation](https://www.gov.uk/government/consultations/changes-to-gcses-from-2029) first phase proposed 2029. [Oak common data model](https://engineering.thenational.academy/p/every-subject-one-data-model-balancing) should inform interoperability, not be recreated. [EEF implementation process](https://educationendowmentfoundation.org.uk/education-evidence/guidance-reports/implementation/process) supports explore, prepare, deliver, sustain.

Illustrative spring capacity for discussion, not agreed allocation: one protected day/week for central lead for ten weeks (10 days), two named reviewers with about 2–3 protected hours each, IT/data protection input as required. Agree actual internal opportunity cost, cover if required, capped API/hosting spend and recurring support before starting. No licence saving counted unless a specific contract can actually be retired. No staff reduction assumption. Pilot success requires no routine extra teacher administration, subject-approved outputs, observed useful reuse and credible net capacity benefit; stop or narrow scope if not demonstrated. Preserve originals, provenance, draft status, permissions and review gates. No automatic publication or changes to existing live Computing systems. This is a proposal for approval, not a commitment to spend or implementation authorization.

## Presentation basis agreed — 18 December 2026

Use the phased, low-disruption implementation proposal above as the basis of the January presentation. This is agreement to the presentation direction, not authorization to implement, spend or change staff responsibilities.

Proposed 30-minute meeting narrative (including MIS):
- Opening (1 minute): Synergy 2030 — A curriculum of many colours; optional short original theatrical introduction.
- Wow moment (5 minutes): tested example of one curriculum improvement reaching linked resources; clearly identify drafts and review-required dependencies.
- Why now (4 minutes): explain national reform in accessible terms and the opportunity to coordinate preparation without uniform teaching.
- MIS (5 minutes): Connecting our community; one consistent Arbor process to trial, retaining the original meeting purpose.
- Delivery and business case (5 minutes): import existing materials behind the scenes; preserve teacher autonomy and existing platforms; show spring trial scope, capacity, cost controls and April evaluation, followed by conditional preparation for 2028.
- Discussion and decisions (10 minutes): request permission to evaluate, named sponsorship, agreed protected capacity, willing teams, access, reviewers, costs and success measures; no rollout request.

Primary presentation promise: teachers continue teaching; the development service connects and improves the curriculum behind the scenes, returning useful reviewed resources. No new routine teacher administration; not a promise of zero total workload or cost. Be transparent about net capacity versus cash-releasing savings and avoid unverified claims about impact. Keep detailed architecture and longer roadmap in backup material. Use tested demonstration outputs only or visibly identify illustrations. No slide deck or implementation change made by this checkpoint.

## Discussion checkpoint — 20 December 2026: revision as curriculum quality assurance

**The lesson is the driver. The revision guide is a lens on curriculum quality.** A specification-led revision guide should select, consolidate and present existing lesson knowledge, vocabulary, registered SVGs, worked examples and assessment in a form pupils can use independently, rather than become a separately maintained curriculum.

Computing example: the initial H446 generated guide passed structural and print checks (136 A4 pages, 46 selected model answers, no reported blank pages or broken images), but teacher review found the lesson-by-lesson extraction difficult to revise from. A chat-only prototype of specification subpoint 1.1.1(a) then selected existing database definitions, registered original SVGs from Lessons 090 and 092, the Lesson 096 assembly example and question RHS-H446-001. The teacher preferred the resulting concise, specification-led presentation with school-standard vocabulary tables and mobile-first layout. This is an illustrative reviewed prototype, not a published replacement guide, evidence of pupil attainment or a completed whole-course audit.

The proposed feedback loop:
1. Teacher-led lessons establish the curriculum knowledge and source assets.
2. A specification-led revision view selects existing records and exposes their relationships.
3. Subject review distinguishes missing or inaccurate knowledge and unclear modelling from presentation-only issues such as repetition, organisation or excessive length.
4. Verified curriculum weaknesses are proposed for correction in the original lesson-linked central records, with subject approval and version history.
5. Directly connected outputs refresh from the approved source; semantic dependencies are flagged for review rather than silently changed.

A weak revision guide is not proof of weak teaching. It can reveal potential curriculum gaps, but it can also reveal a poor selection or presentation process. Classroom effectiveness and pupil learning require separate evidence.

**January CEO discussion:** use this as an educational rationale alongside the existing “improve once, benefit everywhere” demonstration. The opportunity is a continuous subject-led improvement cycle, not just faster resource production: one useful pupil resource can help expose a weakness, and an approved improvement at source can benefit multiple connected resources. Curriculum leadership retains ownership of intent and quality; technology supports review and implementation. Evaluate actual coverage, resource usability, teacher review effort and pupil benefit before claiming impact or workload savings.

Keep the existing 30-minute meeting scope and permission-to-evaluate ask. No new software work, database migration, lesson changes, live assessment changes or additional pilot commitments are authorized by this checkpoint.
