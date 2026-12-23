# H446 LMC preparation

40 original coding and repair tasks; levels 8/12/10/10. OCR 1.2.4(c), Appendix 5d. Standard mnemonics only. The three paper themes in the bank are related-practice references, not claims that individual questions are copied or direct equivalents. Official assessment index: https://www.ocr.org.uk/qualifications/as-a-level-gce/computer-science-h046-h446-from-2015/assessment/ . Further past-paper moderation remains open.

The independent reference interpreter validates model code with bounded signed intermediate arithmetic for comparisons, non-negative input/output, no overflow and no self-modifying code. It is not a claim about 101 Computing's actual implementation. 130 test cases and four worked examples passed locally in the authoring check; three faulty starters checked. No student-facing automatic marking. The iframe preview remains unchanged. Next: review actual simulator semantics and database-driven selector/workspace integration. No changes to SQL, C#, J277 or web-language files.

## Examination-led moderation (v2)

Question format evidence reviewed: H446/01 June 2025 Q4(a–b), June 2024 Q1(d), June 2022 Q1(c), November 2020 Q7, June 2019 Q3, June 2018 Q1(b), June 2017 Q5. Official 2024 and 2022 mark schemes checked; other question format references are from indexed question text. This is not exhaustive moderation of all official marking guidance. Each task is original, not an OCR question reproduction. All exam parts, given code, marks and point criteria are in the bank, with human marking intended.

Replaced tasks 031–033 (remainder, quotient, parity) with memory reset, conditional total trace and comparison error. Task 018 simplified to two-value comparison. Redistribution 8/12/12/8. 125 corrected model input/output cases checked in the independent reference runner; SCORE write separately probed. Existing LMC interface retains its two panels and iframe; added exam parts and collapsed mark scheme. No other language files modified. Actual external simulator semantics not independently verified.

## OneNote evidence workflow

Copy to OneNote exports the database-driven question sheet, given code where applicable, practice marks, blank spaces for student answers, a manual screenshot prompt and self-assessment fields. Students complete answers directly in OneNote to avoid duplicate data entry. No model solution or mark scheme is included as student evidence. Formatted clipboard with plain-text and manual fallback; no external iframe access, fabricated student code or automatic mark. PDF deferred to shared H446 portfolio. Browser checks use a mocked clipboard and external simulator; real OneNote paste and classroom embedding remain to verify.

## Screenshot evidence extension

Copy to OneNote now requests explicit browser-tab screen sharing, following the existing H446 C# capture approach. Requires matching same-origin capture handle and browser tab, not a window or monitor. Expands the visible LMC iframe, uses region capture or verified tab geometry, combines the actual screenshot with challenge question parts and self-assessment guidance in a PNG, stops all tracks and restores layout. Image copy/save and editable question-sheet text remain fallback options; no automatic verification or direct iframe access. Only visible simulator pixels are captured; actual code and outputs must be visible. Browser tests cover PNG composition, clipboard text fallbacks and rejecting another tab; real screen sharing and OneNote paste remain manual checks.

## Compact LMC screenshot evidence

Capture retains the question header and the three visible Program/Input/Output panels only, arranged side by side. Detects the external simulator's editor and I/O areas from screenshot pixels rather than accessing the cross-origin DOM or relying on fixed browser dimensions. CPU, RAM, controls and unused background are excluded. If any panel cannot be located, fail safely with the existing fallback rather than copying the full simulator. Synthetic browser frames exercise four scales and rejection of a missing layout; live 101 Computing appearance still needs classroom verification. No simulator, question bank or other language modifications.

## Student responses in You Do

All 70 question parts have explicit database response definitions. 38 objective parts (trace, fixed missing lines and unambiguous single instructions) use exact normalized comparison; 32 written/code parts use student-selected marking criteria, not automated semantic grading. The question parts and answer controls are inside You Do only. Scenario and given code remain visible above the phases. Answers and marking state are session-scoped per challenge with question signature checks; not a central progress record. Editing resets checked/self-assessment state. Both evidence image and text export include actual responses and separately identified objective/self-assessed scores. No model answers are exported. External simulator still cannot be marked automatically. No changes to other languages.

## Context-specific scaffold and extended-response moderation

Replaced all 120 We Do prompts with challenge-specific guided questions, using alternative inputs when appropriate. Added contextual model answers for all 32 non-objective question parts; coding model answers reuse the validated reference program. Self-assessment shows achieved/missing marking criteria with green/red borders and explicit labels. Model answers are revealed only in the self-assessment panel after checking, or via the existing model/mark-scheme resource. Fixed a previous regression assertion that mistook a correctly entered objective answer for leaked mark-scheme content; retained the extended criteria leakage test. Existing task content, question marks, reference programs and other languages unchanged. Student session signatures deliberately ignore the added model answer field.

## Context-specific I Do worked examples

Replaced four level-wide examples with 40 technique-aligned examples, one per challenge. Each has a distinct scenario, standard LMC code, representative input/output and three numbered explanatory steps. All 40 outputs validated using the independent reference interpreter before commit. Original examination questions, assessed programs, marks, marking criteria, scaffolds and response definitions unchanged; only workedExampleId references changed on tasks. Existing I Do renderer preserves explanation line breaks. External simulator execution remains a separate live check.

## Simplified I Do instruction teaching

Following teacher feedback, I Do now displays only 3–4 relevant standard mnemonic definitions and a concise challenge-specific concept, using a database instructionReference and per-task iDo records. No executable worked example, actual operands, input/output answer or full solution is displayed. Directly assessed single mnemonics are omitted from their I Do command lists, and explanatory question concepts are kept general. The 40 previously validated programs remain stored for possible future teacher resources but are no longer rendered in I Do. Existing We Do, You Do, answers, marking, screenshot workflow, layout and other languages unchanged. Added bank and browser assertions for the replacement content.
