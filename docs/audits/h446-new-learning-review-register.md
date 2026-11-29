# H446 New Learning review register

29 November 2026. Audit only. Scope: H446 Years 12 and 13, excluding 161–180 and J277. Actual numbered folders checked: 300 eligible. Source baseline: c8d412df435a4fb44a982eeabfa55717c6580474. Completed source audits: 5/300. Browser and independent OCR specification verification outstanding; no visual approval implied.

## Architecture and review gate

Read the existing H446 I Do review register and shared new-learning.css, new-learning.js, and their lesson-classroom.css/lesson.js loaders. Retain central navigation, persistent reference, staged explanation, approved flowchart/code opt-in and duplicate count suppression. Shared CSS uses .9fr/1.1fr desktop grid, hidden overflow and a later 24–30px paragraph rule; test short projector heights before changing anything. Existing animation/visual data inventory not yet verified; do not propose a competing renderer. Keep New Learning for concepts and I Do for application; avoid revealing identical practice answers. No implementation authorised.

## Completed source reviews

### 001 — Data types & unsigned binary
- Source: c8d412df435a4fb44a982eeabfa55717c6580474, lessons/h446/lesson-001/index.html. Read objectives and full New Learning, I Do, We Do, You Do; compared Do Now context.
- Retain: persistent quick reference (five data types, eight unsigned weights, range); four short stages with accessible purpose-based explanation and correct arithmetic. Prior knowledge anchored in familiar identifiers and Do Now. Objectives and independent conversions broadly align. No actual program or animation needed; arithmetic is appropriate.
- High priority, lesson content: stage 1 gives string justification for "0042", identical to We Do example 1 and You Do station identifier. Stage 2 gives 00101101 = 45, identical to I Do and We Do skill check; stage 3 gives 74 = 01001010, identical to We Do example 2. Stage 4 also supplies the range and nine-bit answer reused in We Do example 4. Repetition can support recall, but exact reuse undermines evidence of independent application. Keep rule/reference, use distinct illustrative values in New Learning, preserving later phases. Range rule itself should remain explicit.
- Medium priority, potential central pattern: align weights and bits in a reusable place-value grid if existing components do not already provide one; current separate weight line and bit string require mental alignment. Do not add a new SVG merely for decoration. Check other number lessons first.
- Screen fit: short stages likely manageable, but fixed-height reference with hidden overflow and large shared paragraph typography is a source risk at short viewport heights; browser/projector test pending. No actual clipping claimed.
- Specification: lesson footer 1.4.1 and linked OCR June 2017 question provide local alignment evidence; official specification and paper not independently checked. No enrichment concern identified from source.
- Consequences: change only New Learning examples after approval; preserve objective, arithmetic method and subsequent tasks. Central grid, if justified, requires cross-course regression testing.
- Status: source audit complete; visual/spec verification pending.


### 002 — Signed integers & binary arithmetic
- Source: c915627154f12e529454fd70f04142f3aa5cb271, lesson-002/index.html. Full New Learning and objectives/model/practice source reviewed.
- Retain: persistent signed ranges and weights, contrasting −5 encodings, four stages; prior unsigned place values recalled in Do Now. I Do uses −13, not −5; no exact New Learning answer leak identified. Arithmetic correct.
- High, lesson content: stage 3 gives isolated carry rules but no aligned multi-column carry example; stage 4 combines overflow and subtraction. I Do models encoding only, while guided practice adds 23+19 and subtracts 19 from 12; independent work expects carries and subtraction. Introduce distinct small carry propagation and contrast discarded carry with signed overflow before application; split concepts if necessary. Clarify invert/add-one exception for minimum signed value (cannot represent its positive inverse at same width). No program needed.
- Medium, central candidate: signed place-value and carry grid, subject to existing visual inventory; preserve staged navigation. Short text likely fits; long arithmetic line and fixed-height reference require projector testing.
- Local 1.4.1(c–d) alignment; independent OCR check pending. Consequence: additional conceptual scaffolding without changing later questions; no CSS change assumed. Source audit complete; browser/spec pending.

