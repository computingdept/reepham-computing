# Shared CodeLab evidence — foundation (23 December 2026)

## Existing approved workflows

| Bank | Current evidence | What can be checked automatically |
| --- | --- | --- |
| GCSE OCR ERL / Python | Existing OneNote document, optional tab-cropped editor capture, student-entered test results and trace | Trace cells where existing checker is available; external editor execution is student-reported |
| GCSE SQL | Executed query, actual results, rich/text/image export | Binary practice result on two datasets |
| H446 C# | Student pastes code separately; trace-only review export | Trace cells, not external .NET Fiddle execution |
| H446 SQL | Verified query/result, OneNote export and A4 portfolio | Binary practice result on two datasets with required technique |
| H446 LMC | Student-authorised simulator capture, written responses and self-assessment | Objective written responses only; external simulator output is not automatically marked |
| H446 Web | Independent draft and practical test labels for all challenge parts | Native HTML/CSS/JS practical checks, not OCR examination marks |

## Contract

One evidence record references the canonical bank/challenge/language and existing
implementation ID where applicable. Optional mode is practice/homework/revision.
Native evidence artifacts carry explicit provenance. Each assessment carries its
own scope, method and optional score; no combined grade or inferred equivalence.
The common record validates references against the catalogue. Capture metadata
does not contain image bytes. No learner identity, network transmission or
persistent evidence store is introduced. Existing browser session storage and
export/capture paths are untouched. Actual authorship and the accuracy of supplied
assessment results must be established by the native caller, not this contract.

## Staged rollout

1. Validate this contract against every existing bank and language variant.
2. Connect a single representative Web export using the existing independent
   drafts and checks, preserving the signed-off clipboard output.
3. Connect GCSE/H446 SQL together using actual execution snapshots.
4. Connect the externally hosted editor workflows without claiming automated
   execution marking. Maintain original screenshot permission and fallback paths.
5. Verify print and OneNote parity before changing presentation or adding any
   student progress persistence.

No live export integration or new capture/storage permissions are authorised by
this foundation commit. Fixtures are synthetic, never real student records.

## Web adapter — first connection

The Web workspace now builds one shared evidence record per question part from
its existing independent draft and completed practical checks. It resolves
references using the same specialist catalogue projection, without loading
unrelated banks. The checked code must match the exported draft; the check count
and ordered labels must match the canonical part. The existing OneNote text,
clipboard fallback, completion gate and teaching stages remain unchanged.
Records are transient and are not uploaded or persisted. Browser regression
checks compare the complete clipboard content for all 16 challenges and include
a student-specific code comment, as well as stale-check rejection.

## GCSE and A Level SQL adapters

Both SQL workspaces now create a shared evidence record from the executed query,
native visible result, two-dataset pass and (H446 only) required technique pass.
The request is captured at run time; a stale query or challenge cannot produce
an export. SELECT, mutation and dropped-table outputs retain their native data.
Existing OneNote rich/text/image and H446 A4 portfolio renderers use the
validated snapshot with their original formatting. The SQL engine, tasks,
source datasets, model queries, grading and classroom layouts are unchanged.
Records remain transient. The existing H446 browser suite is joined by a GCSE
suite checking all 30 queries, clipboard contents and edit invalidation.

## LMC connection

The existing LMC written-response and screen-capture export now builds shared local evidence records from the native response scores and student-entered answers. Objective responses, self-assessed responses and externally captured simulator evidence are separate. Unchecked responses have no score, screenshots have no automatic program mark, and no screenshot bytes or learner identities enter the record. Existing crop permission, canvas layout, clipboard and manual fallback remain intact. The export note now accurately distinguishes automatic objective responses from self-assessed written marks. Existing question and simulator resources are unchanged.

## C# trace-only workspace connection

Both Procedural and OOP independent workspaces now create a shared record from the student's existing checked trace, using the existing native review score. The automatic assessment is trace-only; the external .NET Fiddle program is explicitly not checked and must still be pasted separately. No code capture, marking, lesson layout, selector, model solutions, or question-bank changes. The existing selector's generic template remains untouched. The standalone preview packaging includes the shared contract and adapter locally. Full browser checks compare the exact OneNote text for every existing challenge.

## GCSE programming evidence connection

The existing ERL and Python workspaces resolve references from the loaded database and build a common local record from student-entered testing, existing trace checks and authorised screenshot metadata. Text and composite evidence retain existing renderers, progress gates, session keys, diagrams and screenshots. Student-reported tests remain unscored as program execution; only the native trace score is recorded automatically. Embedded/legacy fallback remains unchanged and has no new database reference. CI covers 515 challenges in both languages and compares exact existing rich/plain evidence in representative browser workspaces.

## Shared printable portfolio — first connection

Extracted the existing H446 SQL A4 renderer into reusable presentation primitives, preserving the native SQL evidence gate, source-table arrangement, headings, code and result tables, review questions, handwritten space and print CSS. The SQL model requires the current shared verified execution record. Structural parity checked against the previous renderer for all 40 task definitions and the locked state using synthetic outputs; live browser/PDF validation remains required. No new print buttons or other CodeLab changes.

## H446 C# printable portfolios

Both paradigms use the shared A4 renderer with the existing checked trace and requirements. A print-only dialog allows optional student-pasted C# code; no code is stored or automatically verified and no model solution is substituted. Trace export remains locked until the existing native gate passes. A single unmarked review prompt provides handwriting space. OneNote, teaching stages, selectors and question banks are unchanged. Full validation includes the 120 existing browser workspaces and representative procedural/OOP PDF exports.

## H446 LMC printable portfolio

The existing evidence document now feeds the shared A4 renderer with the given program, every current written response, separate objective and self-assessed scores, and existing portfolio review questions. Unchecked work remains unmarked; the simulator program and output screenshot is attached separately using the existing capture/save controls. No new screen capture, clipboard, storage or marking behaviour. A named print page isolates the portfolio layout from the existing classroom presentation. Browser/PDF tests check the actual portfolio and stale score invalidation.

## H446 Web Technologies printable portfolio

The shared A4 renderer receives every independent checked draft and its existing practical-check results in question order. The print button follows the native OneNote completion gate; changing an answer invalidates it. Source code is rendered as inert text, and no model answers, guided drafts, examination marks, new storage or capture are introduced. One unmarked general review prompt is provided because the Web bank does not contain portfolio-review questions. Existing clipboard format and teaching interface remain intact. Browser tests cover all 16 portfolios and representative PDF output.

## GCSE CodeLab revision selection

23 existing canonical challenges across 6 specification sections, mapped to the existing J277 coverage register. OCR ERL and Python use their existing implementation, hints and model solution. The approved image-size prototype retains its wording and theory. New revision-only annotations and short syntax references are not changes to the question bank. SQL stays in its existing workspace; theory-only topics and 2.5 translator/IDE theory remain in guides rather than forced coding tasks. Selection is a focused starter set, not full specification coverage. No new storage or marking; existing capture and text export remain, with dynamic challenge/specification labels. Full browser validation covers 46 selected language routes, original prototype, editor switching and failure states.
