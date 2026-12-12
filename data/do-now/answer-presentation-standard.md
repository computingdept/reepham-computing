# Do Now answer presentation standard — J277 and H446

Approved 10 December 2026.

## Classroom answer screen
- One question and its complete model answer per screen. Keep the question on the left and the worked answer on the right; no additional reveal stages.
- Use the available width. Give a trace table more right-hand space if necessary.
- Keep text readable at classroom projection sizes. Do not use transform, zoom, automatic font shrinking or content clipping to force a fit.
- No vertical or horizontal scrolling should be needed at standard classroom viewports (QA at 1366×768 and 1920×1080; also check shorter 1280×720 displays). If an answer overflows, shorten redundant wording or restructure its working. Keep overflow accessible until an exception is corrected.
- On phones, stack question and answer naturally and allow scrolling. Tables may scroll horizontally rather than clipping data.

## Choose the answer format
- True/false: verdict and explanation or correction.
- Multiple choice: correct choice and concise reasoning.
- Definitions: concise accurate definition; do not manufacture steps.
- Calculations and Boolean algebra: numbered steps, one operation per step; name the laws where relevant.
- Algorithm traces: trace table when state changes can be shown in columns. For binary search use Step, Low, High, Mid, Value, Action. Show a stopping condition where needed.
- Data structures: show operations and resulting state.
- Finish procedural answers with a brief final answer. Do not repeat the entire working.

## Implementation and approval
Use shared Do Now CSS and rendering, with explicit reviewed working in the relevant question bank. Preserve authored media, lesson references, source questions, existing answer semantics and navigation. No lesson-specific styling patches. Check desktop and phone after changes; a source check is not visual approval.

Initial rollout: 24 H446 binary-search retrieval answers have trace tables. Other authored worked answers retain numbered steps. J277 and remaining question sources must be audited before claiming whole-course visual compliance.


## Programming challenges — shared J277/H446 rule (approved 12 December 2026)
Use a short meaningful scenario, a clear task, and test data on the question screen where useful. Include boundary values and representative cases. Do not give away the algorithm or starter code unless tracing, debugging or completion is the intended skill. Aim for 2–3 minutes. J277 uses OCR Exam Reference Language (ERL); H446 uses C# for general programming, with specification-appropriate alternatives where needed. Expected output belongs only on the answer screen. Use a readable **Model code** section and **Expected results** heading at the same size as the model-code heading. Use an aligned, explicitly authored two-column table of inputs/calls and outputs/return values, with a brief note where useful. The structured bank stores `worked.final.tests.columns` and `worked.final.tests.rows`; render text safely and never derive test cases from prose. Preserve large calculation working and existing layout. A self-contained task may have no input; trace tasks use their provided data. This rule is course-neutral. H446 L010/015–017/019–020 implemented first; J277 rollout pending. Do not claim visual fit without actual classroom and mobile checks.


## Visual working — approved 12 December 2026
For inherently visual skills, show the actual operation or grouping; do not replace it with prose or ASCII working. Use the established teaching conventions. For a Karnaugh map: show a labelled completed grid, explicitly enclose grouped 1s, compare the input values within the group and state which stay constant and which change, then give the expression. Show before/grouped maps side by side for classroom fit where possible. For an adjacency matrix, label rows and columns, show each cell and distinguish present edges. For stacks and queues, show boxed states in operation order, with current pointer indexes and removed values. Future trees, graphs and linked lists must similarly show the operations visually. Store explicit structured data in the canonical bank and render centrally; avoid hand-authored diagrams in individual lesson pages. Current renderer supports rectangular non-wrap K-map groups only; add wrap-around or overlapping groups when those tasks are reviewed rather than misrepresenting them. No independent J277 changes; reuse the contract in its pilot. Visual QA at classroom and mobile sizes required.


### Complex visual answers: manual stepper pilot (12 December 2026)
Use one persistent SVG rather than duplicate maps for complex visual working where classroom fit would suffer. Show the Boolean input expression and output in each K-map cell, then manually reveal grouping, constant/changing variables and Boolean simplification. Previous/Next/Replay controls stay inside the answer screen; no auto-play and no changes to the five-stage Do Now navigation. Store the stages and final expression in the existing bank. L030 uses a two-variable, single rectangular two-cell group pilot; broader map sizes, wrapped and multiple groups remain future work. Keep simpler tasks static. Verify projector and phone fit before broader rollout. J277 integration pending.

When comparing grouped K-map cells, explicitly show their Boolean expressions and compare each variable as a literal (e.g. ¬A → A changes; B → B is unchanged). Do not rely solely on binary values or prose. Keep the comparison compact and show algebraic simplification in the following step.


## Navigation standard — approved 12 December 2026
Complex worked-answer steppers use the shared opt-in `lesson-stepper` / `lesson-stepper-nav` layout, positioned at the bottom-left of the answer panel, separate from the lesson phase arrows. Do not use fixed-position overlays or let controls cover content. Preserve manual previous/next/replay. On mobile the controls follow content naturally. Existing custom steppers should adopt this contract during verified migration rather than be changed wholesale without regression checks. L030 pilot uses the contract.