### 003 — Hexadecimal, shifts and masks
- Source: c915627154f12e529454fd70f04142f3aa5cb271, lesson-003/index.html. Full New Learning and objectives/model/practice reviewed.
- Retain: four-bit mapping explained by 16 patterns; fixed-width zero-fill and loss caveat; clear AND/OR/XOR rules and persistent bit numbering. I Do uses AD rather than 6D. Prior binary place values provide anchor; no program needed.
- High, lesson content: stage 3 exact AND calculation 10100101 AND 00001111 = 00000101 reappears in You Do Q5(a). Replace illustrative operands only. Stage 2 explains shifts entirely in prose, I Do models conversion only, while guided and independent work require tracing lost bits. Stage 4 XOR rule lacks a concrete bit contrast. Use distinct tiny examples to show movement/zero fill/loss and toggle vs preserve, not complete exam answers.
- Medium, central candidate: reuse existing shift animation if compatible with H446 fixed-width unsigned semantics; verify inventory before proposing renderer. Hex mapping and mask rows suit aligned text/grid. Source risk: reference width and long shift key text; no clipping verified.
- Local objectives and cited OCR conversion/shift questions support alignment; independent OCR verification pending, especially exact mask scope. Consequence: better prerequisite coverage, preserve I Do and practice. Source audit complete; browser/spec pending.

### 004 — Denary to floating point
- Source: c915627154f12e529454fd70f04142f3aa5cb271, lesson-004/index.html. Full New Learning and objectives/model/practice reviewed.
- Retain: explicit signed field weights, no bias in stated format, normalised leading-bit rules, precision/range distinction and zero exception. Binary fractions extend earlier signed place values; no program needed.
- High, lesson content: stage 1 gives 6.5 = 110.1, identical to I Do first step, and 0.375 = 0.011, identical to You Do Q1(b) intermediate working. Use distinct fractions. Stage 3 states left shift/decrement but does not demonstrate why value is invariant; I Do models positive point movement only, while guided work includes negative and redundant sign bits and You Do Q4 diagnoses scale errors. Introduce a distinct small mantissa/exponent pair showing doubling and halving scale, plus negative leading-bit contrast; qualify exponent representability.
- Medium, central candidate: shared floating-point field/scale visual with fixed boundary and synchronised values, subject to inventory; reference weight line is wide and fractional glyphs small, source-only fit concern. Avoid implying IEEE format.
- Local OCR 2023/2024 question references support topic fit; independent spec/paper verification pending, zero convention format-specific. Consequence: preserve later tasks, strengthen mental model without duplicating full encoding. Source audit complete; browser/spec pending.

### 005 — Floating point to denary
- Source: c915627154f12e529454fd70f04142f3aa5cb271, lesson-005/index.html. Full New Learning and objectives/model/practice reviewed.
- Retain: five short stages, persistent split/evaluate/scale rule and explicit distinction between mantissa sign and exponent scale; builds on 004 and signed place values. I Do 5.5 and guided negative cases are distinct from New Learning's isolated 2^-2 example. No exact complete answer leak; no code needed. Normalisation and precision/range appropriately revisited.
- Low, potential central pattern: field boundary and weights could share 004's visual if readability improves; no need to redesign functioning explanation. Stage 2 repeats reference weights intentionally for focus. Long reference line may wrap/clip at short projector widths; source risk only. Consider explicit zero exponent scale of one if classroom evidence warrants.
- Local OCR 2022/2023 references support topic fit; independent verification pending. Consequence: retain content, test existing layout before any shared change. Source audit complete; browser/spec pending.

## Recurring candidates
Exact answer/intermediate reuse confirmed in 001, 003, 004; content remedy, not a global renderer change. Carry/shift/scale mental models are candidates for reusable visual patterns (002–004); existing animation inventory remains unverified, so no competing implementation proposed. Fixed-height projector fit remains a source risk only.

## Next batch
006–010, in ascending order. 295 eligible source audits remain. No other files changed by this audit.
